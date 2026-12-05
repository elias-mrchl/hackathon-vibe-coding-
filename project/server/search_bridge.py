"""ctypes bridge to the compiled C university search and matching engine."""

import ctypes
import json
from pathlib import Path
import sqlite3
from typing import Any, Mapping, Optional

from . import config
from .i18n import pick_localized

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
                "category_name": u[f"cat_{lang}"] if u[f"cat_{lang}"] else u["cat_en"],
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

    limit = int(payload.get("limit", 50))
    prefer_city = str(payload.get("prefer_city") or "").strip().lower()

    c_query = CSearchQuery(
        category_id=int(payload["category_id"]) if payload.get("category_id") is not None else -1,
        public_filter=-1 if pub_raw is None else (1 if pub_raw else 0),
        country_code=str(payload.get("country_code") or "").strip().upper()[:3].encode("ascii", "ignore"),
        student_grade=float(grade) if grade is not None else -1.0,
        max_budget=float(budget) if budget is not None else -1.0,
        max_results=len(uni_rows) if prefer_city else limit,
        num_prefs=num_prefs,
        prefs=c_prefs,
    )
    c_results = (CSearchResult * len(uni_rows))()
    matched = lib.search_universities(c_unis, len(uni_rows), ctypes.byref(c_query), c_results)
    uni_map = {int(u["id"]): u for u in uni_rows}
    formatted = _format_search_results(c_results, matched, uni_map, lang)
    if prefer_city:
        for item in formatted:
            if prefer_city in (item["city"] or "").lower():
                item["match_score"] = round(min(100.0, item["match_score"] + 15.0), 2)
        formatted.sort(key=lambda r: (-r["match_score"], r["id"]))
        formatted = formatted[:limit]
    return 200, {"engine": "c", "count": len(formatted), "results": formatted}
