# Revision ideas

This document records requested changes for later discussion and implementation.
Items here are proposals, not current application behavior.

## Canonical compact paper labels

**Status:** prototype implemented; metadata follow-up needed
**Recorded:** 2026-11-14

The matrix now uses first-author surnames for benchmark papers and model names
for model papers, reducing the sticky label column from 330 to 180 pixels. Full
citations remain available on hover and click.

The current public paper export has no dedicated model-name field. The prototype
therefore recovers names from titles and curated paper identifiers, with a small
explicit override table for citation-style identifiers. A future database update
should publish a canonical `model_name` (or more general `matrix_label`) field so
these labels are data rather than application-level exceptions.

## Matrix annotation-band hover details

**Status:** implemented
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

Implemented behavior:

- every semantic annotation row is hoverable;
- the compact hover card shows a human-facing value, a field-specific
  explanation, and the number of visible columns spanned;
- exact protocol details remain accessible from filled cells.

## Use online-publication dates for chronological sorting

**Status:** implemented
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

For the atlas chronology and year filter, the authoritative Zotero and
LiteratureDB record now uses the first public online date, `2026-10-09`, rather
than the future issue-assignment date. The stable work identifier and existing
citation key are retained so that protocol and evidence links do not change.
The public Atlas registry and generated application data inherit the corrected
date.

Sources:

- <https://pubmed.ncbi.nlm.nih.gov/42860076/>
- <https://www.sciencedirect.com/science/article/pii/S1476927126006079>

## Drastically reduce vertical interface chrome

**Status:** implemented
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

## Replace cryptic internal status badges

**Status:** implemented in the subsequent UI cleanup
**Recorded:** 2026-11-13

The protocol detail panel currently displays raw internal values such as
`explicit` and `Encoded` as unexplained badges:

- `explicit` is the protocol-level curation confidence. It means the relevant
  evaluation choice was stated directly in the paper, supplement, or another
  linked primary source, rather than inferred by the curator. Other current
  values include `code_backed`, `inferred`, and `uncertain`.
- `encoded` is the `post_metric_status`. It means the reported operations after
  the atomic metric—such as normalization or aggregation—have been represented
  in the structured `post_metric_steps` schema. For the pictured Kernfeld
  protocol, the corresponding structured summary is
  `normalize:dataset+metric:other`.

These fields are useful for auditing but their raw values are not
self-explanatory. Do not leave them as naked badges in the public interface.
Either:

- replace them with descriptive labels such as **Evidence status: explicitly
  reported** and **Post-metric processing: structured** plus hover definitions;
- move them into a clearly labelled provenance/audit section; or
- remove `encoded` from the summary badges when the detailed post-metric row
  already communicates the same information.

The UI should distinguish scientific protocol semantics from curation-workflow
metadata.

Implemented interface decision:

- remove the raw `post_metric_status` badge (`Encoded`) from the protocol
  summary;
- retain `post_metric_status` in the exported data;
- render confidence as a descriptive evidence label, for example
  **Evidence: explicitly reported**, rather than the raw token `explicit`.

## Separate atomic protocols from post-metric reporting pipelines

**Status:** atomic-card cleanup implemented; reporting-pipeline interface pending
**Recorded:** 2026-11-13

The current detail panel displays `Post-metric` inside each **Atomic protocol**
card. This follows the version-1 MetricHub schema rule: normalization or
aggregation steps that consume only one atomic metric remain attached to that
protocol, while aggregation across several metrics is represented by a linked
summary. The intent was to preserve the complete score-producing pipeline and
its execution order, because normalizing before aggregation can differ from
aggregating before normalization.

However, this presentation conflicts with the atlas glossary, which defines an
atomic protocol as the specific **representation–metric construction**. A
normalization or aggregation performed after that metric has produced a score
is not part of the construction itself. The current one-to-one attachment also
handles papers poorly when the same atomic protocol is reported through several
different downstream pipelines.

Proposed conceptual separation:

1. **Atomic protocol:** the representation, feature selection, reference,
   weighting, and metric needed to produce one base evaluation score.
2. **Reporting pipeline:** an ordered sequence of score normalization and
   aggregation steps linked to one or more atomic protocols and the contexts in
   which it was reported.
3. **Reported summary or leaderboard score:** the result of a reporting
   pipeline that combines multiple inputs, when applicable.

The boundary should be operational: reductions intrinsic to the metric formula
(for example, averaging squared errors over genes or computing Wasserstein over
cells) remain part of the atomic protocol. Operations applied after the base
score exists—such as baseline normalization or aggregation over perturbations,
datasets, folds, seeds, or metrics—belong to the reporting pipeline.

