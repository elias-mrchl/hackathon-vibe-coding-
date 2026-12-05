"""Client for French Government Open Data APIs (Parcoursup).

Uses only the standard library so the server runs without third-party packages.
"""

from __future__ import annotations

import json
import os
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

PARCOURSUP_API_URL = (
    "https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/"
    "catalog/datasets/fr-esr-parcoursup/records/"
)


class GovApiError(Exception):
    """Raised when the open data API is unreachable or answers with an error."""


def build_parcoursup_request(
    *,
    limit: int = 10,
    offset: int = 0,
    lang: str = "fr",
    q: str | None = None,
    where: str | None = None,
    api_key: str | None = None,
) -> Request:
    """Build the HTTP request for the Parcoursup OpenDataSoft v2.1 records endpoint."""
    resolved_key = api_key if api_key is not None else os.environ.get("API_KEY")
    headers: dict[str, str] = {"Accept": "application/json"}
    if resolved_key:
        headers["Authorization"] = f"Apikey {resolved_key}"

    params: dict[str, Any] = {
        "lang": lang,
        "limit": max(1, min(int(limit), 100)),
        "offset": max(0, int(offset)),
    }
    if q:
        params["q"] = q
    if where:
        params["where"] = where
    return Request(f"{PARCOURSUP_API_URL}?{urlencode(params)}", headers=headers)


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
    """Fetch records from the Parcoursup open data API, raising GovApiError on failure."""
    request = build_parcoursup_request(
        limit=limit, offset=offset, lang=lang, q=q, where=where, api_key=api_key
    )
    try:
        with urlopen(request, timeout=timeout) as response:
            return json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        raise GovApiError(f"Parcoursup API answered HTTP {exc.code}") from exc
    except (URLError, TimeoutError, OSError) as exc:
        raise GovApiError("Parcoursup API is unreachable") from exc
    except json.JSONDecodeError as exc:
        raise GovApiError("Parcoursup API returned invalid JSON") from exc
