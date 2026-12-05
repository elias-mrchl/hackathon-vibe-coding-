"""ctypes bridge to the compiled C university search and matching engine."""

import ctypes
import json
import math
from pathlib import Path
import sqlite3
from typing import Any, Mapping, Optional
import unicodedata

from . import config
from .i18n import msg, pick_localized

_C_INT_MAX = 2_147_483_647


def _parse_int_range(val: Any, min_val: int, max_val: int) -> Optional[int]:
    if isinstance(val, bool):
        return None
    try:
        parsed = int(val)
    except (ValueError, TypeError):
        return None
    if parsed < min_val or parsed > max_val:
        return None
    return parsed


def _parse_finite_float(val: Any) -> Optional[float]:
    if isinstance(val, bool):
        return None
    try:
        parsed = float(val)
    except (ValueError, TypeError):
        return None
    return parsed if math.isfinite(parsed) else None

CRIT_TYPE_NUM = 0
CRIT_TYPE_BOOL = 1
CRIT_TYPE_ENUM = 2


class CCriterionVal(ctypes.Structure):
    _fields_ = [
        ("criterion_id", ctypes.c_int),
        ("value_type", ctypes.c_int),
        ("num_val", ctypes.c_double),
        ("bool_val", ctypes.c_int),
    ]


class CUniversityItem(ctypes.Structure):
    _fields_ = [
        ("id", ctypes.c_int),
        ("category_id", ctypes.c_int),
        ("is_public", ctypes.c_int),
        ("country_code", ctypes.c_char * 4),
        ("acceptance_rate", ctypes.c_double),
        ("min_grade", ctypes.c_double),
        ("tuition_eur", ctypes.c_double),
        ("num_criteria", ctypes.c_int),
        ("criteria", ctypes.POINTER(CCriterionVal)),
    ]


class CQueryPref(ctypes.Structure):
    _fields_ = [
        ("criterion_id", ctypes.c_int),
        ("value_type", ctypes.c_int),
        ("target_num", ctypes.c_double),
        ("bool_val", ctypes.c_int),
        ("weight", ctypes.c_double),
        ("higher_is_better", ctypes.c_int),
        ("enforce_bounds", ctypes.c_int),
        ("min_bound", ctypes.c_double),
        ("max_bound", ctypes.c_double),
        ("scale_span", ctypes.c_double),
    ]


class CSearchQuery(ctypes.Structure):
    _fields_ = [
        ("category_id", ctypes.c_int),
        ("public_filter", ctypes.c_int),
        ("country_code", ctypes.c_char * 4),
        ("student_grade", ctypes.c_double),
        ("max_budget", ctypes.c_double),
        ("max_results", ctypes.c_int),
        ("num_prefs", ctypes.c_int),
        ("prefs", ctypes.POINTER(CQueryPref)),
    ]


class CSearchResult(ctypes.Structure):
    _fields_ = [
        ("university_id", ctypes.c_int),
        ("match_score", ctypes.c_double),
        ("admission_prob", ctypes.c_double),
    ]


_C_LIB: Optional[ctypes.CDLL] = None


def load_c_engine() -> Optional[ctypes.CDLL]:
    """Load libunisup_search.so once and configure function signature."""
    global _C_LIB
    if _C_LIB is not None:
        return _C_LIB
    lib_path = Path(config.C_LIB_PATH)
    if not lib_path.exists():
        return None
    lib = ctypes.CDLL(str(lib_path))
    lib.search_universities.argtypes = [
        ctypes.POINTER(CUniversityItem),
        ctypes.c_int,
        ctypes.POINTER(CSearchQuery),
        ctypes.POINTER(CSearchResult),
    ]
    lib.search_universities.restype = ctypes.c_int
    _C_LIB = lib
    return _C_LIB


def _map_value_type(vtype: str) -> int:
    if vtype == "boolean":
        return CRIT_TYPE_BOOL
    if vtype == "enum":
        return CRIT_TYPE_ENUM
    return CRIT_TYPE_NUM


def _enum_index(options: list[str], raw: Any) -> float:
    if raw is None:
        return -1.0
    if isinstance(raw, (int, float)):
        return float(raw)
    s = str(raw).strip()
    return float(options.index(s)) if s in options else -1.0


