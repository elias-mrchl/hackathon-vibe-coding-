"""Offline stage of the EU dataset pipeline: filter, classify, de-duplicate, write.

Input : raw OpenAlex (+ optional Wikidata) downloads cached by build_eu_dataset.py
Output: ``project/data/eu_universities.json.gz``

Everything here is deterministic and network-free so the heuristics can be
re-tuned and the dataset rebuilt in seconds.
"""

from __future__ import annotations

import gzip
import json
import re
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from project.server.countries import COUNTRIES, DATASET_COUNTRY_CODES
from project.server.textnorm import fold

# --------------------------------------------------------------------------- name rules
# All patterns are applied to fold()-ed names: lower-case, accents stripped,
# punctuation collapsed to single spaces.

# A name must look like a teaching higher-education institution (any EU language)
# unless Wikidata says so.
_HEI_NAME = re.compile(
    r"\b("
    r"\w*univer\w*|\w*uniwersytet\w*|\w*egyetem\w*|\w*unibertsitate\w*|yliopisto\w*|ulikool\w*|sveuciliste\w*|veleuciliste\w*|"
    r"\w*hochschul\w*|\w*hogeschool\w*|\w*hogskol\w*|hoyskol\w*|\w*korkeakoulu\w*|"
    r"haute ecole|hautes etudes|ecole|ecoles|escola|escuela|scuola|"
    r"akademi\w*|academy|academie|accademia|akademija|"
    r"college|collegium|polytechn\w*|politecni\w*|politehnic\w*|politechnik\w*|"
    r"conservat\w*|konservatori\w*|"
    r"wyzsz\w* szkol\w*|szkola wyzsza|vysok\w* skol\w*|visok\w* skol\w*|visoka sola|foiskola\w*|"
    r"business school|school of|institut\w* (national|polytechni|catholi|d etudes|of technology|universitaire|superieur)|"
    r"institute of technology|technological (educational )?institute|institut national|instituto (politecnico|superior)|istituto universitario|"
    r"erhvervsakademi\w*|ammattikorkeakoulu\w*|yrkeshogskol\w*|"
    r"grande ecole|sciences po|insa|hec|essec|escp|edhec|emlyon|neoma|kedge|skema|audencia|"
    r"bocconi|insead|eth|epfl|tum|kth|ntnu|dtu|tu|ku|haw|oth|esade|oniris|vetagro sup|espci|junia|isep|eurecom|"
    r"centrale|mines|telecom|chimie parist\w*|arts et metiers|institut agro|karolinska|ieseg|institut d economie scientifique"
    r")\b"
)

# Tier 1 - never a student-facing institution, whatever else the name says.
_ALWAYS_EXCLUDE = re.compile(
    r"\b("
    r"gymnasium|gymnazium|gimnazij\w*|kantonsschule|lycee|lyceum|liceo|realschule|gesamtschule|"
    r"primary school|secondary school|high school|kindergarten|school district|"
    r"laboratoire|laboratory|laboratorio|laboratorium|"
    r"hospital|hopital|klinik|klinikum|clinic|ziekenhuis|"
    r"museum|musee|muzeum|museo|bibliotheque|library|bibliothek|"
    r"militair\w*|militar\w*|militaer\w*|military|police|polizei|garda|gendarm\w*|air force|naval|armed forces|defence|defense|war college|"
    r"bundeswehr|army|marine corps|fire service|"
    r"research (institute|centre|center|unit|group|council|network)|(institut|instituto|institute|centre|centro|istituto) (de|of|for|per|voor|fur)? ?(research|recherche|investigac\w*|ricerca|biomedic\w*)|"
    r"continuing education|formation continue|weiterbildung|executive education|bologna center|"
    r"comue|communaut\w*|consorti\w*|alliance|network|netzwerk|association|verband|verein|federation|"
    r"lung (center|centre)|legal medicine|cnous|cooperation universitaire|research and innovation (center|centre)|"
    r"centrum komputerowe|computer cent(re|er)|supercomputing|universities union|research school|graduate school of (neuroscience|physics|astronomy|linguistics|chemistry|biology|mathematics)"
    r")\b"
)
# Tier 2 - legal-form words that also occur in real universities' legal names
# ("Fundacion Universitaria San Pablo CEU"): excluded unless a university anchor is present.
_SOFT_EXCLUDE = re.compile(r"\b(foundation|fondation|stiftung|fundacja|fundacion|fundacao|stichting)\b")
# Entries that START with these are research units / faculties / support structures.
_UNIT_PREFIX = re.compile(
    r"^(centre|center|centro|centrum|cent|research|forschung\w*|institute for|institut fur|institut de recherche|"
    r"unite|unit|department|departement|faculty|faculte|fakultat|fakulteta|facultad|facolta|school of)\b"
)
# "Institut ..." / "Institute ..." names are mostly research units; only these forms are teaching institutions.
_INSTITUTE_PREFIX = re.compile(r"^(institut|institute|instituto|istituto|inst)\b")
_INSTITUTE_OK = re.compile(
    r"\b(national|polytechni\w*|catholi\w*|catolic\w*|d etudes|of technology|universitaire|superieur\w*|agro|politecnico|"
    r"technolog\w*|engineering|ingenieur\w*|ingenier\w*|des sciences|sciences appliquees|telecom|mines)\b"
)
# A genuine university anchor rescues unit-prefixed names ("Centro Universitario ...").
_UNIV_ANCHOR = re.compile(r"\b(\w*univer\w*|\w*uniwersytet\w*|\w*hochschul\w*|\w*hogeschool\w*|\w*hogskol\w*|\w*unibertsitate\w*|ecole|conservat\w*|akademi\w*|academy)\b")

