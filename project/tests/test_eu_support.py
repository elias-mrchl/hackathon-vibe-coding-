"""Tests for EU-wide support: countries, gazetteer, EU register import and the suggestion engine."""

import http.client
import json
import os
from pathlib import Path
import sqlite3
import sys
import tempfile
import threading
import unittest

REPO_ROOT = Path(__file__).resolve().parents[2]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from project.server import countries, db, eu_registry, gov_api_service, i18n, places, search_bridge, seed_data
from project.server.main import create_server
from project.server.textnorm import contains_phrase, fold

HAVE_REGISTER = eu_registry.DATASET_PATH.is_file()
HAVE_PLACES = places.PLACES_PATH.is_file()


class TextAndCountryTest(unittest.TestCase):
    def test_fold_strips_accents_and_case(self) -> None:
        self.assertEqual(fold("Zürich"), "zurich")
        self.assertEqual(fold("Łódź"), "lodz")
        self.assertEqual(fold("Aix-en-Provence"), "aix en provence")
        self.assertEqual(fold(None), "")

    def test_phrase_matching_respects_word_boundaries(self) -> None:
        # The old substring test matched "nice" in "Venice" and "art" in "Marburg".
        self.assertFalse(contains_phrase("Venice", "nice"))
        self.assertFalse(contains_phrase("Marburg", "art"))
        self.assertTrue(contains_phrase("Nice Côte d'Azur", "nice"))

    def test_country_normalisation(self) -> None:
        for raw in ("FR", "fra", "France", "FRANCE", "France (FR)"):
            self.assertEqual(countries.normalize_country(raw), "FR", raw)
        self.assertEqual(countries.normalize_country("Deutschland"), "DE")
        self.assertEqual(countries.normalize_country("Allemagne"), "DE")
        self.assertEqual(countries.normalize_country("Czech Republic"), "CZ")
        self.assertEqual(countries.normalize_country("GB"), "GB")  # unknown 2-letter code is kept
        self.assertEqual(countries.normalize_country("Narnia"), "")
        self.assertEqual(countries.normalize_country(None), "")

    def test_every_eu_member_is_listed(self) -> None:
        self.assertEqual(len(countries.EU_MEMBER_CODES), 27)
        names = {c["code"] for c in countries.list_countries("en")}
        self.assertTrue(set(countries.EU_MEMBER_CODES) <= names)

    def test_missing_messages_do_not_leak_keys(self) -> None:
        for lang in ("en", "fr", "de"):
            self.assertNotEqual(i18n.msg("bad_request", lang), "bad_request")


@unittest.skipUnless(HAVE_PLACES, "eu_places.json.gz not shipped")
class GazetteerTest(unittest.TestCase):
    def test_exonyms_and_endonyms_resolve_to_the_same_town(self) -> None:
        gaz = places.get_gazetteer()
        self.assertGreater(len(gaz), 30000)
        cologne = gaz.lookup("Cologne", "DE")
        koln = gaz.lookup("Köln", "DE")
        self.assertTrue(cologne and koln)
        self.assertEqual((cologne[0].lat, cologne[0].lon), (koln[0].lat, koln[0].lon))
        self.assertTrue(gaz.lookup("Wien", "AT"))
        self.assertTrue(gaz.lookup("Praha", "CZ"))
        self.assertTrue(gaz.lookup("Lisboa", "PT"))

    def test_search_is_prefix_based_and_country_scoped(self) -> None:
        gaz = places.get_gazetteer()
        found = gaz.search("krak", "PL")
        self.assertTrue(found and found[0].name == "Kraków")
        self.assertTrue(all(p.country == "PL" for p in found))
        self.assertEqual(gaz.search("", "PL"), [])


