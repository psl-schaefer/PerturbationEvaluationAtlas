import unittest

from tools.sync_public_registry import resolve_sources


class PublicRegistrySyncTests(unittest.TestCase):
    def test_code_only_model_release_uses_committed_public_metadata(self):
        release_id = "release_1"
        existing = {release_id: {"work_id": release_id, "citekey": "example"}}

        resolved = resolve_sources(
            requested={release_id},
            literature_required=set(),
            model_releases={release_id},
            literature_by_id={},
            existing_by_id=existing,
        )

        self.assertEqual(resolved[release_id], existing[release_id])

    def test_missing_scholarly_work_still_fails(self):
        with self.assertRaisesRegex(SystemExit, "missing referenced scholarly works"):
            resolve_sources(
                requested={"paper_1"},
                literature_required={"paper_1"},
                model_releases=set(),
                literature_by_id={},
                existing_by_id={},
            )

    def test_model_release_requires_committed_public_metadata(self):
        with self.assertRaisesRegex(SystemExit, "lack committed public-registry metadata"):
            resolve_sources(
                requested={"release_1"},
                literature_required=set(),
                model_releases={"release_1"},
                literature_by_id={},
                existing_by_id={},
            )


if __name__ == "__main__":
    unittest.main()