_PRIVATE_NAME = re.compile(
    r"\b(private|privat\w*|catholic\w*|catholique\w*|katholisch\w*|katolick\w*|katolisk\w*|catolica|cattolica|"
    r"christian\w*|evangelisch\w*|protestant\w*|luther\w*|pontifical|pontificia|"
    r"business school|handelshochschule|escp|essec|edhec|emlyon|neoma|kedge|skema|audencia|"
    r"ie university|esade|bocconi|nyenrode)\b"
)

# --------------------------------------------------------------------------- category rules
_RULES: list[tuple[str, re.Pattern[str]]] = [
    ("engineering_school", re.compile(r"\b(arts et metiers|institut national des sciences appliquees|insa|ecole centrale|centrale|ecole des mines|mines|telecom|espci|chimie parist\w*|imt)\b")),
    ("open_online", re.compile(r"\b(open univer\w*|distance|fernuniv\w*|online|uned|universidade aberta|open universiteit|e learning)\b")),
    ("grande_ecole", re.compile(r"\b(ecole normale superieure|ecole polytechnique|ecole pratique des hautes etudes(?! commerc)|ecole des chartes|college de france|grande ecole)\b")),
    ("law_political", re.compile(r"\b(sciences po|institut d etudes politiques|political|politi\w+ science\w*|diplomat\w*|public administration|school of law|faculty of law|jurid\w*|rechts\w*)\b")),
    ("medical_health", re.compile(r"\b(medic\w*|medizin\w*|health|gesundheit\w*|pharma\w*|farmac\w*|nursing|dental|stomatolog\w*|sanit\w*|sante|gezondheid|karolinska|kinesi\w*|physiotherap\w*|ifsi|infirmier\w*)\b")),
    ("agricultural_vet", re.compile(r"\b(agri\w*|agro\w*|veterin\w*|forest\w*|landwirtschaft\w*|life sciences|natural resources|tierarzt\w*|wageningen|horticult\w*|boku|institut agro)\b")),
    ("sports_staps", re.compile(r"\b(sport\w*|physical education|staps|idrott\w*|gymnastik)\b")),
    ("hospitality_tourism", re.compile(r"\b(hotel\w*|hospitality|tourism|touris\w*|culinary|gastronom\w*|hotelier)\b")),
    ("journalism_media", re.compile(r"\b(journalis\w*|media|communication\w*|audiovis\w*)\b")),
    ("social_work", re.compile(r"\b(social work|sozialarbeit|soziale arbeit|travail social|sociaal werk|efts)\b")),
    ("teacher_education", re.compile(r"\b(pedagog\w*|padagog\w*|teacher\w*|inspe|lehrer\w*|magisteri\w*|education\w* univer\w*|university of education|institute of education)\b")),
    ("art_conservatory", re.compile(r"\b(conservatoire|conservatori\w*|conservatory|konservatori\w*|music\w*|musik\w*|muzyk\w*|muzic\w*|hudeb\w*|zene\w*|"
                                     r"kunst\w*|arts|fine arts|beaux arts|bellas artes|belle arti|design|film\w*|theatre|theater|drama|dance|danse|architect\w*|academy of art\w*)\b")),
    ("business_school", re.compile(r"\b(business|management|commerc\w*|handels\w*|economic\w*|economi\w*|finance|kaufm\w*|gestion|negocios|wirtschaft\w*|"
                                    r"bocconi|hec|essec|edhec|escp|emlyon|neoma|kedge|skema|audencia|iae|insead|esade|ie university)\b")),
    ("engineering_school", re.compile(r"\b(technical|technische\w*|technolog\w*|technik\w*|techni\w*|engineering|ingenieur\w*|ingenier\w*|ingegner\w*|"
                                       r"polytechn\w*|politecni\w*|politehnic\w*|politechnik\w*|ecole centrale|ecole des mines|mines|telecom|supelec|centrale|insa|arts et metiers|"
                                       r"institut national des sciences appliquees|eth|epfl|tum|kth|dtu)\b")),
    ("applied_sciences", re.compile(r"\b(applied sciences|angewandte|fachhochschul\w*|hogeschool\w*|haute ecole|ammattikorkeakoulu\w*|yrkeshogskol\w*|erhvervsakademi\w*|"
                                     r"university colleges?|institut universitaire de technologie|iut|instituto politecnico|veleuciliste\w*|nauk stosowanych|"
                                     r"scuola universitaria professionale|hochschul\w*|hogskol\w*|hoyskol\w*|foiskola\w*|wyzsz\w* szkol\w*|vysok\w* skol\w*|visok\w* skol\w*)\b")),
]