@unittest.skipUnless(HAVE_REGISTER and HAVE_PLACES, "EU data files not shipped")
class RegisterAndSearchTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls._tmp = tempfile.TemporaryDirectory()
        cls.db_path = os.path.join(cls._tmp.name, "eu.db")
        db.init_db(cls.db_path, seed_universities=True)

    @classmethod
    def tearDownClass(cls) -> None:
        cls._tmp.cleanup()

    def _search(self, payload, user=None):
        with db.get_connection(self.db_path) as conn:
            return search_bridge.run_c_search(conn, payload, "en", user)

    # ---- import -------------------------------------------------------------
    def test_register_covers_every_country(self) -> None:
        with db.get_connection(self.db_path) as conn:
            by_country = {
                r["country_code"]: r["n"]
                for r in conn.execute("SELECT country_code, COUNT(*) AS n FROM universities GROUP BY 1")
            }
        self.assertGreater(sum(by_country.values()), 2000)
        for code in countries.EU_MEMBER_CODES:
            self.assertGreater(by_country.get(code, 0), 0, f"no universities for {code}")

    def test_import_is_idempotent_and_does_not_duplicate_curated_rows(self) -> None:
        with db.get_connection(self.db_path) as conn:
            before = conn.execute("SELECT COUNT(*) FROM universities").fetchone()[0]
        db.init_db(self.db_path, seed_universities=True)
        with db.get_connection(self.db_path) as conn:
            after = conn.execute("SELECT COUNT(*) FROM universities").fetchone()[0]
            delft = conn.execute(
                "SELECT COUNT(*) FROM universities WHERE country_code = 'NL' AND name_en LIKE '%Delft University of Technology%'"
            ).fetchone()[0]
            curated = conn.execute(
                "SELECT external_id, lat FROM universities WHERE slug = 'tu-delft'"
            ).fetchone()
        self.assertEqual(before, after)
        self.assertEqual(delft, 1)
        self.assertTrue(curated["external_id"])  # enriched, not replaced
        self.assertIsNotNone(curated["lat"])

    def test_unknown_data_is_flagged_not_invented(self) -> None:
        with db.get_connection(self.db_path) as conn:
            row = conn.execute(
                "SELECT has_admission_data, tuition_is_estimate, source FROM universities WHERE source = 'eu_register' LIMIT 1"
            ).fetchone()
            curated = conn.execute("SELECT has_admission_data, tuition_is_estimate FROM universities WHERE slug = 'ku-leuven'").fetchone()
        self.assertEqual((row["has_admission_data"], row["tuition_is_estimate"]), (0, 1))
        self.assertEqual((curated["has_admission_data"], curated["tuition_is_estimate"]), (1, 0))

    # ---- suggestion engine --------------------------------------------------
    def test_polish_student_gets_polish_results_ranked_by_distance(self) -> None:
        status, body = self._search(
            {"home_country": "Poland", "home_city": "Krakow", "country_codes": ["PL"], "max_distance_km": 120, "limit": 30}
        )
        self.assertEqual(status, 200)
        self.assertGreater(body["count"], 3)
        self.assertEqual(body["meta"]["home"]["country"], "PL")
        self.assertTrue(all(r["country_code"] == "PL" for r in body["results"]))
        self.assertTrue(all(r["distance_km"] <= 120 for r in body["results"]))
        self.assertTrue(any("Jagiellonian" in r["name"] for r in body["results"]))

    def test_home_city_accepts_exonyms_in_any_country(self) -> None:
        for city, country in (("Cologne", "DE"), ("Köln", "DE"), ("Vienna", "AT"), ("Wien", "AT"), ("Lisbon", "PT")):
            status, body = self._search({"home_city": city, "home_country": country, "max_distance_km": 40})
            self.assertEqual(status, 200, city)
            self.assertIsNotNone(body["meta"]["home"], city)
            self.assertGreater(body["count"], 0, city)
            self.assertEqual({r["country_code"] for r in body["results"]}, {country}, city)

    def test_unresolvable_home_is_reported_not_fatal(self) -> None:
        status, body = self._search({"home_city": "Atlantis", "home_country": "FR", "country_codes": ["FR"], "limit": 5})
        self.assertEqual(status, 200)
        self.assertGreater(body["count"], 0)
        self.assertIn("home_unresolved", {n["code"] for n in body["meta"]["notes"]})

    def test_unknown_targets_do_not_empty_the_results(self) -> None:
        status, body = self._search({"home_city": "Madrid", "home_country": "ES", "target_cities": ["Nowhereville"], "limit": 5})
        self.assertEqual(status, 200)
        self.assertGreater(body["count"], 0)
        self.assertIn("target_unresolved", {n["code"] for n in body["meta"]["notes"]})

    def test_text_query_uses_whole_words(self) -> None:
        status, body = self._search({"query": "nice", "limit": 200})
        self.assertEqual(status, 200)
        for r in body["results"]:
            self.assertTrue(contains_phrase(f"{r['name']} {r['city']}", "nice") or "nice" in fold(r["region"]).split(), r["name"])
        self.assertFalse(any(r["city"] == "Venice" for r in body["results"]))

    def test_admission_probability_only_where_there_is_data(self) -> None:
        status, body = self._search({"student_grade": 15, "home_city": "Delft", "home_country": "NL", "limit": 200})
        self.assertEqual(status, 200)
        by_slug = {r["slug"]: r for r in body["results"]}
        self.assertGreater(by_slug["tu-delft"]["admission_probability"], 30.0)
        unknown = [r for r in body["results"] if not r["has_admission_data"]]
        self.assertTrue(unknown)
        for r in unknown:
            self.assertIsNone(r["admission_probability"])
            self.assertIsNone(r["acceptance_rate"])
            self.assertIsNone(r["admission_band"])

    def test_foreign_grade_scales_are_converted(self) -> None:
        base = {"home_city": "Delft", "home_country": "NL", "limit": 200}
        _, on20 = self._search({**base, "student_grade": 16})
        _, on10 = self._search({**base, "student_grade": 8, "grade_scale": "10"})
        _, german = self._search({**base, "student_grade": 1.0, "grade_scale": "de"})
        p20 = {r["slug"]: r["admission_probability"] for r in on20["results"]}["tu-delft"]
        p10 = {r["slug"]: r["admission_probability"] for r in on10["results"]}["tu-delft"]
        pde = {r["slug"]: r["admission_probability"] for r in german["results"]}["tu-delft"]
        self.assertEqual(p20, p10)
        self.assertGreaterEqual(pde, p20)  # 1.0 is the best German grade (20/20)
        status, _ = self._search({**base, "student_grade": 25})  # 25/20 is impossible
        self.assertEqual(status, 200)  # on the default /20 scale only non-finite values are rejected
        status, bad = self._search({**base, "student_grade": 25, "grade_scale": "10"})
        self.assertEqual(status, 400)

    def test_bounds_on_missing_criteria_do_not_wipe_the_register(self) -> None:
        pref = {"code": "typical_class_size", "min_bound": 0, "max_bound": 100, "weight": 1.0, "target_num": 30}
        status, body = self._search({"preferences": [pref], "limit": 200})
        self.assertEqual(status, 200)
        self.assertGreater(body["total_matched"], 1000)
        # records that lack the criterion are scored neutrally, with their reduced coverage reported
        neutral = [r for r in body["results"] if r["coverage"] == 0.0]
        self.assertTrue(all(abs(r["match_score"] - 50.0) < 1e-6 for r in neutral))

    def test_field_fit_prefers_matching_institutions(self) -> None:
        status, body = self._search({"fields": ["health"], "home_city": "Madrid", "home_country": "ES", "limit": 10})
        self.assertEqual(status, 200)
        self.assertGreaterEqual(body["results"][0]["field_fit"], 70.0)

    def test_pagination_metadata(self) -> None:
        status, body = self._search({"limit": 5})
        self.assertEqual(status, 200)
        self.assertEqual(body["count"], 5)
        self.assertGreater(body["total_matched"], 2000)

    def test_distance_importance_zero_disables_location_scoring(self) -> None:
        _, near = self._search({"home_city": "Rome", "home_country": "IT", "limit": 3})
        _, flat = self._search({"home_city": "Rome", "home_country": "IT", "distance_importance": 0, "limit": 3})
        self.assertEqual(near["results"][0]["distance_km"], 0.0)
        self.assertNotIn("target_distance_km", flat["results"][0])
        # no criterion at all is active: every record is scored neutrally with full coverage
        self.assertEqual(flat["results"][0]["match_score"], 50.0)
        self.assertEqual(flat["results"][0]["coverage"], 1.0)


