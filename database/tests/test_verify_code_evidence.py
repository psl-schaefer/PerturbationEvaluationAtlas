import unittest
from pathlib import Path

from database import verify_code_evidence


class VerifyCodeEvidenceTests(unittest.TestCase):
    def test_paths_point_at_built_evidence_and_database_output(self) -> None:
        root = Path(__file__).resolve().parents[1]
        self.assertEqual(verify_code_evidence.EVIDENCE_PATH, root.parent / "data" / "evidence.csv")
        self.assertEqual(verify_code_evidence.OUTPUT_PATH, root / "code_evidence_verification.csv")

    def test_token_recall_is_self_contained(self) -> None:
        self.assertEqual(verify_code_evidence.token_recall("alpha beta", "beta alpha gamma"), 1.0)
        self.assertEqual(verify_code_evidence.token_recall("alpha beta", "alpha"), 0.5)

    def test_raw_url_requires_an_immutable_supported_host(self) -> None:
        self.assertEqual(
            verify_code_evidence.raw_url(
                "https://github.com/example/repo", "a" * 40, "path with space.py"
            ),
            f"https://raw.githubusercontent.com/example/repo/{'a' * 40}/path%20with%20space.py",
        )
        with self.assertRaises(ValueError):
            verify_code_evidence.raw_url("https://example.org/repo", "a" * 40, "file.py")


if __name__ == "__main__":
    unittest.main()
