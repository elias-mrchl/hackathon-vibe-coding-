"""University categories, directory queries, and detail endpoints."""

import json
import math
import sqlite3
from typing import Any, Mapping, Optional
from urllib.parse import urlparse

from .gov_api_service import format_parcoursup_row
from .i18n import msg, pick_localized


def _is_valid_http_url(raw: str) -> bool:
    if not raw:
        return True
    parsed = urlparse(raw)
    return parsed.scheme in ("http", "https") and bool(parsed.netloc)


def list_categories(conn: sqlite3.Connection, lang: str) -> list[dict[str, Any]]:
    """Return all EU higher-education university categories."""
    rows = conn.execute(
        "SELECT * FROM university_categories ORDER BY id ASC"
    ).fetchall()
    return [
        {
            "id": r["id"],
            "code": r["code"],
            "name": pick_localized(r, "name", lang),
            "name_en": r["name_en"],
            "name_fr": r["name_fr"],
            "description": pick_localized(r, "description", lang),
        }
        for r in rows
    ]


def list_universities(
    conn: sqlite3.Connection,
    lang: str,
    category_id: Optional[int] = None,
    country_code: Optional[str] = None,
    is_public: Optional[int] = None,
    query_text: Optional[str] = None,
) -> list[dict[str, Any]]:
    """List universities filtered by basic attributes."""
    sql = """
        SELECT u.*, c.code AS category_code, c.name_en AS cat_en, c.name_fr AS cat_fr
        FROM universities u
        JOIN university_categories c ON c.id = u.category_id
        WHERE 1 = 1
    """
    params: list[Any] = []
    if category_id is not None:
        sql += " AND u.category_id = ?"
        params.append(category_id)
    if country_code:
        sql += " AND UPPER(u.country_code) = ?"
        params.append(country_code.strip().upper())
    if is_public is not None:
        sql += " AND u.is_public = ?"
        params.append(is_public)
    if query_text:
        like = f"%{query_text.strip()}%"
        sql += " AND (u.name_en LIKE ? OR u.name_fr LIKE ? OR u.city LIKE ?)"
        params.extend([like, like, like])
    sql += " ORDER BY u.id ASC"

    rows = conn.execute(sql, params).fetchall()
    return [
        {
            "id": r["id"],
            "slug": r["slug"],
            "name": pick_localized(r, "name", lang),
            "name_en": r["name_en"],
            "name_fr": r["name_fr"],
            "country_code": r["country_code"],
            "city": r["city"],
            "category_id": r["category_id"],
            "category_code": r["category_code"],
            "category_name": r[f"cat_{lang}"] if f"cat_{lang}" in r.keys() and r[f"cat_{lang}"] else r["cat_en"],
            "is_public": bool(r["is_public"]),
            "acceptance_rate": r["acceptance_rate"],
            "min_grade": r["min_grade"],
            "tuition_annual_eur": r["tuition_annual_eur"],
            "website": r["website"],
            "summary": pick_localized(r, "summary", lang),
        }
        for r in rows
    ]


def get_university_detail(
    conn: sqlite3.Connection,
    uni_id: int,
    lang: str,
) -> Optional[dict[str, Any]]:
    """Fetch full university profile including dynamic criteria, partners, and careers."""
    r = conn.execute(
        """
        SELECT u.*, c.code AS category_code, c.name_en AS cat_en, c.name_fr AS cat_fr
        FROM universities u
        JOIN university_categories c ON c.id = u.category_id
        WHERE u.id = ?
        """,
        (uni_id,),
    ).fetchone()
    if not r:
        return None

    crit_rows = conn.execute(
        """
        SELECT d.id, d.code, d.name_en, d.name_fr, d.value_type, d.unit,
               v.num_value, v.bool_value, v.text_value
        FROM university_criteria_values v
        JOIN criteria_definitions d ON d.id = v.criterion_id
        WHERE v.university_id = ?
        ORDER BY d.group_id ASC, d.id ASC
        """,
        (uni_id,),
    ).fetchall()
    exchanges = conn.execute(
        "SELECT * FROM exchange_agreements WHERE university_id = ? ORDER BY id ASC",
        (uni_id,),
    ).fetchall()
    careers = conn.execute(
        "SELECT * FROM career_outcomes WHERE university_id = ? ORDER BY id ASC",
        (uni_id,),
    ).fetchall()
    psup_rows = conn.execute(
        """
        SELECT * FROM parcoursup_formations
        WHERE university_id = ?
          AND session = COALESCE((SELECT MAX(session) FROM parcoursup_formations), '')
        ORDER BY COALESCE(capacity, 0) DESC, id ASC
        """,
        (uni_id,),
    ).fetchall()

    return {
        "id": r["id"],
        "slug": r["slug"],
        "name": pick_localized(r, "name", lang),
        "country_code": r["country_code"],
        "city": r["city"],
        "category_id": r["category_id"],
        "category_code": r["category_code"],
        "category_name": r[f"cat_{lang}"] if r[f"cat_{lang}"] else r["cat_en"],
        "is_public": bool(r["is_public"]),
        "acceptance_rate": r["acceptance_rate"],
        "min_grade": r["min_grade"],
        "tuition_annual_eur": r["tuition_annual_eur"],
        "website": r["website"],
        "summary": pick_localized(r, "summary", lang),
        "criteria_values": [
            {
                "criterion_id": cr["id"],
                "code": cr["code"],
                "name": pick_localized(cr, "name", lang),
                "value_type": cr["value_type"],
                "unit": cr["unit"],
                "num_value": cr["num_value"],
                "bool_value": None if cr["bool_value"] is None else bool(cr["bool_value"]),
                "text_value": cr["text_value"],
            }
            for cr in crit_rows
        ],
        "exchange_agreements": [dict(ex) for ex in exchanges],
        "career_outcomes": [
            {
                "id": co["id"],
                "profession": pick_localized(co, "profession", lang),
                "sector": co["sector"],
                "company_name": co["company_name"],
                "salary_start_eur": co["salary_start_eur"],
                "salary_5y_eur": co["salary_5y_eur"],
                "employment_rate_6m": co["employment_rate_6m"],
            }
            for co in careers
        ],
        "parcoursup_formations": [format_parcoursup_row(pf) for pf in psup_rows],
    }


