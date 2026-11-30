#!/usr/bin/env python3
"""Verify paper and supplement evidence records against LiteratureDB extracted Markdown.

Reads `data/evidence.csv` and resolves each `paper` / `supplement` record's
`source_work_id` and `document_sha256` against the local LiteratureDB checkout
(default `../LiteratureDB`, overridable via `--literature-root` or
`LITERATURE_DB_ROOT`). Writes:

- `database/paper_evidence_verification.csv`
- `database/PAPER_EVIDENCE_AUDIT.md`

No private filesystem paths are written to the generated audit files.
"""

from __future__ import annotations

import argparse
from collections import Counter
import csv
import os
from pathlib import Path
import sqlite3
from typing import Any

from database.verify_code_evidence import lexical_tokens, token_recall


ROOT = Path(__file__).resolve().parent
EVIDENCE_PATH = ROOT.parent / "data" / "evidence.csv"
OUTPUT_PATH = ROOT / "paper_evidence_verification.csv"
REPORT_PATH = ROOT / "PAPER_EVIDENCE_AUDIT.md"
DEFAULT_LITERATURE_ROOT = ROOT.parent.parent / "LiteratureDB"


def load_markdown_index(lit_root: Path) -> tuple[dict[tuple[str, str], Path], dict[str, list[tuple[str, Path]]], dict[str, list[tuple[str, Path]]]]:
    """Map (work_id, sha256) -> md path, sha256 -> [(work_id, md)], work_id -> [(sha256, md)]."""
    by_pair: dict[tuple[str, str], Path] = {}
    by_sha: dict[str, list[tuple[str, Path]]] = {}
    by_work: dict[str, list[tuple[str, Path]]] = {}

    db_path = lit_root / "index" / "literature.sqlite"
    if db_path.exists():
        con = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)
        try:
            rows = con.execute(
                "SELECT work_id, sha256, markdown_filename FROM documents WHERE markdown_filename IS NOT NULL"
            ).fetchall()
        finally:
            con.close()
        for work_id, sha256, md_name in rows:
            md_path = lit_root / "works" / work_id / "documents" / sha256 / md_name
            if md_path.exists():
                by_pair[(work_id, sha256)] = md_path
                by_sha.setdefault(sha256, []).append((work_id, md_path))
                by_work.setdefault(work_id, []).append((sha256, md_path))
    return by_pair, by_sha, by_work