# Wikidata instance-of labels (English) used when the enrichment stage ran.
_WD_HEI = re.compile(
    r"(university|higher education institution|college|grande [eé]cole|business school|conservatoire|conservatory|academy of|polytechnic|"
    r"institute of technology|engineering school|school of engineering|art school|music school|school of architecture|medical school|"
    r"graduate school|faculty|institut national|[eé]cole)"
)
_WD_NOT_HEI = re.compile(
    r"(secondary school|gymnasium|lyc[eé]e|primary school|research institute|research center|research centre|laboratory|"
    r"community of universities|association|learned society|hospital|library|museum|consortium|foundation|non-profit organization|"
    r"military academy|police academy)"
)
_WD_PRIVATE = re.compile(r"(private|non-profit|not-for-profit|catholic|church|religious)")
_WD_PUBLIC = re.compile(r"(public university|state university|national university|public research university|state school|public institution|"
                        r"public university of|grand [eé]tablissement)")

# --------------------------------------------------------------------------- research-field affinity
APP_FIELDS = ("cs_ai", "engineering", "business", "health", "law", "arts", "humanities", "sciences")

_FIELD_MAP: dict[str, dict[str, float]] = {
    "Computer Science": {"cs_ai": 1.0},
    "Decision Sciences": {"sciences": 0.5, "cs_ai": 0.5},
    "Engineering": {"engineering": 1.0},
    "Chemical Engineering": {"engineering": 1.0},
    "Materials Science": {"engineering": 0.7, "sciences": 0.3},
    "Energy": {"engineering": 1.0},
    "Business, Management and Accounting": {"business": 1.0},
    "Economics, Econometrics and Finance": {"business": 1.0},
    "Medicine": {"health": 1.0},
    "Nursing": {"health": 1.0},
    "Dentistry": {"health": 1.0},
    "Health Professions": {"health": 1.0},
    "Veterinary": {"health": 0.5, "sciences": 0.5},
    "Pharmacology, Toxicology and Pharmaceutics": {"health": 1.0},
    "Neuroscience": {"health": 0.7, "sciences": 0.3},
    "Immunology and Microbiology": {"health": 0.6, "sciences": 0.4},
    "Biochemistry, Genetics and Molecular Biology": {"health": 0.4, "sciences": 0.6},
    "Agricultural and Biological Sciences": {"sciences": 1.0},
    "Environmental Science": {"sciences": 1.0},
    "Earth and Planetary Sciences": {"sciences": 1.0},
    "Physics and Astronomy": {"sciences": 1.0},
    "Chemistry": {"sciences": 1.0},
    "Mathematics": {"sciences": 1.0},
    "Psychology": {"humanities": 1.0},
    "Social Sciences": {"humanities": 1.0},
    "Arts and Humanities": {"humanities": 1.0},
}
# Sub-field keywords override the coarse field (checked in order).
_SUBFIELD_KEYWORDS: list[tuple[str, dict[str, float]]] = [
    ("law", {"law": 1.0}),
    ("political science", {"law": 1.0}),
    ("public administration", {"law": 1.0}),
    ("international relations", {"law": 1.0}),
    ("visual arts", {"arts": 1.0}),
    ("music", {"arts": 1.0}),
    ("architecture", {"arts": 1.0}),
    ("museology", {"arts": 1.0}),
    ("design", {"arts": 1.0}),
    ("sports", {"health": 0.5, "sciences": 0.5}),
    ("artificial intelligence", {"cs_ai": 1.0}),
    ("information systems", {"cs_ai": 1.0}),
    ("software", {"cs_ai": 1.0}),
]


