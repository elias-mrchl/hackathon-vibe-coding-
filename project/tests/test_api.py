"""End-to-end integration tests for the UniSup Python server + SQLite + C engine."""

import json
import os
from pathlib import Path
import sys
import tempfile
import threading
import unittest
from urllib.error import HTTPError
from urllib.request import Request, urlopen

REPO_ROOT = Path(__file__).resolve().parents[2]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from project.server.main import create_server


class _ServerTestCase(unittest.TestCase):
    """Starts a real server on a free port with a throwaway database."""

    DEMO_DATA = False

    @classmethod
    def setUpClass(cls) -> None:
        cls._tmpdir = tempfile.TemporaryDirectory()
        cls.db_path = os.path.join(cls._tmpdir.name, "test_unisup.db")
        cls.server = create_server(host="127.0.0.1", port=0, db_path=cls.db_path, demo_data=cls.DEMO_DATA)
        host, port = cls.server.server_address
        cls.base_url = f"http://{host}:{port}"
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=5)
        cls._tmpdir.cleanup()

    def _req(self, path: str, method: str = "GET", body=None, token: str = None):
        headers = {}
        data = None
        if body is not None:
            data = json.dumps(body).encode("utf-8")
            headers["Content-Type"] = "application/json"
        if token:
            headers["Authorization"] = f"Bearer {token}"
        req = Request(f"{self.base_url}{path}", data=data, headers=headers, method=method)
        try:
            with urlopen(req) as resp:
                raw = resp.read().decode("utf-8")
                ct = resp.headers.get("Content-Type", "")
                parsed = json.loads(raw) if "application/json" in ct else raw
                return resp.status, parsed
        except HTTPError as err:
            try:
                raw = err.read().decode("utf-8")
                return err.code, json.loads(raw) if raw else {}
            finally:
                err.close()