def _load_criteria_meta(conn: sqlite3.Connection) -> tuple[dict[int, Any], dict[str, Any], dict[int, list[str]]]:
    rows = conn.execute("SELECT * FROM criteria_definitions").fetchall()
    by_id = {int(r["id"]): r for r in rows}
    by_code = {r["code"]: r for r in rows}
    enums = {int(r["id"]): json.loads(r["enum_options_json"] or "[]") for r in rows}
    return by_id, by_code, enums


EU_CITY_COORDS: dict[str, tuple[float, float]] = {
    "paris": (48.8566, 2.3522),
    "gif-sur-yvette": (48.7018, 2.1342),
    "palaiseau": (48.7145, 2.2457),
    "lille": (50.6292, 3.0573),
    "lyon": (45.7640, 4.8357),
    "marseille": (43.2965, 5.3698),
    "toulouse": (43.6047, 1.4442),
    "bordeaux": (44.8378, -0.5792),
    "nantes": (47.2184, -1.5536),
    "strasbourg": (48.5734, 7.7521),
    "nice": (43.7102, 7.2620),
    "rennes": (48.1173, -1.6778),
    "grenoble": (45.1885, 5.7245),
    "montpellier": (43.6108, 3.8767),
    "reims": (49.2583, 4.0317),
    "rouen": (49.4432, 1.0999),
    "nancy": (48.6921, 6.1844),
    "dijon": (47.3220, 5.0415),
    "zurich": (47.3769, 8.5417),
    "munich": (48.1351, 11.5820),
    "delft": (52.0116, 4.3571),
    "leuven": (50.8798, 4.7005),
    "berlin": (52.5200, 13.4050),
    "amsterdam": (52.3676, 4.9041),
    "brussels": (50.8503, 4.3517),
    "bruxelles": (50.8503, 4.3517),
    "madrid": (40.4168, -3.7038),
    "barcelona": (41.3874, 2.1686),
    "milan": (45.4642, 9.1900),
    "rome": (41.9028, 12.4964),
    "vienna": (48.2082, 16.3738),
    "dublin": (53.3498, -6.2603),
    "stockholm": (59.3293, 18.0686),
    "copenhagen": (55.6761, 12.5683),
    "helsinki": (60.1699, 24.9384),
    "lisbon": (38.7223, -9.1393),
    "warsaw": (52.2297, 21.0122),
    "prague": (50.0755, 14.4378),
    "oslo": (59.9139, 10.7522),
}

FIELD_KEYWORDS: dict[str, tuple[str, ...]] = {
    "cs_ai": ("informatique", "computer", "numérique", "numerique", "data", "logiciel", "cybersécurité", "réseaux"),
    "engineering": ("ingénieur", "ingenieur", "engineering", "génie", "mécanique", "électronique", "industriel", "aéronautique"),
    "business": ("commerce", "management", "gestion", "économie", "finance", "marketing", "comptabilité"),
    "health": ("santé", "médecine", "medecine", "infirmier", "ifsi", "pass", "las", "pharmacie", "kiné", "biologie"),
    "law": ("droit", "juridique", "science politique", "politique", "administration", "sciences po"),
    "arts": ("art", "design", "architecture", "audiovisuel", "cinéma", "musique", "mode", "dn made"),
    "humanities": ("lettres", "langues", "histoire", "géographie", "psychologie", "sociologie", "philosophie", "éducation"),
    "sciences": ("mathématiques", "mathematiques", "physique", "chimie", "sciences de la vie", "terre", "staps"),
}

DIPLOMA_CAT_FALLBACK: dict[str, tuple[str, ...]] = {
    "Licence": ("public_university", "private_university"),
    "BUT": ("applied_sciences",),
    "BTS": ("vocational_alternance", "applied_sciences"),
    "CPGE": ("grande_ecole",),
    "Ecole d'Ingénieur": ("engineering_school", "public_university"),
    "Ecole de Commerce": ("business_school",),
    "PASS": ("medical_health",),
    "Licence_Las": ("medical_health",),
    "IFSI": ("medical_health",),
    "Art": ("art_conservatory",),
}