def find_best_window(excerpt: str, lines: list[str], span: int) -> tuple[int, int, float]:
    """Find the best-matching line window in `lines` for `excerpt`."""
    ex_tokens = Counter(lexical_tokens(excerpt))
    if not ex_tokens or not lines:
        return 1, 1, 1.0
    total_ex = sum(ex_tokens.values())
    window = max(1, min(len(lines), max(span, 3)))
    line_token_counters = [Counter(lexical_tokens(line)) for line in lines]

    best_score = -1.0
    best_range = (1, min(window, len(lines)))
    # Pre-filter candidate starting lines that share at least one token
    ex_keys = set(ex_tokens)
    hits = [i for i, c in enumerate(line_token_counters) if ex_keys & c.keys()]
    if not hits:
        return 1, 1, 0.0

    # Check windows around hit lines
    checked: set[int] = set()
    for h in hits:
        for start in range(max(0, h - window + 1), min(len(lines), h + 1)):
            if start in checked:
                continue
            checked.add(start)
            end = min(len(lines), start + window)
            agg: Counter[str] = Counter()
            for idx in range(start, end):
                for tok, cnt in line_token_counters[idx].items():
                    if tok in ex_keys:
                        agg[tok] += cnt
            matches = sum(min(cnt, agg[tok]) for tok, cnt in ex_tokens.items())
            score = matches / total_ex
            if score > best_score:
                best_score = score
                best_range = (start + 1, end)
                if best_score >= 0.999:
                    return best_range[0], best_range[1], best_score
    return best_range[0], best_range[1], best_score


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--literature-root",
        type=Path,
        default=Path(os.environ.get("LITERATURE_DB_ROOT", str(DEFAULT_LITERATURE_ROOT))),
    )
    parser.add_argument("--strict", action="store_true")
    parser.add_argument("--threshold", type=float, default=0.75)
    args = parser.parse_args()

    lit_root: Path = args.literature_root.resolve()
    if not lit_root.exists():
        raise SystemExit(f"LiteratureDB root not found: {lit_root}")

    by_pair, by_sha, by_work = load_markdown_index(lit_root)
    lines_cache: dict[Path, list[str]] = {}

    def get_lines(md_path: Path) -> list[str]:
        if md_path not in lines_cache:
            lines_cache[md_path] = md_path.read_text(encoding="utf-8", errors="replace").splitlines()
        return lines_cache[md_path]

    with EVIDENCE_PATH.open(newline="", encoding="utf-8") as handle:
        rows = [
            row
            for row in csv.DictReader(handle)
            if row["source_type"] in {"paper", "supplement"}
        ]

    results: list[dict[str, str]] = []
    for row in rows:
        work_id = row["source_work_id"] or row["work_id"]
        sha256 = row["document_sha256"].strip()
        ls_raw = row["line_start"].strip()
        le_raw = row["line_end"].strip()
        ext_reason = row["external_only_reason"].strip()

        res = {
            "evidence_id": row["evidence_id"],
            "paper": row["paper"],
            "source_type": row["source_type"],
            "source_work_id": work_id,
            "document_sha256": sha256,
            "line_start": ls_raw,
            "line_end": le_raw,
            "anchor_token_recall": "",
            "best_window": "",
            "best_window_recall": "",
            "status": "",
            "details": "",
        }

        md_path = by_pair.get((work_id, sha256)) if sha256 else None
        if md_path is None and sha256 and sha256 in by_sha:
            md_path = by_sha[sha256][0][1]

        if ext_reason and not ls_raw:
            if md_path is not None:
                res["status"] = "upgradeable_external_only"
                res["details"] = f"Exact document_sha256 Markdown now exists ({len(get_lines(md_path))} lines)."
            else:
                res["status"] = "external_only_documented"
                res["details"] = ext_reason[:160]
            results.append(res)
            continue

        if not sha256:
            res["status"] = "missing_document_sha256"
            res["details"] = "No document_sha256 and no external_only_reason."
            results.append(res)
            continue

        if md_path is None:
            res["status"] = "markdown_not_found"
            res["details"] = f"No extracted Markdown for {sha256[:12]} in LiteratureDB."
            results.append(res)
            continue

        if not ls_raw:
            res["status"] = "missing_line_anchor"
            res["details"] = "Markdown exists in LiteratureDB but line_start is empty."
            results.append(res)
            continue

        line_start = int(ls_raw)
        line_end = int(le_raw) if le_raw else line_start
        doc_lines = get_lines(md_path)
        if line_start < 1 or line_end < line_start or line_end > len(doc_lines):
            res["status"] = "invalid_line_range"
            res["details"] = f"Document has {len(doc_lines)} lines."
            bs, be, br = find_best_window(row["excerpt"], doc_lines, 5)
            res["best_window"] = f"{bs}-{be}"
            res["best_window_recall"] = f"{br:.3f}"
            results.append(res)
            continue

        source = "\n".join(doc_lines[line_start - 1 : line_end])
        recall = token_recall(row["excerpt"], source)
        res["anchor_token_recall"] = f"{recall:.3f}"
        if recall >= args.threshold:
            res["status"] = "supported_by_pinned_range"
        else:
            bs, be, br = find_best_window(row["excerpt"], doc_lines, max(line_end - line_start + 1, 5))
            res["best_window"] = f"{bs}-{be}"
            res["best_window_recall"] = f"{br:.3f}"
            res["status"] = "low_token_recall"
            res["details"] = (
                f"Anchored recall {recall:.3f} < {args.threshold:.2f}; "
                f"best document window L{bs}-L{be} has recall {br:.3f}."
            )
        results.append(res)

    fields = [
        "evidence_id", "paper", "source_type", "source_work_id", "document_sha256",
        "line_start", "line_end", "anchor_token_recall", "best_window",
        "best_window_recall", "status", "details",
    ]
    with OUTPUT_PATH.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, lineterminator="\n")
        writer.writeheader()
        writer.writerows(results)

    counts = Counter(r["status"] for r in results)
    ok_statuses = {"supported_by_pinned_range", "external_only_documented"}
    failures = [r for r in results if r["status"] not in ok_statuses]

    report = [
        "# Paper and supplement evidence audit",
        "",
        "This local audit resolves every `paper` and `supplement` evidence record's "
        "`document_sha256` and line range against extracted Markdown in LiteratureDB. "
        "Token recall is a source-fidelity check, not a substitute for semantic review.",
        "",
        f"- Paper/supplement evidence records: {len(results)}",
        f"- Supported by pinned line range: {counts['supported_by_pinned_range']}",
        f"- Documented external-only (no extracted Markdown): {counts['external_only_documented']}",
        f"- Records requiring repair or upgrade: {len(failures)}",
        "",
        "## Status counts",
        "",
    ]
    report.extend(f"- `{status}`: {count}" for status, count in sorted(counts.items()))
    report.extend([
        "",
        "## Records requiring attention",
        "",
        "| Evidence | Status | Anchor | Recall | Best window | Details |",
        "| --- | --- | --- | ---: | --- | --- |",
    ])
    for item in failures:
        anchor = f"L{item['line_start']}-L{item['line_end']}" if item["line_start"] else "—"
        bw = f"L{item['best_window']} ({item['best_window_recall']})" if item["best_window"] else "—"
        report.append(
            f"| `{item['evidence_id']}` | `{item['status']}` | {anchor} | "
            f"{item['anchor_token_recall'] or '—'} | {bw} | {item['details'].replace('|', '/')} |"
        )
    REPORT_PATH.write_text("\n".join(report) + "\n", encoding="utf-8")

    print(
        f"Verified {len(results)} paper/supplement records: "
        f"{counts['supported_by_pinned_range']} supported, "
        f"{counts['external_only_documented']} external-only, "
        f"{len(failures)} requiring attention."
    )
    print("Status breakdown:", dict(sorted(counts.items())))
    if args.strict and failures:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
