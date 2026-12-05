"""Unit tests for the Parcoursup government API integration."""

import io
import json
import os
import unittest
from unittest.mock import patch
from urllib.error import URLError
from urllib.parse import parse_qs, urlparse

from server import gov_api_service


class GovApiServiceTest(unittest.TestCase):
    def test_request_carries_api_key_and_params(self) -> None:
        with patch.dict(os.environ, {"API_KEY": "secret-test-key"}):
            req = gov_api_service.build_parcoursup_request(limit=10, offset=0, lang="fr", q="info")

        self.assertEqual(req.get_header("Authorization"), "Apikey secret-test-key")
        params = parse_qs(urlparse(req.full_url).query)
        self.assertEqual(params, {"lang": ["fr"], "limit": ["10"], "offset": ["0"], "q": ["info"]})

    def test_limit_is_clamped(self) -> None:
        req = gov_api_service.build_parcoursup_request(limit=500, offset=-3, api_key="")
        params = parse_qs(urlparse(req.full_url).query)
        self.assertEqual(params["limit"], ["100"])
        self.assertEqual(params["offset"], ["0"])
        self.assertIsNone(req.get_header("Authorization"))

    def test_fetch_parses_json(self) -> None:
        payload = {"total_count": 1, "results": [{"g_ea_lib_vx": "Test"}]}
        fake = io.BytesIO(json.dumps(payload).encode("utf-8"))
        with patch("server.gov_api_service.urlopen", return_value=fake):
            data = gov_api_service.fetch_parcoursup_records(limit=1)
        self.assertEqual(data["total_count"], 1)

    def test_network_failure_raises_gov_api_error(self) -> None:
        with patch("server.gov_api_service.urlopen", side_effect=URLError("offline")):
            with self.assertRaises(gov_api_service.GovApiError):
                gov_api_service.fetch_parcoursup_records(limit=1)


if __name__ == "__main__":
    unittest.main()