class MigrationAndSyncTest(unittest.TestCase):
    def test_old_database_is_migrated_and_country_codes_normalised(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "old.db")
            conn = sqlite3.connect(path)
            conn.executescript(
                """
                CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL,
                    password_hash TEXT NOT NULL, password_salt TEXT NOT NULL, full_name TEXT NOT NULL DEFAULT '',
                    role TEXT NOT NULL DEFAULT 'student', preferred_lang TEXT NOT NULL DEFAULT 'en',
                    grade_avg REAL DEFAULT NULL, budget_max_eur REAL DEFAULT NULL,
                    home_country TEXT DEFAULT '', home_city TEXT DEFAULT '',
                    created_at TEXT NOT NULL DEFAULT (datetime('now')));
                CREATE TABLE university_categories (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT UNIQUE NOT NULL,
                    name_en TEXT NOT NULL, name_fr TEXT NOT NULL, description_en TEXT NOT NULL DEFAULT '',
                    description_fr TEXT NOT NULL DEFAULT '');
                INSERT INTO university_categories (code, name_en, name_fr) VALUES ('public_university', 'P', 'P');
                CREATE TABLE universities (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL,
                    name_en TEXT NOT NULL, name_fr TEXT NOT NULL, country_code TEXT NOT NULL, city TEXT NOT NULL,
                    category_id INTEGER NOT NULL, is_public INTEGER NOT NULL DEFAULT 1,
                    acceptance_rate REAL NOT NULL DEFAULT 50, min_grade REAL NOT NULL DEFAULT 10,
                    tuition_annual_eur REAL NOT NULL DEFAULT 0, website TEXT NOT NULL DEFAULT '',
                    summary_en TEXT NOT NULL DEFAULT '', summary_fr TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL DEFAULT (datetime('now')));
                INSERT INTO universities (slug, name_en, name_fr, country_code, city, category_id)
                    VALUES ('legacy-u', 'Legacy U', 'Legacy U', 'FRA', 'Lille', 1);
                INSERT INTO users (email, password_hash, password_salt, home_country) VALUES ('a@b.co', 'x', 'y', 'DEU');
                """
            )
            conn.commit()
            conn.close()
            db.init_db(path)
            with db.get_connection(path) as c:
                cols = {r["name"] for r in c.execute("PRAGMA table_info(universities)")}
                self.assertTrue({"lat", "lon", "source", "has_admission_data", "search_text"} <= cols)
                self.assertEqual(c.execute("SELECT country_code FROM universities").fetchone()[0], "FR")
                self.assertEqual(c.execute("SELECT home_country FROM users").fetchone()[0], "DE")
                row = c.execute("SELECT search_text, lat FROM universities").fetchone()
                self.assertIn("legacy", row["search_text"])
                self.assertIsNotNone(row["lat"])  # Lille geocoded from the gazetteer

    def test_parcoursup_sync_flags_missing_rates_and_geolocates(self) -> None:
        record = {
            "session": "2025", "contrat_etab": "Public", "cod_uai": "0999999Z", "cod_aff_form": "99001",
            "g_ea_lib_vx": "Institut Fictif de Brest", "dep": "29", "dep_lib": "Finistère",
            "region_etab_aff": "Bretagne", "ville_etab": "Brest", "lib_for_voe_ins": "Licence - Informatique",
            "select_form": "formation non sélective", "fili": "Licence",
            "g_olocalisation_des_formations": {"lat": 48.39, "lon": -4.48}, "capa_fin": 100,
        }
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "psup.db")
            db.init_db(path)
            with db.get_connection(path) as conn:
                gov_api_service.sync_parcoursup_to_db(conn, records=[record])
                row = conn.execute("SELECT * FROM universities WHERE slug = 'psup-0999999z'").fetchone()
                self.assertEqual(row["source"], "parcoursup")
                self.assertEqual(row["has_admission_data"], 0)  # no access rate published
                self.assertEqual(row["tuition_is_estimate"], 1)
                self.assertAlmostEqual(row["lat"], 48.39, places=2)
                self.assertIn("brest", row["search_text"])


class HttpApiEuTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls._tmp = tempfile.TemporaryDirectory()
        cls.db_path = os.path.join(cls._tmp.name, "api.db")
        cls.server = create_server(host="127.0.0.1", port=0, db_path=cls.db_path, seed_universities=True)
        cls.host, cls.port = cls.server.server_address
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=5)
        cls._tmp.cleanup()

    def _json(self, conn: http.client.HTTPConnection, method: str, path: str, body=None, token=None):
        headers = {}
        raw = None
        if body is not None:
            raw = json.dumps(body)
            headers["Content-Type"] = "application/json"
        if token:
            headers["Authorization"] = f"Bearer {token}"
        conn.request(method, path, body=raw, headers=headers)
        resp = conn.getresponse()
        data = resp.read()
        return resp.status, (json.loads(data) if data else None)

    def test_options_preflight_has_no_body_and_keeps_the_connection_usable(self) -> None:
        conn = http.client.HTTPConnection(self.host, self.port, timeout=5)
        conn.request("OPTIONS", "/api/search")
        resp = conn.getresponse()
        self.assertEqual(resp.status, 204)
        self.assertEqual(resp.read(), b"")
        self.assertIn("POST", resp.getheader("Access-Control-Allow-Methods"))
        # same keep-alive connection must still answer correctly (a body on a 204 corrupts it)
        status, data = self._json(conn, "GET", "/api/health")
        self.assertEqual((status, data["status"]), (200, "ok"))
        conn.close()

    def test_countries_and_places_endpoints(self) -> None:
        conn = http.client.HTTPConnection(self.host, self.port, timeout=5)
        status, data = self._json(conn, "GET", "/api/countries?lang=fr")
        self.assertEqual(status, 200)
        codes = {c["code"]: c for c in data["countries"]}
        self.assertTrue(set(countries.EU_MEMBER_CODES) <= set(codes))
        self.assertEqual(codes["DE"]["name"], "Allemagne")
        if HAVE_REGISTER:
            self.assertGreater(codes["PL"]["university_count"], 50)
        if HAVE_PLACES:
            status, data = self._json(conn, "GET", "/api/places?q=K%C3%B6ln&country=Deutschland")
            self.assertEqual(status, 200)
            self.assertEqual(data["places"][0]["country_code"], "DE")
            status, data = self._json(conn, "GET", "/api/places?q=")
            self.assertEqual(data["places"], [])
        conn.close()

    def test_directory_is_paginated_and_accent_insensitive(self) -> None:
        conn = http.client.HTTPConnection(self.host, self.port, timeout=5)
        status, data = self._json(conn, "GET", "/api/universities?limit=7&offset=0")
        self.assertEqual(status, 200)
        self.assertEqual(len(data["universities"]), 7)
        if HAVE_REGISTER:
            self.assertGreater(data["total_count"], 2000)
            status, page2 = self._json(conn, "GET", "/api/universities?limit=7&offset=7")
            self.assertNotEqual(data["universities"][0]["id"], page2["universities"][0]["id"])
            status, zurich = self._json(conn, "GET", "/api/universities?q=zurich&country_code=Switzerland")
            self.assertEqual(status, 200)
            self.assertTrue(zurich["universities"])
            self.assertTrue(all(u["country_code"] == "CH" for u in zurich["universities"]))
        status, _ = self._json(conn, "GET", "/api/universities?limit=abc")
        self.assertEqual(status, 400)
        conn.close()

    def test_registration_and_admin_input_normalise_countries(self) -> None:
        conn = http.client.HTTPConnection(self.host, self.port, timeout=5)
        status, reg = self._json(
            conn, "POST", "/api/auth/register",
            {"email": "eu@example.com", "password": "secret12", "home_country": "Allemagne", "home_city": "Köln"},
        )
        self.assertEqual(status, 201)
        self.assertEqual(reg["user"]["home_country"], "DE")
        token = reg["token"]
        status, _ = self._json(conn, "PUT", "/api/preferences", {"home_country": "France"}, token=token)
        self.assertEqual(status, 200)
        status, me = self._json(conn, "GET", "/api/auth/me", token=token)
        self.assertEqual(me["user"]["home_country"], "FR")
        # a stored home town drives distance when the request names none
        status, res = self._json(conn, "POST", "/api/search", {"limit": 3}, token=token)
        self.assertEqual(status, 200)
        conn.close()


if __name__ == "__main__":
    unittest.main()
