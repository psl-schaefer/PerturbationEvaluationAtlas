"""Public-data path sanitization tests."""

import unittest

from tools.build_public_data import sanitize_public, scan_private


class PublicDataTests(unittest.TestCase):
    def test_sanitize_public_redacts_posix_and_windows_user_paths(self) -> None:
        value = {
            "excerpt": 'H5AD="/home/example/private/data.h5ad"',
            "other": r"C:\Users\example\private\data.h5ad",
            "url": "https://example.org/home/index.html",
        }

        sanitized = sanitize_public(value)

        self.assertEqual(sanitized["excerpt"], 'H5AD="<redacted-local-path>"')
        self.assertEqual(sanitized["other"], "<redacted-local-path>")
        self.assertEqual(sanitized["url"], value["url"])
        self.assertEqual(scan_private(sanitized), [])


if __name__ == "__main__":
    unittest.main()