def field_affinity(topics: list[list[Any]]) -> dict[str, float]:
    """Normalised share of an institution's research output per UniSup study field."""
    acc: dict[str, float] = defaultdict(float)
    for field, subfield, value in topics:
        weights: Optional[dict[str, float]] = None
        sub = fold(subfield)
        for kw, w in _SUBFIELD_KEYWORDS:
            if re.search(rf"\b{kw}\b", sub):
                weights = w
                break
        if weights is None:
            weights = _FIELD_MAP.get(field)
        if not weights:
            continue
        for app_field, w in weights.items():
            acc[app_field] += float(value) * w
    total = sum(acc.values())
    if total <= 0:
        return {}
    return {k: round(v / total, 3) for k, v in sorted(acc.items(), key=lambda kv: -kv[1]) if v / total >= 0.02}


# --------------------------------------------------------------------------- classification


def _wd_classes(wd: Optional[dict[str, str]]) -> list[str]:
    if not wd:
        return []
    return [c.strip().lower() for c in (wd.get("classes") or "").split("|") if c.strip()]


def is_teaching_institution(name_folded: str, classes: list[str], works: int) -> bool:
    """True for student-facing higher-education institutions."""
    if _ALWAYS_EXCLUDE.search(name_folded):
        return False
    has_anchor = bool(_UNIV_ANCHOR.search(name_folded))
    if _INSTITUTE_PREFIX.search(name_folded) and not _INSTITUTE_OK.search(name_folded):
        return False
    if _UNIT_PREFIX.search(name_folded) and not has_anchor:
        return False
    if _SOFT_EXCLUDE.search(name_folded) and not has_anchor:
        return False
    wd_text = " | ".join(classes)
    if classes and _WD_NOT_HEI.search(wd_text) and not _WD_HEI.search(wd_text):
        return False
    if _HEI_NAME.search(name_folded):
        return True
    return bool(classes and _WD_HEI.search(wd_text))


def classify_category(name_folded: str, classes: list[str], is_public: Optional[bool]) -> str:
    for code, pattern in _RULES:
        if pattern.search(name_folded):
            return code
    wd_text = " | ".join(classes)
    if re.search(r"business school", wd_text):
        return "business_school"
    if re.search(r"(engineering school|school of engineering|institute of technology|technical university)", wd_text):
        return "engineering_school"
    if re.search(r"(university of applied sciences)", wd_text):
        return "applied_sciences"
    if re.search(r"(grande [eé]cole)", wd_text):
        return "grande_ecole"
    if re.search(r"(conservatoire|conservatory|art school|music school|school of architecture)", wd_text):
        return "art_conservatory"
    if is_public is None:
        return "general_university"
    return "private_university" if is_public is False else "public_university"


def infer_sector(name_folded: str, classes: list[str], cc: str) -> Optional[bool]:
    """True = public, False = private, None = unknown (treated as public downstream)."""
    wd_text = " | ".join(classes)
    if classes:
        if _WD_PUBLIC.search(wd_text):
            return True
        if _WD_PRIVATE.search(wd_text):
            return False
    if _PRIVATE_NAME.search(name_folded):
        return False
    # Polish "Wyzsza Szkola ..." without "panstwowa" (state) is almost always non-public.
    if cc == "PL" and re.search(r"\bwyzsz\w* szkol\w*", name_folded) and not re.search(r"\bpanstwow\w*|\bpublic\b|\bstate\b", name_folded):
        return False
    return None


def _english_name(rec: dict[str, Any], wd: Optional[dict[str, str]]) -> str:
    if wd and wd.get("label_en"):
        return wd["label_en"].strip()
    return rec["name"]


def _french_name(rec: dict[str, Any], wd: Optional[dict[str, str]], name_en: str) -> str:
    if wd and wd.get("label_fr"):
        return wd["label_fr"].strip()
    if rec["cc"] in ("FR", "LU", "BE") and rec["name"]:
        return rec["name"]
    return name_en


def _year(iso: str) -> Optional[int]:
    m = re.match(r"^(-?\d{3,4})", iso or "")
    return int(m.group(1)) if m else None