def _norm_place(val: str) -> str:
    decomposed = unicodedata.normalize("NFKD", val or "")
    ascii_only = "".join(ch for ch in decomposed if not unicodedata.combining(ch))
    return " ".join(ascii_only.lower().strip().split())


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 1)


def _resolve_city_coords(conn: sqlite3.Connection, city_name: str) -> Optional[tuple[float, float]]:
    norm = _norm_place(city_name)
    if not norm:
        return None
    if norm in EU_CITY_COORDS:
        return EU_CITY_COORDS[norm]
    row = conn.execute(
        """
        SELECT AVG(lat) AS lat, AVG(lon) AS lon
        FROM parcoursup_formations
        WHERE LOWER(city) = ? AND lat IS NOT NULL AND lon IS NOT NULL
        """,
        (city_name.strip().lower(),),
    ).fetchone()
    if row and row["lat"] is not None and row["lon"] is not None:
        return float(row["lat"]), float(row["lon"])
    like_row = conn.execute(
        """
        SELECT AVG(lat) AS lat, AVG(lon) AS lon
        FROM parcoursup_formations
        WHERE LOWER(city) LIKE ? AND lat IS NOT NULL AND lon IS NOT NULL
        """,
        (f"%{city_name.strip().lower()}%",),
    ).fetchone()
    if like_row and like_row["lat"] is not None and like_row["lon"] is not None:
        return float(like_row["lat"]), float(like_row["lon"])
    return None


def _load_uni_coords(conn: sqlite3.Connection, uni_rows: list[sqlite3.Row]) -> dict[int, tuple[float, float]]:
    coords: dict[int, tuple[float, float]] = {}
    has_psup = conn.execute("SELECT 1 FROM parcoursup_formations LIMIT 1").fetchone() is not None
    if has_psup:
        for r in conn.execute(
            """
            SELECT university_id, AVG(lat) AS lat, AVG(lon) AS lon
            FROM parcoursup_formations
            WHERE university_id IS NOT NULL AND lat IS NOT NULL AND lon IS NOT NULL
            GROUP BY university_id
            """
        ).fetchall():
            coords[int(r["university_id"])] = (float(r["lat"]), float(r["lon"]))
    for u in uni_rows:
        uid = int(u["id"])
        if uid in coords:
            continue
        c_norm = _norm_place(u["city"] or "")
        if c_norm in EU_CITY_COORDS:
            coords[uid] = EU_CITY_COORDS[c_norm]
    return coords


