"""Client for French Government Open Data APIs (Parcoursup)."""

from __future__ import annotations

import os
from typing import Any

import requests

PARCOURSUP_API_URL = (
    "https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/"
    "catalog/datasets/fr-esr-parcoursup/records/"
)


def fetch_parcoursup_records(
    *,
    limit: int = 10,
    offset: int = 0,
    lang: str = "fr",
    q: str | None = None,
    where: str | None = None,
    api_key: str | None = None,
    timeout: int = 10,
) -> dict[str, Any]:
    """Fetch records from the Parcoursup OpenDataSoft v2.1 API."""
    resolved_key = api_key if api_key is not None else os.environ.get("API_KEY")
    headers: dict[str, str] = {"Content-Type": "application/json"}
    if resolved_key:
        headers["Authorization"] = f"Apikey {resolved_key}"

    params: dict[str, Any] = {
        "lang": lang,
        "limit": max(1, min(int(limit), 100)),
        "offset": max(0, int(offset)),
    }
    clauses: list[str] = []
    if where:
        clauses.append(f"({where})")
    if q:
        safe_q = q.replace('"', '\\"')
        clauses.append(f'search("{safe_q}")')
    if clauses:
        params["where"] = " AND ".join(clauses)

    response = requests.get(
        PARCOURSUP_API_URL,
        headers=headers,
        params=params,
        timeout=timeout,
    )
    response.raise_for_status()
    return response.json()
