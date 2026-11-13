# Revision ideas

This document records requested changes for later discussion and implementation.
Items here are proposals, not current application behavior.

## Matrix annotation-band hover details

**Status:** requested; not implemented  
**Recorded:** 2026-11-13

The colored annotation bands above the paper-by-protocol matrix should themselves
be inspectable. In particular, hovering over segments in the following rows
should show contextual information:

- **Metric** — for example, `Pearson`, `MAE`, or `MSE`;
- **Representation** — for example, `PBULK`, `SC`, or `DE`.

The interaction should make the column semantics easier to understand without
requiring the user to locate and open a filled paper–protocol cell first. The
hover treatment should be visually consistent with the compact previews already
used for papers and filled cells.

Questions to settle when implementing:

- what information belongs in each compact hover card beyond the label and a
  short definition;
- whether hovering should highlight the full span of affected protocol columns;
- whether the same behavior should extend to all annotation rows (metric group,
  reference population, feature set, size, space, and weighting).

## Use online-publication dates for chronological sorting

**Status:** confirmed metadata correction; not implemented  
**Recorded:** 2026-11-13

The record `niBenchmarkingBiologicalKnowledgegraph2027` currently appears in
the atlas as **Ni et al. (2027)** with the date `2027-02-01`. This date was not
created by the atlas: it is imported directly from the corresponding
LiteratureDB/Zotero record.

The two dates describe different publication events:

- Elsevier assigns the article to *Computational Biology and Chemistry*, volume
  126, part 2, dated February 2027;
- PubMed records it as published ahead of print on **2026-10-09** (PMID
  42860076), which is also consistent with the DOI
  `10.1016/j.compbiolchem.2026.109480` and 2026 PII.

For the atlas chronology and year filter, use the first public online date,
`2026-10-09`, rather than the future issue-assignment date. Preserve the 2027
issue date separately if the bibliographic model later distinguishes online and
issue publication dates.

Implementation sequence for later:

1. correct the Zotero/LiteratureDB publication date to `2026-10-09`;
2. decide whether the citation key should remain stable or be migrated from its
   current `...2027` suffix;
3. rerun the explicit MetricHub-to-atlas export and verify chronological order;
4. consider auditing other records where an ahead-of-print date and future issue
   date differ.

Sources:

- <https://pubmed.ncbi.nlm.nih.gov/42860076/>
- <https://www.sciencedirect.com/science/article/pii/S1476927126006079>

## Drastically reduce vertical interface chrome

**Status:** requested; not implemented  
**Recorded:** 2026-11-13

On a typical Mac display, the masthead, two filter rows, matrix introduction, and
eight annotation bands together consume nearly the entire initial viewport. The
first paper rows are consequently below the fold or barely visible. This makes
the application feel like a configuration form rather than a matrix-first audit
tool.

The next layout iteration should substantially reduce the height of everything
above the paper rows:

- make the atlas masthead much shorter, with a smaller title and tighter
  vertical padding;
- compress the dataset/task/tier/role/year controls;
- compress the protocol-filter row;
- remove the large repeated dataset–task heading above the matrix: it is fully
  redundant with the selected Dataset and Task controls at the top;
- retain only useful matrix status information, such as visible paper/protocol
  counts and possibly a very compact interaction hint;
- remove the vertically rotated publication-role labels beside the paper rows
  (for example, the clipped `BENCHMARK PAPERS` marker): they are unreadable and
  add no useful information when the role filter and row ordering already expose
  the grouping;
- tighten annotation-band row heights and labels where readability permits.

The design goal is that several paper rows are visible immediately when the
page opens on a normal laptop viewport, while retaining the current filters and
sticky matrix semantics.

Questions to settle when implementing:

- whether the large explanatory title should become a compact single-line
  masthead or move into an information/about surface;
- whether filters should remain fully visible, use a compact toolbar, or support
  an optional collapsed state;
- which controls must remain sticky during vertical scrolling;
- the minimum readable height for the eight semantic annotation bands.
