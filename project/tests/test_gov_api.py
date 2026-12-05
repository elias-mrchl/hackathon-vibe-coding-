"""Unit tests for the Parcoursup government API integration."""

import os
import unittest
from unittest.mock import MagicMock, patch

from server import gov_api_service


class GovApiServiceTest(unittest.TestCase):
    def test_fetch_parcoursup_records_headers_and_params(self) -> None:
        mock_response = MagicMock()
        mock_response.json.return_value = {"total_count": 1, "results": [{"g_ea_lib_vx": "Test"}]}
        mock_response.raise_for_status.return_value = None

        with patch.dict(os.environ, {"API_KEY": "secret-test-key"}):
            with patch("server.gov_api_service.requests.get", return_value=mock_response) as mock_get:
                data = gov_api_service.fetch_parcoursup_records(limit=10, offset=0, lang="fr")

        self.assertEqual(data["total_count"], 1)
        mock_get.assert_called_once()
        _, kwargs = mock_get.call_args
        self.assertEqual(
            kwargs["headers"],
            {
                "Content-Type": "application/json",
                "Authorization": "Apikey secret-test-key",
            },
        )
        self.assertEqual(
            kwargs["params"],
            {"lang": "fr", "limit": 10, "offset": 0},
        )


if __name__ == "__main__":
    unittest.main()