class UniSupApiTest(_ServerTestCase):
    # No demo data: these tests create their own schools and count exact results.
    DEMO_DATA = False

    def test_01_health_and_static(self) -> None:
        status, data = self._req("/api/health")
        self.assertEqual(status, 200)
        self.assertEqual(data["status"], "ok")
        self.assertTrue(data["c_engine_loaded"])

        status, html = self._req("/")
        self.assertEqual(status, 200)
        self.assertIn("UniSup", html)
        self.assertIn('src="/js/main.js"', html)

        # Client-side routes all fall back to the single-page shell.
        for route in ("/explore", "/chances", "/orientation", "/account", "/school/1"):
            r_status, r_html = self._req(route)
            self.assertEqual(r_status, 200, route)
            self.assertIn('id="main"', r_html, route)

        status, svg = self._req("/assets/favicon.svg")
        self.assertEqual(status, 200)
        self.assertIn("<svg", svg)

        status, css = self._req("/css/tokens.css")
        self.assertEqual(status, 200)
        self.assertIn("--blue", css)

        status, js = self._req("/js/main.js")
        self.assertEqual(status, 200)
        self.assertIn("startRouter", js)

        # A missing file with an extension is a real 404, not the page shell.
        status, _ = self._req("/js/missing.js")
        self.assertEqual(status, 404)

        status, _ = self._req("/../../.env.example")
        self.assertEqual(status, 404)

    def test_02_categories_and_criteria_bilingual(self) -> None:
        status, cats_en = self._req("/api/categories?lang=en")
        self.assertEqual(status, 200)
        codes = {c["code"] for c in cats_en["categories"]}
        self.assertIn("public_university", codes)
        self.assertIn("private_university", codes)
        self.assertIn("grande_ecole", codes)
        self.assertIn("applied_sciences", codes)
        self.assertIn("vocational_alternance", codes)
        self.assertGreaterEqual(len(codes), 11)

        status, cats_fr = self._req("/api/categories?lang=fr")
        self.assertEqual(status, 200)
        fr_names = {c["code"]: c["name"] for c in cats_fr["categories"]}
        self.assertEqual(fr_names["public_university"], "Université publique")

        status, crit_fr = self._req("/api/criteria?lang=fr")
        self.assertEqual(status, 200)
        groups = crit_fr["groups"]
        self.assertEqual([g["code"] for g in groups], ["A", "B", "C", "D", "E", "F", "G", "H"])
        total_criteria = sum(len(g["criteria"]) for g in groups)
        self.assertGreaterEqual(total_criteria, 68)

    def test_03_auth_lifecycle(self) -> None:
        status, reg = self._req(
            "/api/auth/register",
            method="POST",
            body={
                "email": "alice@example.eu",
                "password": "secret-password",
                "full_name": "Alice Dupont",
                "preferred_lang": "fr",
                "grade_avg": 15.5,
                "budget_max_eur": 3000,
            },
        )
        self.assertEqual(status, 201)
        token = reg["token"]
        self.assertEqual(reg["user"]["email"], "alice@example.eu")

        status, _ = self._req(
            "/api/auth/register",
            method="POST",
            body={"email": "alice@example.eu", "password": "secret-password"},
        )
        self.assertEqual(status, 409)

        status, _ = self._req("/api/auth/me")
        self.assertEqual(status, 401)

        status, me = self._req("/api/auth/me", token=token)
        self.assertEqual(status, 200)
        self.assertEqual(me["user"]["full_name"], "Alice Dupont")

        status, _ = self._req("/api/auth/logout", method="POST", body={}, token=token)
        self.assertEqual(status, 200)

        status, _ = self._req("/api/auth/me", token=token)
        self.assertEqual(status, 401)

        status, _ = self._req(
            "/api/auth/login",
            method="POST",
            body={"email": "alice@example.eu", "password": "wrong"},
        )
        self.assertEqual(status, 401)

        status, login = self._req(
            "/api/auth/login",
            method="POST",
            body={"email": "alice@example.eu", "password": "secret-password"},
        )
        self.assertEqual(status, 200)
        self.__class__.token = login["token"]

    def test_04_dynamic_criteria_and_c_search(self) -> None:
        token = self.__class__.token

        # Add a brand new criterion at runtime without touching schema or C code
        status, created_crit = self._req(
            "/api/criteria",
            method="POST",
            token=token,
            body={
                "group_code": "H",
                "code": "esports_arena",
                "name_en": "Campus Esports Arena",
                "name_fr": "Arène Esport sur le campus",
                "value_type": "boolean",
                "default_weight": 2.0,
            },
        )
        self.assertEqual(status, 201)
        self.assertEqual(created_crit["criterion"]["code"], "esports_arena")

        # Create 2 universities using both seeded and brand-new dynamic criteria
        status, u1 = self._req(
            "/api/universities",
            method="POST",
            token=token,
            body={
                "slug": "lille-tech",
                "name_en": "Lille Institute of Technology",
                "name_fr": "Institut de Technologie de Lille",
                "country_code": "FR",
                "city": "Lille",
                "category_code": "engineering_school",
                "is_public": True,
                "acceptance_rate": 30.0,
                "min_grade": 14.0,
                "tuition_annual_eur": 601,
                "criteria_values": {
                    "tuition_annual_eur": 601,
                    "instruction_language": "bilingual",
                    "esports_arena": True,
                },
            },
        )
        self.assertEqual(status, 201)

        status, u2 = self._req(
            "/api/universities",
            method="POST",
            token=token,
            body={
                "slug": "munich-private-biz",
                "name_en": "Munich Private Business Academy",
                "name_fr": "Académie de Commerce de Munich",
                "country_code": "DE",
                "city": "Munich",
                "category_code": "business_school",
                "is_public": False,
                "acceptance_rate": 55.0,
                "min_grade": 12.0,
                "tuition_annual_eur": 12000,
                "criteria_values": {
                    "tuition_annual_eur": 12000,
                    "instruction_language": "english_taught",
                    "esports_arena": False,
                },
            },
        )
        self.assertEqual(status, 201)

        # Save dynamic preferences for authenticated user
        status, saved = self._req(
            "/api/preferences",
            method="PUT",
            token=token,
            body={
                "grade_avg": 15.5,
                "budget_max_eur": 15000,
                "preferences": [
                    {"code": "tuition_annual_eur", "target_num": 1000, "weight": 2.0},
                    {"code": "instruction_language", "target_text": "bilingual", "weight": 1.5},
                    {"code": "esports_arena", "target_bool": True, "weight": 2.0},
                ],
            },
        )
        self.assertEqual(status, 200)
        self.assertEqual(len(saved["data"]["preferences"]), 3)

        # Search using saved preferences via C engine
        status, res = self._req("/api/search", method="POST", token=token, body={})
        self.assertEqual(status, 200)
        self.assertEqual(res["engine"], "c")
        self.assertEqual(res["count"], 2)
        self.assertEqual(res["results"][0]["slug"], "lille-tech")
        self.assertGreater(res["results"][0]["match_score"], res["results"][1]["match_score"])
        self.assertGreater(res["results"][0]["admission_probability"], 30.0)

        # Filter by budget & country
        status, filtered = self._req(
            "/api/search",
            method="POST",
            token=token,
            body={"country_code": "FR", "max_budget_eur": 1000},
        )
        self.assertEqual(status, 200)
        self.assertEqual(filtered["count"], 1)
        self.assertEqual(filtered["results"][0]["slug"], "lille-tech")

        # Detail endpoint
        uni_id = u1["university"]["id"]
        status, detail = self._req(f"/api/universities/{uni_id}?lang=fr")
        self.assertEqual(status, 200)
        self.assertEqual(detail["university"]["name"], "Institut de Technologie de Lille")

        # AI tutor stub endpoint
        status, tutor = self._req(
            "/api/tutor/advice?lang=fr",
            method="POST",
            token=token,
            body={"prompt": "Je veux devenir ingénieur IA", "target_career": "Ingénieur IA"},
        )
        self.assertEqual(status, 200)
        self.assertEqual(tutor["status"], "stub")
        self.assertEqual(tutor["lang"], "fr")


