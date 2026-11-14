"""Small public registry used to validate immutable evidence identities.

The private LiteratureDB remains the bibliographic source of truth.  This
module deliberately consumes only its sanitized public projection: citation
metadata, publication identifiers, and immutable document hashes/URLs.
"""

from __future__ import annotations

from dataclasses import dataclass
import json
from pathlib import Path
from typing import Any


@dataclass(frozen=True)
class PublicWork:
    work_id: str
    citekey: str
    item_type: str
    title: str
    creators: tuple[dict[str, str], ...]
    date: str | None
    doi: str | None
    url: str | None
    publication_title: str | None
    conference_name: str | None
    publisher: str | None
    documents: tuple[dict[str, Any], ...]


@dataclass(frozen=True)
class PublicCatalog:
    works_by_id: dict[str, PublicWork]

    def work(self, work_id: str) -> PublicWork:
        try:
            return self.works_by_id[work_id]
        except KeyError as error:
            raise KeyError(f"unknown public work ID {work_id!r}") from error


def load_public_catalog(path: Path) -> PublicCatalog:
    payload = json.loads(path.read_text(encoding="utf-8"))
    if payload.get("schema_version") != 1:
        raise ValueError(
            f"unsupported public work registry schema {payload.get('schema_version')!r}"
        )
    works = [
        PublicWork(
            work_id=str(item["work_id"]),
            citekey=str(item["citekey"]),
            item_type=str(item.get("item_type") or ""),
            title=str(item.get("title") or item["citekey"]),
            creators=tuple(item.get("creators") or []),
            date=item.get("date"),
            doi=item.get("doi"),
            url=item.get("url"),
            publication_title=item.get("publication_title"),
            conference_name=item.get("conference_name"),
            publisher=item.get("publisher"),
            documents=tuple(item.get("documents") or []),
        )
        for item in payload.get("works", [])
    ]
    by_id = {work.work_id: work for work in works}
    if len(by_id) != len(works):
        raise ValueError("public work registry contains duplicate work IDs")
    return PublicCatalog(works_by_id=by_id)