def _matching_uni_ids_from_formations(
    conn: sqlite3.Connection,
    uni_rows: list[sqlite3.Row],
    diplomas: list[str],
    fields: list[str],
    target_cities: list[str],
) -> tuple[Optional[set[int]], dict[int, int]]:
    """Filter or score universities using Parcoursup formations + EU metadata."""
    has_psup = conn.execute(
        "SELECT 1 FROM parcoursup_formations WHERE session = COALESCE((SELECT MAX(session) FROM parcoursup_formations), '') LIMIT 1"
    ).fetchone() is not None

    latest_sess_sql = "session = COALESCE((SELECT MAX(session) FROM parcoursup_formations), '')"
    allowed_ids: Optional[set[int]] = None
    bonus_hits: dict[int, int] = {}

    if target_cities:
        norm_targets = [_norm_place(tc) for tc in target_cities if tc.strip()]
        city_matched: set[int] = set()
        for u in uni_rows:
            ucity = _norm_place(u["city"] or "")
            if any(nt in ucity or ucity in nt for nt in norm_targets):
                city_matched.add(int(u["id"]))
        if has_psup:
            like_clauses = " OR ".join("LOWER(city) LIKE ? OR LOWER(region) LIKE ? OR LOWER(department_name) LIKE ?" for _ in norm_targets)
            params = []
            for nt in norm_targets:
                like = f"%{nt}%"
                params.extend([like, like, like])
            for r in conn.execute(
                f"SELECT DISTINCT university_id FROM parcoursup_formations WHERE university_id IS NOT NULL AND {latest_sess_sql} AND ({like_clauses})",
                params,
            ).fetchall():
                city_matched.add(int(r["university_id"]))
        allowed_ids = city_matched

    if diplomas:
        dip_matched: set[int] = set()
        fallback_cats = {cat for d in diplomas for cat in DIPLOMA_CAT_FALLBACK.get(d, ())}
        for u in uni_rows:
            if (u["country_code"] or "").upper() != "FR" and u["category_code"] in fallback_cats:
                dip_matched.add(int(u["id"]))
        if has_psup:
            placeholders = ",".join("?" for _ in diplomas)
            for r in conn.execute(
                f"SELECT DISTINCT university_id FROM parcoursup_formations WHERE university_id IS NOT NULL AND {latest_sess_sql} AND fili IN ({placeholders})",
                tuple(diplomas),
            ).fetchall():
                dip_matched.add(int(r["university_id"]))
        else:
            for u in uni_rows:
                if u["category_code"] in fallback_cats:
                    dip_matched.add(int(u["id"]))
        allowed_ids = dip_matched if allowed_ids is None else (allowed_ids & dip_matched)

    if fields:
        kws = [kw for f in fields for kw in FIELD_KEYWORDS.get(f, (f.lower(),))]
        field_matched: set[int] = set()
        for u in uni_rows:
            blob = f"{u['name_en']} {u['name_fr']} {u['summary_en']} {u['summary_fr']}".lower()
            if any(kw in blob for kw in kws):
                field_matched.add(int(u["id"]))
                bonus_hits[int(u["id"])] = bonus_hits.get(int(u["id"]), 0) + 1
        if has_psup and kws:
            like_clauses = " OR ".join(
                "LOWER(program_name) LIKE ? OR LOWER(form_label) LIKE ? OR LOWER(detail_label) LIKE ?"
                for _ in kws
            )
            params = []
            for kw in kws:
                like = f"%{kw}%"
                params.extend([like, like, like])
            for r in conn.execute(
                f"SELECT DISTINCT university_id FROM parcoursup_formations WHERE university_id IS NOT NULL AND {latest_sess_sql} AND ({like_clauses})",
                params,
            ).fetchall():
                uid = int(r["university_id"])
                field_matched.add(uid)
                bonus_hits[uid] = bonus_hits.get(uid, 0) + 1
        allowed_ids = field_matched if allowed_ids is None else (allowed_ids & field_matched)

    return allowed_ids, bonus_hits


def _fetch_filtered_universities(
    conn: sqlite3.Connection,
    text_filter: str,
    category_ids: Optional[list[int]] = None,
    country_codes: Optional[list[str]] = None,
) -> list[sqlite3.Row]:
    rows = conn.execute(
        """
        SELECT u.*, c.code AS category_code, c.name_en AS cat_en, c.name_fr AS cat_fr
        FROM universities u
        JOIN university_categories c ON c.id = u.category_id
        ORDER BY u.id ASC
        """
    ).fetchall()
    if category_ids:
        cat_set = {int(cid) for cid in category_ids}
        rows = [u for u in rows if int(u["category_id"]) in cat_set]
    if country_codes:
        cc_set = {str(cc).strip().upper() for cc in country_codes if str(cc).strip()}
        if cc_set:
            rows = [u for u in rows if (u["country_code"] or "").upper() in cc_set]
    if not text_filter:
        return rows
    needle = text_filter.lower()
    return [
        u for u in rows
        if needle in u["name_en"].lower()
        or needle in u["name_fr"].lower()
        or needle in u["city"].lower()
    ]