def build_records(
    openalex: list[dict[str, Any]],
    wikidata: dict[str, dict[str, str]],
    field_groups: Optional[dict[str, list[list[Any]]]] = None,
) -> tuple[list[dict[str, Any]], Counter]:
    stats: Counter = Counter()
    kept: list[dict[str, Any]] = []
    for rec in openalex:
        stats["input"] += 1
        if rec.get("status") != "active":
            stats["drop_inactive"] += 1
            continue
        if rec["cc"] not in COUNTRIES or rec.get("lat") is None or rec.get("lon") is None:
            stats["drop_no_geo_or_country"] += 1
            continue
        wd = wikidata.get(rec["wd"]) if rec.get("wd") else None
        if wd and wd.get("dissolved"):
            stats["drop_dissolved"] += 1
            continue
        classes = _wd_classes(wd)
        folded = fold(rec["name"])
        if not is_teaching_institution(folded, classes, rec["works"]):
            stats["drop_not_teaching"] += 1
            continue
        is_public = infer_sector(folded, classes, rec["cc"])
        category = classify_category(folded, classes, is_public)
        if category == "private_university" and is_public is None:
            is_public = False
        name_en = _english_name(rec, wd)
        students = None
        if wd and wd.get("students"):
            try:
                students = int(float(wd["students"]))
            except ValueError:
                students = None
        kept.append(
            {
                "id": rec["oa"],
                "ror": rec["ror"],
                "wikidata": rec["wd"],
                "name": rec["name"],
                "name_en": name_en,
                "name_fr": _french_name(rec, wd, name_en),
                "acronyms": rec["acr"],
                "country": rec["cc"],
                "city": rec["city"],
                "region": rec["region"],
                "lat": round(float(rec["lat"]), 5),
                "lon": round(float(rec["lon"]), 5),
                "website": rec["url"],
                "works": rec["works"],
                "cited_by": rec["cites"],
                "students": students,
                "founded": _year(wd.get("inception", "")) if wd else None,
                "is_public": is_public,
                "sector_known": bool(classes) and (is_public is not None),
                "category": category,
                "fields": field_affinity(groups if (groups := (field_groups or {}).get(rec["oa"])) else rec["topics"]),
            }
        )
        stats[f"cat_{category}"] += 1
    return kept, stats


def dedupe(records: list[dict[str, Any]]) -> tuple[list[dict[str, Any]], int]:
    """Collapse records sharing country + folded name (keep the richest one)."""
    best: dict[tuple[str, str], dict[str, Any]] = {}
    for r in records:
        key = (r["country"], fold(r["name_en"]) or fold(r["name"]))
        cur = best.get(key)
        if cur is None or (r["works"], r["students"] or 0) > (cur["works"], cur["students"] or 0):
            best[key] = r
        # also guard the native spelling
    seen_native: dict[tuple[str, str], dict[str, Any]] = {}
    for r in best.values():
        key = (r["country"], fold(r["name"]))
        cur = seen_native.get(key)
        if cur is None or (r["works"], r["students"] or 0) > (cur["works"], cur["students"] or 0):
            seen_native[key] = r
    out = sorted(seen_native.values(), key=lambda r: (r["country"], -r["works"], r["name"]))
    return out, len(records) - len(out)


def build(raw_dir: Path, out_path: Path) -> dict[str, Any]:
    from project.tools.build_eu_dataset import load_field_groups, load_openalex, load_wikidata

    openalex = load_openalex(raw_dir)
    wikidata = load_wikidata(raw_dir)
    field_groups = load_field_groups(raw_dir)
    if not openalex:
        raise SystemExit("no OpenAlex data found - run the fetch-openalex stage first")
    records, stats = build_records(openalex, wikidata, field_groups)
    records, dupes = dedupe(records)
    stats["dedup_removed"] = dupes
    stats["output"] = len(records)
    stats["wikidata_entities"] = len(wikidata)
    stats["field_mix_from_works"] = sum(1 for r in records if r["id"] in field_groups)

    payload = {
        "version": 1,
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "countries": list(DATASET_COUNTRY_CODES),
        "sources": [
            {"name": "OpenAlex", "url": "https://openalex.org", "license": "CC0 1.0",
             "used_for": "names, city/region, coordinates, website, research output, research-field mix"},
            {"name": "Wikidata", "url": "https://www.wikidata.org", "license": "CC0 1.0",
             "used_for": "instance-of classes, student counts, founding year, French labels (optional enrichment)"},
        ],
        "count": len(records),
        "institutions": records,
    }
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with gzip.open(out_path, "wt", encoding="utf-8", compresslevel=9) as fh:
        json.dump(payload, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"wrote {out_path} ({out_path.stat().st_size / 1024:.0f} KiB, {len(records)} institutions)")
    for key, val in sorted(stats.items()):
        print(f"  {key:28s} {val}")
    per_country = Counter(r["country"] for r in records)
    print("  per country:", ", ".join(f"{cc}={per_country.get(cc, 0)}" for cc in DATASET_COUNTRY_CODES))
    return payload
