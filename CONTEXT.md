# Perturbation Evaluation Atlas

The Atlas is the public, evidence-backed description of how the literature
evaluates perturbation-response models.

## Language

**Atomic Protocol**:
The most specific curated representation–metric construction reported by a source.

**Evaluation Context**:
One canonical dataset paired with one prediction task. Matrix incidence is always conditioned on exactly one context.

**Canonical Dataset**:
One experimentally distinct screen with a stable Atlas identifier, regardless of ordinary downstream processing differences.
_Avoid_: Processed dataset

**Dataset Alias**:
A source-reported identifier that denotes the same underlying experiment as one Canonical Dataset. An alias may be restricted to the scholarly source in which it is unambiguous.
_Avoid_: Processed version, distinct screen

**Evaluation Subset**:
A paper-specific selection from a Canonical Dataset used in one Evaluation Context. It may describe a benchmark split, held-out perturbation panel, dose, top-K selection, or other one-off restriction and need not become a reusable registry entity.
_Avoid_: Dataset

**Named Subset**:
An evidence-backed, reusable biological grouping defined within one Canonical Dataset, such as a cell line or type, biological condition, time point, or tissue. Named Subsets may overlap; an optional broader-subset relation records containment without implying a partition. Benchmark splits, perturbation panels, doses, compounds, top-K selections, and processing variants are Evaluation Subsets, not Named Subsets.

**Subset Scope**:
Whether an Evaluation Context uses the `complete` Canonical Dataset, a `selected` subset, or an `unknown` extent. Dataset selections are attached separately to each source-reported dataset in a context.

**Dataset Collection**:
A named grouping of several Canonical Datasets that preserves each constituent screen's identity.
_Avoid_: Composite dataset

**Reporting Pipeline**:
The ordered processing that turns one or more Atomic Protocol scores into a reported result, such as normalization and aggregation.

**Evidence Record**:
A public excerpt or immutable code reference supporting a specific curated entity, kept separate from the curator interpretation.

**Wide Display Family**:
A reader-facing bin of scientifically similar Atomic Protocols used as one matrix column. It is not a claim of guaranteed ranking equivalence.
_Avoid_: Equivalence class

**Ranking-Equivalence Family**:
A mathematical family whose members are expected to preserve model ordering under the stated construction. It is more exact than a Wide Display Family.

**Publication Role**:
The mutually exclusive public role `benchmark_paper`, `model_paper`, or `competition`.

**Private Source Library**:
LiteratureDB papers, extracted Markdown, PDFs, and local artifact paths used during curation but never published by the Atlas.

**Public Work Registry**:
The sanitized bibliographic metadata and immutable document identities needed to validate public Evidence Records.