def _build_c_universities(
    conn: sqlite3.Connection,
    uni_rows: list[sqlite3.Row],
    defs_by_id: dict[int, Any],
    enum_cache: dict[int, list[str]],
    pref_crit_ids: set[int],
) -> tuple[Any, list[Any]]:
    uni_ids = {int(u["id"]) for u in uni_rows}
    vals_by_uni: dict[int, list[sqlite3.Row]] = {}
    if pref_crit_ids:
        placeholders = ",".join("?" for _ in pref_crit_ids)
        sql = f"SELECT * FROM university_criteria_values WHERE criterion_id IN ({placeholders})"
        for vr in conn.execute(sql, tuple(pref_crit_ids)).fetchall():
            uid = int(vr["university_id"])
            if uid in uni_ids:
                vals_by_uni.setdefault(uid, []).append(vr)

    c_unis = (CUniversityItem * len(uni_rows))()
    keepalive: list[Any] = []
    for idx, u in enumerate(uni_rows):
        u_vals = vals_by_uni.get(int(u["id"]), [])
        c_vals = (CCriterionVal * max(1, len(u_vals)))()
        for j, vr in enumerate(u_vals):
            cid = int(vr["criterion_id"])
            cdef = defs_by_id.get(cid)
            vtype = _map_value_type(cdef["value_type"]) if cdef else CRIT_TYPE_NUM
            num_val = float(vr["num_value"]) if vr["num_value"] is not None else 0.0
            if vtype == CRIT_TYPE_ENUM:
                num_val = _enum_index(enum_cache.get(cid, []), vr["text_value"])
            c_vals[j] = CCriterionVal(
                criterion_id=cid,
                value_type=vtype,
                num_val=num_val,
                bool_val=int(vr["bool_value"]) if vr["bool_value"] is not None else 0,
            )
        keepalive.append(c_vals)
        c_unis[idx] = CUniversityItem(
            id=int(u["id"]),
            category_id=int(u["category_id"]),
            is_public=int(u["is_public"]),
            country_code=str(u["country_code"] or "").upper()[:3].encode("ascii", "ignore"),
            acceptance_rate=float(u["acceptance_rate"]),
            min_grade=float(u["min_grade"]),
            tuition_eur=float(u["tuition_annual_eur"]),
            num_criteria=len(u_vals),
            criteria=c_vals,
        )
    return c_unis, keepalive


def _build_single_c_pref(
    p: Mapping[str, Any],
    cdef: sqlite3.Row,
    enum_opts: list[str],
) -> Optional[CQueryPref]:
    cid = int(cdef["id"])
    vtype = _map_value_type(cdef["value_type"])
    min_b, max_b = p.get("min_bound"), p.get("max_bound")
    enforce = 1 if (min_b is not None or max_b is not None) else 0
    span = 100.0
    if cdef["min_val"] is not None and cdef["max_val"] is not None:
        span = max(1.0, float(cdef["max_val"]) - float(cdef["min_val"]))

    t_num, b_val = 0.0, 0
    if vtype == CRIT_TYPE_BOOL:
        if p.get("target_bool") is None:
            return None
        b_val = int(bool(p["target_bool"]))
    elif vtype == CRIT_TYPE_ENUM:
        raw_enum = p.get("target_text") if p.get("target_text") is not None else p.get("target_num")
        t_num = _enum_index(enum_opts, raw_enum)
        if t_num < 0:
            return None
    elif p.get("target_num") is not None:
        t_num = float(p["target_num"])
    elif int(cdef["higher_is_better"]) > 0 and cdef["max_val"] is not None:
        t_num = float(cdef["max_val"])
    elif int(cdef["higher_is_better"]) < 0 and cdef["min_val"] is not None:
        t_num = float(cdef["min_val"])
    elif not enforce:
        return None

    return CQueryPref(
        criterion_id=cid,
        value_type=vtype,
        target_num=t_num,
        bool_val=b_val,
        weight=float(p.get("weight", cdef["default_weight"])),
        higher_is_better=int(cdef["higher_is_better"]),
        enforce_bounds=enforce,
        min_bound=float(min_b) if min_b is not None else -1e12,
        max_bound=float(max_b) if max_b is not None else 1e12,
        scale_span=span,
    )


def _build_c_prefs(
    conn: sqlite3.Connection,
    payload: Mapping[str, Any],
    user: Optional[Mapping[str, Any]],
    defs_by_id: dict[int, Any],
    defs_by_code: dict[str, Any],
    enum_cache: dict[int, list[str]],
) -> tuple[Any, int]:
    raw_prefs = payload.get("preferences")
    if raw_prefs is None and user is not None:
        raw_prefs = [
            dict(r)
            for r in conn.execute(
                "SELECT * FROM user_preferences WHERE user_id = ?", (user["id"],)
            ).fetchall()
        ]

    parsed: list[CQueryPref] = []
    for p in raw_prefs or []:
        cdef = (
            defs_by_id.get(int(p["criterion_id"]))
            if p.get("criterion_id") is not None
            else defs_by_code.get(str(p.get("code", "")))
        )
        if not cdef:
            continue
        built = _build_single_c_pref(p, cdef, enum_cache.get(int(cdef["id"]), []))
        if built is not None:
            parsed.append(built)

    c_prefs = (CQueryPref * max(1, len(parsed)))()
    for i, cp in enumerate(parsed):
        c_prefs[i] = cp
    return c_prefs, len(parsed)