class UniSupDemoDataTest(_ServerTestCase):
    """The demo directory the front-end relies on: overview, careers, search semantics."""

    DEMO_DATA = True

    def test_overview_counts(self) -> None:
        status, data = self._req("/api/overview")
        self.assertEqual(status, 200)
        self.assertGreaterEqual(data["schools"], 20)
        self.assertGreaterEqual(data["countries"], 10)
        self.assertGreaterEqual(data["criteria"], 68)
        self.assertGreaterEqual(data["professions"], 15)

    def test_careers_by_sector_with_companies(self) -> None:
        status, data = self._req("/api/careers?lang=fr&sector=health")
        self.assertEqual(status, 200)
        careers = data["careers"]
        self.assertTrue(careers)
        self.assertTrue(all(c["sector"] == "health" for c in careers))
        starts = [c["salary_start_median_eur"] for c in careers]
        self.assertEqual(starts, sorted(starts, reverse=True))
        first = careers[0]
        self.assertTrue(first["companies"])
        self.assertTrue(first["schools"])
        self.assertGreaterEqual(first["salary_5y_median_eur"], first["salary_start_median_eur"])

    def test_search_returns_every_school_with_chances(self) -> None:
        _, overview = self._req("/api/overview")
        status, res = self._req("/api/search", method="POST", body={"student_grade": 14, "limit": 500})
        self.assertEqual(status, 200)
        self.assertEqual(res["count"], overview["schools"])
        for school in res["results"]:
            self.assertGreaterEqual(school["admission_probability"], 0)
            self.assertLessEqual(school["admission_probability"], 100)

    def test_profile_budget_applies_only_when_key_is_absent(self) -> None:
        status, reg = self._req(
            "/api/auth/register",
            method="POST",
            body={"email": "budget@example.test", "password": "budget-test-pw", "budget_max_eur": 3000},
        )
        self.assertEqual(status, 201)
        token = reg["token"]
        _, overview = self._req("/api/overview")

        # Key absent: the profile budget filters out expensive schools.
        _, implicit = self._req("/api/search", method="POST", token=token, body={"limit": 500})
        self.assertLess(implicit["count"], overview["schools"])
        self.assertTrue(all(s["tuition_annual_eur"] <= 3000 for s in implicit["results"]))

        # Explicit null: no limit, so "My chances" can score an over-budget school.
        _, explicit = self._req(
            "/api/search", method="POST", token=token, body={"limit": 500, "max_budget_eur": None}
        )
        self.assertEqual(explicit["count"], overview["schools"])


if __name__ == "__main__":
    unittest.main()
