import json
import os
import unittest
from unittest.mock import patch

import server


class JsonResponse:
    def __init__(self, payload):
        self.payload = payload

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        return False

    def read(self):
        return json.dumps(self.payload).encode("utf-8")


class InstagramStatsTests(unittest.TestCase):
    @patch.dict(os.environ, {"INSTAGRAM_ACCESS_TOKEN": "test-token"})
    @patch("server.urlopen")
    def test_fetches_profile_and_averages_visible_recent_likes(self, urlopen):
        urlopen.side_effect = [
            JsonResponse({
                "data": [{
                    "user_id": "123",
                    "username": "onlyyrred",
                    "followers_count": 4200,
                    "media_count": 18,
                }],
            }),
            JsonResponse({
                "data": [
                    {"like_count": 100},
                    {"like_count": 200},
                    {"id": "hidden-likes"},
                ],
            }),
        ]

        stats = server.fetch_instagram_stats()

        self.assertEqual(stats["followers"], 4200)
        self.assertEqual(stats["posts"], 18)
        self.assertEqual(stats["averageLikes"], 150)
        self.assertEqual(urlopen.call_count, 2)

    @patch.dict(os.environ, {"INSTAGRAM_ACCESS_TOKEN": "test-token"})
    @patch("server.urlopen")
    def test_returns_no_average_when_like_counts_are_hidden(self, urlopen):
        urlopen.side_effect = [
            JsonResponse({
                "user_id": "123",
                "username": "onlyyrred",
                "followers_count": 10,
                "media_count": 1,
            }),
            JsonResponse({"data": [{"id": "hidden-likes"}]}),
        ]

        stats = server.fetch_instagram_stats()

        self.assertIsNone(stats["averageLikes"])

    @patch.dict(os.environ, {"INSTAGRAM_ACCESS_TOKEN": "test-token"})
    @patch("server.urlopen")
    def test_rejects_a_token_for_another_account(self, urlopen):
        urlopen.return_value = JsonResponse({
            "username": "someone_else",
            "user_id": "123",
            "followers_count": 10,
            "media_count": 1,
        })

        with self.assertRaises(server.InstagramAPIError):
            server.fetch_instagram_stats()

        urlopen.assert_called_once()

    @patch.dict(os.environ, {"INSTAGRAM_ACCESS_TOKEN": ""})
    def test_requires_an_instagram_access_token(self):
        with self.assertRaises(server.MissingInstagramAccessToken):
            server.fetch_instagram_stats()


if __name__ == "__main__":
    unittest.main()