For the pictured Kernfeld example:

- the atomic protocol is Spearman applied to the specified control-referenced
  DE/LFC representation;
- `normalize:dataset+metric:other` describes the separate reporting pipeline:
  scores are expressed relative to the training-data-mean predictor for each
  dataset and metric, oriented so improvement is positive, and clipped for
  display;
- that processing is shared across the paper's metric panel and should not look
  like an intrinsic property of Spearman.

Recommended interface treatment for the next iteration:

- remove `Post-metric` from the atomic-protocol property list;
- retain the information in the public data;
- show it in a separately labelled, optionally collapsible **Reported score
  processing** section, with readable descriptions instead of compact internal
  strings;
- allow more than one named reporting pipeline to originate from the same
  atomic protocol;
- render each pipeline as an ordered sequence of explicit operations and scopes,
  rather than trying to compress potentially several reductions into one short
  token. For example, a score may first be averaged over perturbations within a
  dataset, normalized against a dataset-specific baseline, averaged over
  datasets, ranked within each metric, and finally combined across metrics;
- when a paper reports alternative paths, preserve them as separate branches
  tied to the relevant figure, table, or leaderboard rather than forcing them
  into one linear summary;
- continue excluding post-metric steps from wide-protocol identity unless a
  later analysis explicitly studies normalization or aggregation choices.

The public interface could present this as an expandable flow such as **base
metric score → aggregate perturbations within dataset → normalize to baseline →
aggregate datasets**, with every step exposing its exact function, weighting,
scope, evidence, and uncertainty. A terse field such as
`normalize:dataset+metric:other` is useful as an internal diagnostic but is not
an adequate scientific description.

The raw `Post-metric` row has now been removed from the atomic-protocol card.
The structured data remain available for the future reporting-pipeline view.

This is also a candidate revision to the canonical domain model rather than
only a cosmetic interface change. Do not implement it until the relationship
between atomic protocols, reporting pipelines, and existing summary records has
been settled.

## Clarify GARM perturbation-ranking descriptions

**Status:** canonical source-text revision pending
**Recorded:** 2026-11-13

The GARM PrtR Pearson and Spearman descriptions currently say "predicted and
observed response effects." Here, "response" is specifically a per-gene
pseudobulk expression change in log1p-transformed TPM space. GARM defines its
sign as mean non-targeting-control expression minus mean perturbed expression.

Replace the vague descriptions in the canonical MetricHub records with:

- **PrtR Pearson:** For each gene, compute Pearson correlation across held-out
  perturbations between predicted and observed control-minus-perturbed
  pseudobulk expression changes, then average the gene-level correlations with
  equal weight.
- **PrtR Spearman:** The analogous calculation using Spearman correlation.

Apply this at the MetricHub source-record layer before the next public export;
do not encode a paper-specific wording override in the atlas UI.

## Treat Kernfeld cell-label accuracy as cross-perturbation cluster agreement

**Status:** agreed classification direction; not implemented
**Recorded:** 2026-11-13

Kernfeld et al.'s reported **cell label accuracy** is broadly a
cross-perturbation relational-structure evaluation. Louvain clusters are learned
from the geometry of many perturbation profiles, a random-forest classifier is
trained to reproduce those cluster assignments, and matched observed and
predicted held-out profiles are scored by whether the classifier assigns them to
the same cluster. The score therefore asks whether predictions preserve a
cross-perturbation state partition, not merely whether two expression vectors
are close coordinate by coordinate.

It is closely related to the existing neighborhood and clustering evaluations,
but its construction should remain distinguishable in the long ontology:

- **Kernfeld:** learn one fixed reference partition/classifier from training
  profiles, then test whether each matched observed and predicted held-out pair
  receives the same reference-cluster assignment;
- **STATE cluster agreement:** derive observed and predicted clusterings
  separately, then compare the resulting partitions using ARI;
- **PRESAGE neighborhood agreement:** compare local nearest-neighbor relations
  without first discretizing the response space into clusters.

Recommended treatment:

- place Kernfeld under the broad `relational_structure` cross-perturbation
  group;
- use a readable broad label such as **cluster agreement** in the wide view;
- retain a controlled long-table distinction such as
  `reference_cluster_assignment_agreement` versus the existing independently
  clustered partition agreement;
- preserve the paper-reported name `Cell label accuracy`, but use a clearer
  canonical description such as **reference-cluster assignment accuracy**;
- explain that the evaluated objects are pseudobulk perturbation profiles and
  the labels are dataset-specific Louvain clusters, not curated single-cell
  types.

This refinement should be reviewed alongside all existing cross-perturbation
families before changing the canonical MetricHub ontology.