def _format_search_results(
    c_results: Any,
    matched_count: int,
    uni_map: dict[int, sqlite3.Row],
    lang: str,
) -> list[dict[str, Any]]:
    out = []
    for i in range(matched_count):
        res = c_results[i]
        u = uni_map[res.university_id]
        out.append(
            {
                "id": u["id"],
                "slug": u["slug"],
                "name": pick_localized(u, "name", lang),
                "country_code": u["country_code"],
                "city": u["city"],
                "category_id": u["category_id"],
                "category_code": u["category_code"],
                "category_name": u[f"cat_{lang}"] if f"cat_{lang}" in u.keys() and u[f"cat_{lang}"] else u["cat_en"],
                "is_public": bool(u["is_public"]),
                "acceptance_rate": u["acceptance_rate"],
                "min_grade": u["min_grade"],
                "tuition_annual_eur": u["tuition_annual_eur"],
                "match_score": round(res.match_score, 2),
                "admission_probability": round(res.admission_prob, 2),
            }
        )
    return out


def run_c_search(
    conn: sqlite3.Connection,
    payload: Mapping[str, Any],
    lang: str,
    user: Optional[Mapping[str, Any]] = None,
) -> tuple[int, dict[str, Any]]:
    """Run dynamic filtering, weighted matching, and admission scoring via C."""
    lib = load_c_engine()
    if lib is None:
        return 503, {"error": "C search engine library not compiled."}

    raw_limit = payload.get("limit", 50)
    limit = _parse_int_range(raw_limit, 1, 200)
    if limit is None:
        return 400, {"error": msg("bad_request", lang)}

    raw_cat = payload.get("category_id")
    c_category_id = -1
    if raw_cat is not None:
        c_category_id = _parse_int_range(raw_cat, 0, _C_INT_MAX)
        if c_category_id is None:
            return 400, {"error": msg("bad_request", lang)}

    for list_key in ("diplomas", "fields", "target_cities"):
        raw_list = payload.get(list_key)
        if raw_list is not None and (not isinstance(raw_list, list) or len(raw_list) > 50):
            return 400, {"error": msg("bad_request", lang)}

    raw_cat_ids = payload.get("category_ids")
    cat_ids = [int(x) for x in raw_cat_ids if str(x).isdigit()] if isinstance(raw_cat_ids, list) else None
    raw_countries = payload.get("country_codes")
    country_codes = [str(x) for x in raw_countries] if isinstance(raw_countries, list) else None

    uni_rows = _fetch_filtered_universities(
        conn,
        str(payload.get("query", "")).strip(),
        category_ids=cat_ids,
        country_codes=country_codes,
    )
    if not uni_rows:
        return 200, {"engine": "c", "count": 0, "results": []}

    diplomas = [str(x) for x in (payload.get("diplomas") or []) if str(x).strip()]
    fields = [str(x) for x in (payload.get("fields") or []) if str(x).strip()]
    target_cities = [str(x) for x in (payload.get("target_cities") or []) if str(x).strip()]
    if diplomas or fields or target_cities:
        allowed_ids, _ = _matching_uni_ids_from_formations(conn, uni_rows, diplomas, fields, target_cities)
        if allowed_ids is not None:
            uni_rows = [u for u in uni_rows if int(u["id"]) in allowed_ids]
            if not uni_rows:
                return 200, {"engine": "c", "count": 0, "results": []}

    home_city = str(payload.get("home_city") or (user.get("home_city") if user else "") or "").strip()
    home_norm = _norm_place(home_city)
    max_distance_km = payload.get("max_distance_km")
    max_d = None
    if max_distance_km is not None:
        max_d = _parse_finite_float(max_distance_km)
        if max_d is None or max_d < 0:
            return 400, {"error": msg("bad_request", lang)}
    home_coords = _resolve_city_coords(conn, home_city) if home_city else None
    uni_coords = _load_uni_coords(conn, uni_rows) if home_coords else {}
    distances_km: dict[int, float] = {}
    if home_coords:
        hlat, hlon = home_coords
        for u in uni_rows:
            uid = int(u["id"])
            if uid in uni_coords:
                distances_km[uid] = _haversine_km(hlat, hlon, uni_coords[uid][0], uni_coords[uid][1])
        if max_d is not None:
            uni_rows = [
                u for u in uni_rows
                if (int(u["id"]) in distances_km and distances_km[int(u["id"])] <= max_d)
                or (
                    int(u["id"]) not in distances_km
                    and bool(home_norm)
                    and home_norm in _norm_place(u["city"] or "")
                )
            ]
            if not uni_rows:
                return 200, {"engine": "c", "count": 0, "results": []}
    elif max_d is not None:
        if home_norm:
            uni_rows = [u for u in uni_rows if home_norm in _norm_place(u["city"] or "")]
        elif not target_cities:
            uni_rows = []
        if not uni_rows:
            return 200, {"engine": "c", "count": 0, "results": []}

    defs_by_id, defs_by_code, enum_cache = _load_criteria_meta(conn)
    c_prefs, num_prefs = _build_c_prefs(
        conn, payload, user, defs_by_id, defs_by_code, enum_cache
    )
    pref_crit_ids = {c_prefs[i].criterion_id for i in range(num_prefs)}
    c_unis, _keepalive = _build_c_universities(
        conn, uni_rows, defs_by_id, enum_cache, pref_crit_ids
    )

    pub_raw = payload.get("is_public")
    grade = payload.get("student_grade")
    if grade is None and user is not None:
        grade = user.get("grade_avg")
    budget = payload.get("max_budget_eur")
    if budget is None and user is not None:
        budget = user.get("budget_max_eur")

    parsed_grade = -1.0
    if grade is not None:
        g_val = _parse_finite_float(grade)
        if g_val is None:
            return 400, {"error": msg("bad_request", lang)}
        parsed_grade = g_val

    parsed_budget = -1.0
    if budget is not None:
        b_val = _parse_finite_float(budget)
        if b_val is None:
            return 400, {"error": msg("bad_request", lang)}
        parsed_budget = b_val

    prefer_city = str(payload.get("prefer_city") or "").strip().lower()

    c_query = CSearchQuery(
        category_id=c_category_id,
        public_filter=-1 if pub_raw is None else (1 if pub_raw else 0),
        country_code=str(payload.get("country_code") or "").strip().upper()[:3].encode("ascii", "ignore"),
        student_grade=parsed_grade,
        max_budget=parsed_budget,
        max_results=len(uni_rows) if prefer_city else limit,
        num_prefs=num_prefs,
        prefs=c_prefs,
    )
    c_results = (CSearchResult * len(uni_rows))()
    matched = lib.search_universities(c_unis, len(uni_rows), ctypes.byref(c_query), c_results)
    uni_map = {int(u["id"]): u for u in uni_rows}
    formatted = _format_search_results(c_results, matched, uni_map, lang)
    for item in formatted:
        if item["id"] in distances_km:
            item["distance_km"] = distances_km[item["id"]]
    if prefer_city:
        for item in formatted:
            dist = item.get("distance_km")
            if prefer_city in (item["city"] or "").lower() or (dist is not None and dist <= 35.0):
                item["match_score"] = round(min(100.0, item["match_score"] + 25.0), 2)
            elif dist is not None and dist <= 100.0:
                item["match_score"] = round(min(100.0, item["match_score"] + 6.0), 2)
            elif dist is not None and dist > 150.0:
                penalty = min(45.0, (dist - 150.0) / 8.0)
                item["match_score"] = round(max(0.0, item["match_score"] - penalty), 2)
        formatted.sort(key=lambda r: (-r["match_score"], r.get("distance_km", 1e9), r["id"]))
        formatted = formatted[:limit]
    elif distances_km:
        formatted.sort(key=lambda r: (-r["match_score"], r.get("distance_km", 1e9), r["id"]))
    return 200, {"engine": "c", "count": len(formatted), "results": formatted}