def create_university(
    conn: sqlite3.Connection,
    payload: Mapping[str, Any],
    lang: str,
) -> tuple[int, dict[str, Any]]:
    """Insert a university and optional dynamic criteria values into SQLite."""
    slug = str(payload.get("slug", "")).strip().lower()
    name_en = str(payload.get("name_en", "")).strip()
    name_fr = str(payload.get("name_fr", name_en)).strip()
    country_code = str(payload.get("country_code", "")).strip().upper()[:3]
    city = str(payload.get("city", "")).strip()
    cat_code = str(payload.get("category_code", "")).strip().lower()
    cat_id = payload.get("category_id")

    if not slug or not name_en or not country_code or not city:
        return 400, {"error": msg("invalid_university", lang)}

    if cat_id is None and cat_code:
        cat_row = conn.execute(
            "SELECT id FROM university_categories WHERE code = ?", (cat_code,)
        ).fetchone()
        if not cat_row:
            return 404, {"error": msg("category_not_found", lang)}
        cat_id = cat_row["id"]
    elif cat_id is None:
        return 400, {"error": msg("category_not_found", lang)}

    website = str(payload.get("website", "")).strip()
    if not _is_valid_http_url(website):
        return 400, {"error": msg("bad_request", lang)}

    try:
        int_cat_id = int(cat_id)
        acc_rate = float(payload.get("acceptance_rate", 50.0))
        min_grade = float(payload.get("min_grade", 10.0))
        tuition = float(payload.get("tuition_annual_eur", 0.0))
    except (ValueError, TypeError):
        return 400, {"error": msg("bad_request", lang)}
    if not (math.isfinite(acc_rate) and math.isfinite(min_grade) and math.isfinite(tuition)):
        return 400, {"error": msg("bad_request", lang)}

    try:
        cur = conn.execute(
            """
            INSERT INTO universities
                (slug, name_en, name_fr, country_code, city, category_id,
                 is_public, acceptance_rate, min_grade, tuition_annual_eur,
                 website, summary_en, summary_fr)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                slug,
                name_en,
                name_fr,
                country_code,
                city,
                int_cat_id,
                1 if payload.get("is_public", True) else 0,
                acc_rate,
                min_grade,
                tuition,
                website,
                str(payload.get("summary_en", "")),
                str(payload.get("summary_fr", "")),
            ),
        )
    except sqlite3.IntegrityError:
        return 400, {"error": msg("bad_request", lang)}
    uni_id = int(cur.lastrowid)

    crit_values = payload.get("criteria_values")
    if isinstance(crit_values, dict):
        defs = {
            r["code"]: r
            for r in conn.execute("SELECT id, code, value_type FROM criteria_definitions").fetchall()
        }
        for code, val in crit_values.items():
            d = defs.get(code)
            if not d:
                continue
            num_val = float(val) if d["value_type"] == "numeric" and val is not None else None
            bool_val = int(bool(val)) if d["value_type"] == "boolean" and val is not None else None
            txt_val = str(val) if d["value_type"] in ("enum", "text") and val is not None else None
            conn.execute(
                """
                INSERT OR REPLACE INTO university_criteria_values
                    (university_id, criterion_id, num_value, bool_value, text_value)
                VALUES (?, ?, ?, ?, ?)
                """,
                (uni_id, d["id"], num_val, bool_val, txt_val),
            )

    conn.commit()
    return 201, {"university": get_university_detail(conn, uni_id, lang)}

