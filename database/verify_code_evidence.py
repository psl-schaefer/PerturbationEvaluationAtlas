#!/usr/bin/env python3
"""Verify pinned code evidence against immutable remote source files."""

from __future__ import annotations

import argparse
import csv
import hashlib
import re
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EVIDENCE_PATH = ROOT.parent / "data" / "evidence.csv"
OUTPUT_PATH = ROOT / "code_evidence_verification.csv"
REPORT_PATH = ROOT / "CODE_EVIDENCE_AUDIT.md"
LINE_ANCHOR = re.compile(r"#L(?P<start>\d+)(?:-L(?P<end>\d+))?$")

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "between", "both", "by",
    "each", "for", "from", "in", "into", "is", "it", "its", "of", "on",
    "or", "our", "per", "than", "that", "the", "then", "this", "to",
    "under", "use", "used", "using", "was", "we", "were", "with",
}


def lexical_tokens(value: str) -> list[str]:
    """Return informative tokens for a conservative excerpt-anchor check."""
    return [
        token
        for token in re.findall(r"[a-z0-9]+", value.lower())
        if token not in STOPWORDS and len(token) > 1
    ]


def token_recall(excerpt: str, source: str) -> float:
    """Return multiset token recall of an excerpt against its anchored source."""
    excerpt_counts = Counter(lexical_tokens(excerpt))
    if not excerpt_counts:
        return 1.0
    source_counts = Counter(lexical_tokens(source))
    matches = sum(
        min(count, source_counts[token]) for token, count in excerpt_counts.items()
    )
    return matches / sum(excerpt_counts.values())


def raw_url(repo_url: str, commit: str, file_path: str) -> str:
    """Return an immutable raw-file URL for supported repository hosts."""
    path = urllib.parse.quote(file_path, safe="/")
    if repo_url.startswith("https://github.com/"):
        slug = repo_url.removeprefix("https://github.com/").removesuffix(".git")
        return f"https://raw.githubusercontent.com/{slug}/{commit}/{path}"
    if repo_url.startswith("https://huggingface.co/"):
        slug = repo_url.removeprefix("https://huggingface.co/").removesuffix("/")
        return f"https://huggingface.co/{slug}/resolve/{commit}/{path}"
    raise ValueError(f"unsupported repository host: {repo_url}")


def verify(row: dict[str, str]) -> dict[str, str]:
    result = {
        "evidence_id": row["evidence_id"],
        "paper": row["paper"],
        "repo_url": row["repo_url"],
        "commit": row["commit"],
        "file_path": row["file_path"],
        "permalink": row["permalink"],
        "raw_url": "",
        "file_sha256": "",
        "line_start": "",
        "line_end": "",
        "anchor_token_recall": "",
        "status": "",
        "details": "",
    }
    if ";" in row["file_path"]:
        result["status"] = "multiple_files"
        result["details"] = "Split the evidence record before remote verification."
        return result
    match = LINE_ANCHOR.search(row["permalink"])
    if match is None:
        result["status"] = "missing_line_anchor"
        result["details"] = "The immutable permalink has no exact line range."
        return result
    line_start = int(match.group("start"))
    line_end = int(match.group("end") or line_start)
    result["line_start"] = str(line_start)
    result["line_end"] = str(line_end)
    try:
        url = raw_url(row["repo_url"], row["commit"], row["file_path"])
        result["raw_url"] = url
        request = urllib.request.Request(
            url, headers={"User-Agent": "PerturbationEvaluationAtlas-evidence-audit"}
        )
        with urllib.request.urlopen(request, timeout=45) as response:
            content = response.read()
    except (ValueError, urllib.error.URLError, TimeoutError) as error:
        result["status"] = "fetch_error"
        result["details"] = str(error)
        return result
    result["file_sha256"] = hashlib.sha256(content).hexdigest()
    lines = content.decode(errors="replace").splitlines()
    if line_start < 1 or line_end < line_start or line_end > len(lines):
        result["status"] = "invalid_line_range"
        result["details"] = f"Source has {len(lines)} lines."
        return result
    source = "\n".join(lines[line_start - 1 : line_end])
    recall = token_recall(row["excerpt"], source)
    result["anchor_token_recall"] = f"{recall:.3f}"
    if recall < 0.75:
        result["status"] = "low_token_recall"
        result["details"] = "Excerpt vocabulary is not sufficiently present in the pinned range."
    else:
        result["status"] = "supported_by_pinned_range"
    return result


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--strict", action="store_true")
    parser.add_argument("--workers", type=int, default=12)
    args = parser.parse_args()

    with EVIDENCE_PATH.open(newline="") as handle:
        rows = [
            row for row in csv.DictReader(handle) if row["source_type"] == "code"
        ]
    with ThreadPoolExecutor(max_workers=args.workers) as executor:
        results = list(executor.map(verify, rows))

    fields = [
        "evidence_id", "paper", "repo_url", "commit", "file_path", "permalink",
        "raw_url", "file_sha256", "line_start", "line_end",
        "anchor_token_recall", "status", "details",
    ]
    with OUTPUT_PATH.open("w", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, lineterminator="\n")
        writer.writeheader()
        writer.writerows(results)

    counts = Counter(result["status"] for result in results)
    failures = [
        result
        for result in results
        if result["status"] != "supported_by_pinned_range"
    ]
    report = [
        "# Code evidence audit",
        "",
        "This network-backed audit resolves every code evidence record to the exact "
        "repository, commit, file, and line range stored in the Atlas. Token recall is "
        "a source-fidelity check, not a substitute for semantic review.",
        "",
        f"- Code evidence records: {len(results)}",
        f"- Supported by pinned range: {counts['supported_by_pinned_range']}",
        f"- Records requiring repair or manual adjudication: {len(failures)}",
        "",
        "## Status counts",
        "",
    ]
    report.extend(f"- `{status}`: {count}" for status, count in sorted(counts.items()))
    report.extend(
        [
            "",
            "## Records requiring attention",
            "",
            "| Evidence | Status | Details |",
            "|---|---|---|",
        ]
    )
    report.extend(
        f"| {item['evidence_id']} | {item['status']} | {item['details']} |"
        for item in failures
    )
    REPORT_PATH.write_text("\n".join(report) + "\n")
    print(
        f"Verified {len(results)} code evidence records: "
        f"{counts['supported_by_pinned_range']} supported, {len(failures)} requiring attention."
    )
    if args.strict and failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
