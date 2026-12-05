"""Modular placeholder for the Adaptive AI Orientation Tutor."""

import json
import sqlite3
from typing import Any, Mapping, Optional

from .i18n import msg


def generate_tutor_stub_advice(
    conn: sqlite3.Connection,
    user: Optional[Mapping[str, Any]],
    payload: Mapping[str, Any],
    lang: str,
) -> tuple[int, dict[str, Any]]:
    """Return structured bilingual stub guidance for future AI integration."""
    prompt_text = str(payload.get("prompt", "")).strip()
    target_career = str(payload.get("target_career", "")).strip()

    response = {
        "status": "stub",
        "message": msg("tutor_stub_msg", lang),
        "lang": lang,
        "recommended_criteria_codes": [
            "tuition_annual_eur",
            "graduate_employment_rate_pct",
            "wanted_salary_start_eur",
            "erasmus_bilateral_partners_count",
        ],
        "career_salary_insight": {
            "target_career": target_career or ("Ingénieur logiciel" if lang == "fr" else "Software Engineer"),
            "sector_placeholder": "Tech & AI",
            "sample_companies": ["Mistral AI", "Doctolib", "OVHcloud"],
            "estimated_start_salary_eur": 44000,
        },
    }
    if user is not None and prompt_text:
        conn.execute(
            """
            INSERT INTO ai_tutor_sessions (user_id, lang, prompt_text, response_json)
            VALUES (?, ?, ?, ?)
            """,
            (user["id"], lang, prompt_text, json.dumps(response)),
        )
        conn.commit()
    return 200, response

