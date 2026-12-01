# Evaluation-protocol ontology v4.0

Version 3 separated the scientific construction of an atomic evaluation score
from the pipeline used to normalize, aggregate, or combine scores for reporting.
It also makes observed and predicted representation construction explicit and
links implementation review directly to every atomic protocol.

Version 4 replaces the overloaded `perturbation_modality × generalization_target`
pair with an explicit intervention composition and the task-specific data
available from the target biological context. Dose and time geometry,
combination-component support, and split provenance remain optional structured
details rather than multiplying the public task vocabulary.

The YAML records in `data/` are canonical. Generated CSV files in `outputs/`
are public, denormalized views. `build.py` is the strict validator and generator.

## Entity model

```text
ScholarlyRecord
  ├── EvaluationContext
  ├── Evidence
  ├── AtomicProtocol
  │     ├── ObservedRepresentation
  │     ├── PredictedRepresentation
  │     ├── ComparisonFeatures
  │     ├── FeatureWeighting
  │     ├── optional DEConstruction
  │     └── CodeReview
  └── ReportingPipeline ── consumes one or more AtomicProtocols
```

There is no separate `ReportedResult` entity. A paper figure, table, or
leaderboard occurrence is evidence attached to an AtomicProtocol or
ReportingPipeline. There are no identity pipelines: when an atomic score is
reported unchanged, its evidence remains directly on the AtomicProtocol.

## Scholarly record

```yaml
paper:
  work_id: lit_...
  citekey: example2026
  display_name: Example Challenge  # optional concise public name
  record_type: paper        # paper | challenge | model_release
  role: model_paper         # model_paper | model_release | independent_benchmark
coverage: complete_reported_protocols
```

`record_type` says what the row represents. `role` says what contribution it
makes. A `model_release` is a searchable, pre-publication source record and may
have no contexts or protocols; it does not contribute matrix cells until exact
evaluation evidence is curated. A challenge remains an independent benchmark;
challenge is not a third paper role. One challenge should have one canonical
record even when its evidence comes from several specifications, webpages, or
reports. `display_name` is an optional Atlas-curated name for named entities
such as challenges; bibliographic titles and creator names remain unchanged.

A Model Release also carries the reviewed software identity and the trigger for
revisiting its curation:

```yaml
model_release:
  repository_url: https://github.com/example/model
  version: 0.1.0
  source_commit: 0123456789abcdef0123456789abcdef01234567
  license: Apache-2.0
  curation_status: awaiting_evaluation_evidence
  reviewed_at: 2026-11-20
  review_trigger: First public manuscript or official model score artifact.
  availability_note: Public execution limitations or required private inputs.
```

The bibliographic source and release metadata make the model searchable. The
ordinary `evidence` list stays empty until evidence can be linked to an Atomic
Protocol, Evaluation Context, or Reporting Pipeline.

## Evaluation context

```yaml
contexts:
  - id: k562_unseen_gene
    datasets: [replogle2022_k562_essential]
    intervention_compositions:
      - genetic: 1
    target_context_data: perturbation_responses_available
    evaluation_sampling: all_pairs       # optional
    evidence: [context_definition]
    details: ...
```

Each intervention composition is a non-empty mapping from `genetic`, `chemical`,
or `biological` to a positive integer component count. A context normally has
one composition. Several compositions are allowed only for an irreducibly
pooled reported result and require `composition_reporting: pooled`. If the
source reports intervention or support strata separately, create separate
Evaluation Contexts instead of using a pooled composition.

`target_context_data` is exactly one of:

- `no_target_context_data`: neither controls nor perturbation responses from the
  target context are available;
- `controls_only`: target-context controls are available but perturbed responses
  are not;
- `perturbation_responses_available`: at least one non-evaluated perturbed
  response from the target context is available.

The field is not subdivided by example counts or percentages. Classification
follows the task design, not whether a particular model chooses to use all
available observations.

Combinatorial targets may record constituent-singleton support:

```yaml
target_context_combination_component_support:
  available:
    genetic: 0
```

The support mapping must explicitly contain every component kind in the single
target composition. Counts are non-negative and cannot exceed the target
composition. An explicit zero records known 0/2 support; absence of the complete
field means that support is not applicable or has not been curated. The exact
combination response never counts as support.

Measured dose and time holdouts may additionally record:

```yaml
dose_generalization: interpolation
time_generalization: extrapolation
```

Both fields use `interpolation`, `extrapolation`, or `position_unspecified`.
Populate them only when another experimental coordinate of the same relevant
intervention and biological context is available. A completely unseen compound
is not dose generalization, and a generated latent trajectory is not time
generalization.

Two optional, evidence-backed free-text fields preserve scientifically useful
split details without creating public filter categories:

```yaml
split_provenance: Bemis-Murcko scaffold-disjoint compound split.
external_training_provenance: Evaluation compounds were removed from Tahoe pretraining.
```

An evaluation is admitted only when the exact evaluated response is absent from
task-specific training and adaptation data. Random cell or replicate holdouts
from an observed exact condition are outside scope. Removed or evidence-unclear
contexts live in `task_taxonomy_migration_ledger.yaml`, not canonical records.

Active curated protocols are restricted to **transcriptomic readouts**—gene
expression profiles or transcriptome-derived representations (such as gene
expression embeddings, pathway or gene-program scores, differential-expression
summaries, or transcriptome-defined cell-state compositions). Multimodal assays
(such as CITE-seq, ECCITE-seq, CAT-ATAC, or Perturb-multiome) remain in scope
whenever the evaluated outcome is transcriptomic, even if non-transcriptomic
modalities serve as model inputs. Non-transcriptomic readouts (such as mass
cytometry / CyTOF, surface-protein / ADT-only endpoints, chromatin-accessibility
/ ATAC-only endpoints, or imaging-only endpoints) are excluded.

Migration rules are normative:

- create separate Evaluation Contexts only for separately reported strata;
- retain one context when the result is irreducibly pooled;
- never manufacture stratum-specific protocol incidence from a pooled result;
- keep excluded or unresolved contexts in the migration ledger rather than
  adding an eligibility flag to canonical YAML.

`evaluation_sampling` is optional and controlled as `all_pairs`,
`non_de_downsampled`, or `other`. It records which evaluation cases were
sampled, not which genes were evaluated. Dataset identifiers resolve through
the canonical dataset catalog; source-reported aliases remain visible in the
generated long table.

An evaluation context may describe a source subset without inventing another
dataset identity:

```yaml
datasets: [xatlas_pisces_ipsc_200]
dataset_selections:
  xatlas_pisces_ipsc_200:
    subset_scope: selected
    additional_subset_details: 200 held-out validation perturbations
```

`dataset_selections` is keyed by the source-reported identifier in `datasets`,
so one context can describe different selections from several datasets.
`subset_scope` is controlled as `complete`, `selected`, or `unknown`.
`subset_ids` refer to evidence-backed `named_subsets` on the resolved canonical
dataset. `additional_subset_details` preserves a paper-specific selection that
does not warrant a reusable registry entry. A selected dataset requires at
least one subset ID or additional detail. The legacy `dataset_subsets` mapping
is accepted as migration input, but generated tables always expose the three
structured fields. If several reported aliases of one canonical dataset occur
in a context, their explicit scopes must agree; subset IDs and details are then
merged deterministically.

A selected collection may additionally declare `reported_identifier`. This
preserves a paper-local label for the selected constituent without falsely
registering that constituent label as an alias of the enclosing collection.
Generated rows mark this case as `contextual_label`; it is a provenance
relation, not a dataset-identity relation.

## Dataset catalog

Reconciled pilot datasets use dataset schema version 2:

```yaml
schema_version: 2
slug: srivatsan2020_sciplex3
short_name: Srivatsan sci-Plex 3
name: Srivatsan 2020 · sci-Plex 3 compound-dose screen
status: canonical
source_year: 2020
organism_taxonomy_ids: [9606]
perturbation_modalities: [single_compound]
cell_system: A549, K562, and MCF7 cell lines
source_urls: [https://doi.org/10.1126/science.aax6234]
named_subsets:
  - subset_id: a549_cells
    label: A549 cells
    details: Observations from the A549 cell-line arm of sci-Plex 3.
    evidence_urls: [https://doi.org/10.1126/science.aax6234]
identifiers:
  - identifier: sciplex3
    relation: alias_of
    details: Source shorthand for the same experimental screen.
    evidence_urls: [https://doi.org/10.1126/science.aax6234]
```

One canonical dataset represents one experimentally distinct screen. Ordinary
processing differences and paper-specific selections remain on the Evaluation
Context rather than becoming datasets. Reusable biological donor, cell-type,
condition, time-point, or tissue groupings may be registered as Named Subsets,
while the context records which of those subsets were actually evaluated.
Collections may group several screens without replacing their identities.
Collection records set `record_kind: collection`, list known members in
`constituent_dataset_ids`, and declare `constituent_scope: complete | partial`.
`partial` is reserved for externally integrated resources whose complete source
catalog has not yet been registered locally. Ordinary records default to
`record_kind: dataset`.
Named subsets are dataset-local, evidence-backed biological groupings such as
cell lines or types, biological conditions, time points, or tissues. They are
not benchmark splits, held-out perturbation panels, top-K selections, doses,
compound lists, or processing variants; those remain paper-specific
`additional_subset_details`. Named subsets may overlap.
`broader_subset_ids` records containment, not a mutually exclusive partition.

Canonical slugs normally include the year of the first identifiable public
release or originating preprint. Stable branded resource identifiers may
remain yearless to preserve public traceability, but their independently known
`source_year` must still be recorded. A collection spanning sources from
several years may use `source_year: null` and remain yearless. Organisms use
positive NCBI Taxonomy identifiers. Dataset-level perturbation modalities reuse
the controlled context vocabulary. `cell_system` remains curated free text in
version 2.

`alias_of` is the only identity relation in reconciled records. It means the
identifier denotes the same underlying experiment; it does not assert identical
processing. Generic aliases may declare `source_work_ids`, in which case they
resolve only for those scholarly records. Every canonical identity and alias
must cite public source evidence. Unresolved labels remain in
`provisional_datasets.yaml` until adjudicated rather than being guessed.
Generated context rows distinguish `canonical`, `alias_of`, `provisional`, and
the collection-selection provenance relation `contextual_label`; `unregistered`
is reserved for an identifier used outside the source scope of a registered
alias and should not occur in a valid curated context.

## Atomic protocol

An AtomicProtocol is one representation × metric construction. An ordinary
atomic protocol produces one scalar per evaluated perturbation–context case.
A metric calculated jointly from several perturbations must declare a
cross-perturbation group.

```yaml
protocols:
  - id: pearson_delta_top20
    contexts: [k562_unseen_gene]
    observed_representation: {...}
    predicted_representation: {...}
    comparison_features: {...}
    feature_weighting: {...}
    metric_family: centroid
    metric_reported: Pearson delta
    metric_canonical: pearson
    ranking_equivalence_family: pearson
    reference_population: control
    code_review: {...}
    evidence: [metric_definition]
    confidence: explicit
```

### Observed and predicted representations

Both sides use the same structure and are never implicitly assumed equal:

```yaml
observed_representation:
  input_state:
    population: SC
    space: GEX
    expression_scale: counts
  steps:
    - operation: normalize_counts
      method: total_count
      target:
        strategy: fixed
        value: 10000
      evidence: [preprocessing_code]
    - operation: log_transform
      base: e
      pseudocount: 1
      evidence: [preprocessing_code]
    - operation: mean_expression_across_cells
      group_by: [context, perturbation]
    - operation: subtract_reference
      reference_population: control
  output:
    population: PBULK
    space: GEX
  pipeline_completeness: complete
  evidence: [preprocessing_code]
  details: ...
```

Population values are:

- `SC`: cell-level vectors remain represented;
- `PBULK`: one aggregated expression vector per condition;
- `VAR`: one gene-wise dispersion vector per condition;
- `DE`: differential-expression evidence, rankings, calls, or classes;
- `COMP`: cell-state/type composition, whose values normally sum to one within a
  condition. As a temporary schema approximation, U-Pert population-mass outputs
  are also encoded as `COMP`; their record details explicitly state that these
  values are unconstrained abundance rather than true composition.

Spaces are `GEX`, `PCA`, `NLE`, `FM`, `BIO`, `OTHER`, and `NR`.

The input `expression_scale` is `counts`, `linear_normalized_expression`,
`log_expression`, `standardized_expression`, `other`, or `unknown`. It records
only the pipeline's starting state. The output scale is derived from ordered
steps rather than duplicated.

Controlled representation operations are:

- `sum_counts_across_cells`
- `mean_expression_across_cells`
- `normalize_counts`
- `log_transform`
- `z_score_features`
- `subtract_reference`
- `embed`
- `compute_differential_expression`
- `compute_gene_variance`
- `compute_cell_state_composition`
- `other`

The order is scientifically meaningful. For example, summing raw counts and
then normalizing is not interchangeable with normalizing each cell and then
averaging.

Count normalization uses:

```yaml
operation: normalize_counts
method: total_count  # total_count | transcripts_per_million |
                     # deseq2_median_of_ratios | other
target:
  strategy: median_input_total  # fixed | median_input_total |
                                # not_applicable | other
  value: null                   # numeric only for fixed
```

`transcripts_per_million` remains distinct from total-count scaling because it
also adjusts for feature length. `log1p` and `log2p1` are represented by one
parameterized operation:

```yaml
operation: log_transform
base: e          # e | 2 | 10 | other
pseudocount: 1
```

`pipeline_completeness` is `complete`, `partial`, or `unknown`. A mechanically
migrated paper-level normalization statement is `partial` until protocol-level
paper/code review verifies it.

### Comparison features

Feature selection applies to the comparison, not solely to the observed or
predicted representation:

```yaml
comparison_features:
  feature_set: DEG        # All | HVG | HEG | DEG | Curated | Other
  feature_ranking_basis: effect  # significance | effect | expression | other
  k: 20                   # exact integer or source-reported dynamic rule
  details: ranked by absolute observed log-fold change
  target_gene_policy:
    policy: exclude_own_target
    exclusion_stage: before_feature_selection   # before_feature_selection | after_feature_selection | not_applicable | unknown
    backfill: 'yes'                             # 'yes' | 'no' | not_applicable | unknown
    confidence: code_backed
    evidence:
    - target_filter_code
    details: remove the query target from the full ranking before top-20 truncation so 20 non-target genes remain
```

`feature_k_bin` is derived only for the readable wide table and is never source
ontology. `feature_set: All` never receives a top-K bin.

Every comparison-feature block must declare a nested `target_gene_policy`
sub-object. Controlled values for `target_gene_policy.policy` are:

- `ordinary`: the target has no target-specific operation and competes like any
  other feature;
- `exclude_own_target`: remove or give zero effective weight to the current
  perturbation target or targets;
- `exclude_all_panel_targets`: remove the complete perturbation-target panel
  from every comparison;
- `force_include_target`: union the applicable target into an otherwise
  selected panel such as HVGs or DEGs;
- `not_applicable`: the protocol has no gene-target context; and
- `unspecified`: reviewed evidence does not resolve final-panel target handling.

Within `target_gene_policy`, `policy`, `confidence`, `evidence`, and `details`
are required (flat legacy `target_policy_*` keys on `comparison_features` are
rejected). A substantive policy (`ordinary`, an exclusion policy, or
`force_include_target`) requires non-empty `evidence`. `unspecified` also
requires a non-empty `unresolved_reason`; no other policy permits an
`unresolved_reason` key (omit it completely for resolved policies).

Exclusion policies (`exclude_own_target` and `exclude_all_panel_targets`)
additionally require two controlled string fields—strictly forbidden on all
other policies:

- `exclusion_stage`:
  - `before_feature_selection`: target(s) are removed from the candidate pool or
    ranking before selecting the final subset (for example, before top-K DEG or
    HVG truncation);
  - `after_feature_selection`: the feature panel is selected first (for example,
    top-K HVGs/DEGs or thresholded significant DEGs) and target(s) are
    removed or masked afterward;
  - `not_applicable`: there is no subset selection or truncation step (for
    example, `feature_set: All` with no `k`, or removing targets from a full
    assayed gene matrix); and
  - `unknown`: reviewed evidence establishes target exclusion, but does not
    establish whether removal occurs before or after feature selection.
- `backfill`:
  - `'yes'`: panel size `k` is preserved by backfilling or replacing excluded
    target(s) with the next-ranked feature(s);
  - `'no'`: panel size shrinks by the number of excluded targets present in the
    selected panel (for example, 19 instead of 20 DEGs or 1,999 instead of
    2,000 HVGs) without replacement;
  - `not_applicable`: no fixed-size `k` panel exists (for example,
    `feature_set: All`, threshold-only significant DEGs, or expression-threshold
    panels with dynamic count); and
  - `unknown`: reviewed evidence does not resolve whether excluded targets are
    backfilled.

When `feature_set: All` and `k` is unset, `exclusion_stage` and `backfill` must
be `not_applicable` (there is no subset selection or fixed-`k` truncation).
Details state the scope and selection order, including whether removal happens
before or after top-K truncation and whether a replacement fills the panel.
Model-input vocabularies do not establish evaluation-feature policy unless the
source shows that the same feature matrix is scored.

Target policy is part of semantic protocol identity. Otherwise identical
protocols with different policies occupy different matrix families; wide-matrix
identity remains keyed on `target_gene_policy.policy`.

When an inner feature selection is evaluated inside a distinct outer feature
universe, the universe is encoded separately rather than left only in prose:

```yaml
comparison_features:
  feature_set: DEG
  feature_ranking_basis: effect
  k: 20
  feature_universe_set: HVG
  feature_universe_k: 200
  feature_universe_ranking: control_variance
```

The three `feature_universe_*` fields are all-or-none. The universe set uses the
same controlled feature-set vocabulary; its size is a positive integer and may
not be smaller than an integer inner `k`. Controlled universe rankings are
`control_variance`, `expression_variance`, `other`, and `unknown`.

### Feature weighting

```yaml
feature_weighting:
  weighting: continuous       # uniform | continuous
  weight_source: DE_statistic # DE_statistic | effect_magnitude |
                              # variance_ratio | other
  reference_population: control
  data: observed
  transform: absolute → minmax → square
```

Weighted metrics retain their base canonical metric and equivalence family;
weighting is an orthogonal construction.

### Metric family and registries

`metric_family` describes the scientific object compared:

- `centroid`
- `marginal_distribution`
- `joint_distribution`
- `differential_expression`
- `composition`

U-Pert's population-mass comparisons temporarily use `composition`. This is a
documented schema approximation, not a claim that unconstrained abundance is
mathematically compositional.

`metric_reported` preserves author terminology. `metric_canonical` and
`ranking_equivalence_family` are controlled keys defined in
`metric_registry.yaml` and `ranking_equivalence_registry.yaml`.

A canonical metric may permit several exact equivalence families when its name
is deliberately broader than the complete construction. Every AtomicProtocol
still selects exactly one allowed family. The registry also maps that family to
a readable `wide_display_family`. Equivalence means identical model rankings
when all other ranking-relevant protocol fields are fixed.

### Public prose style

Public `details`, `interpretation`, and dataset `notes` must explain the
evaluation directly rather than narrating an internal curation phase. Start
with what is computed, state the comparison unit and direction when relevant,
and describe uncertainty plainly. Avoid internal labels such as “pilot,” raw
controlled identifiers, and phrases such as “operational reference” when a
specific implementation or unavailable revision can be named directly.

### Reference population

`reference_population` is categorical:

- `none`
- `control`
- `training_perturbations`
- `component_perturbations`
- `other`

`reference_details` is optional and should be populated **only** when the
reference construction adds non-obvious methodological information beyond
`reference_population` — for example:

- batch-, plate-, replicate-, donor-, or time-point matching (e.g., batch-matched
  controls, same-plate DMSO pseudobulks);
- subsampling or fixed reference sizes (e.g., 100 randomly sampled training
  cells, 500-control-cell pseudobulks);
- shared observed control vs. separate predicted/observed controls vs. disjoint
  control halves;
- non-standard weighting, pairing, synthetic/predicted controls, or reversed
  delta signs;
- any `component_perturbations` or `other` reference, where the category alone
  does not specify the construction (required for `other` and
  `component_perturbations`).

Leave `reference_details` omitted for ordinary, self-explanatory `control` or
`training_perturbations` references rather than writing boilerplate restatements
such as `"controls"`, `"control cells"`, `"mean control-cell expression"`, or
`"training perturbations"`. “Population” is used broadly enough to include
component responses used as a reference.

### Structured DE construction

DE semantics no longer use `de_calling: threshold/top_k`. They are explicit:

```yaml
de_definition:
  method: wilcoxon_mann_whitney
  reference_population: control
  covariates: []
  multiple_testing: benjamini_hochberg
  evidence_basis: adjusted_p_value
  evaluated_object: binary_calls
  thresholds:
    - quantity: adjusted_p_value
      operator: lt
      value: 0.05
  threshold_combination: all
  ranking_basis: effect_size
  ranking_direction: descending
  top_k: 20
  top_k_rule: fixed
  applies_to: both
  details: ...
```

The current controlled methods are `wilcoxon_mann_whitney` (consolidating the
mathematically equivalent Wilcoxon rank-sum and Mann–Whitney U tests),
`t_test` (Welch's, Student's, or Scanpy default `t-test`),
`t_test_overestim_var` (Scanpy's variance-overestimating `t-test_overestim_var`),
`deseq2`, `edger`, `limma`, `effect_size_only` (deterministic control-relative
mean difference / ATE, log-fold change, cell-level delta, or non-additive
residual with no statistical hypothesis test), `unknown`, and `other` (reserved
for asymmetric, precomputed/upstream, bootstrap/CI, or non-gene-level
constructions such as pathway enrichment scores). Multiple-testing correction
is `benjamini_hochberg`, `bonferroni`, `none` (a statistical test was run
without adjustment), `not_applicable` (no hypothesis test was run), `unknown`,
or `other`. When `method` is `effect_size_only`, `multiple_testing` must be
`not_applicable`, `evidence_basis` must be `effect_size`, and statistical
significance/test-statistic quantities are disallowed in `ranking_basis` and
`thresholds`. Named statistical test methods cannot use `multiple_testing:
not_applicable`. Evidence bases cover effect size, test statistic, p-value,
adjusted p-value, signed score, class label, `mixed`, `unknown`, and `other`.
Use `mixed` only for a deliberate combination of at least two established
evidence types. Use `unknown` when the source does not establish the evidence
basis. Reserve `other` for a known evidence signal that the controlled
vocabulary does not yet model. Evaluated objects are continuous evidence,
ranked genes, binary calls, signed classes, and top-K sets. `applies_to` is
`observed`, `predicted`, or `both`, enabling asymmetric DE evaluation.

### Cross-perturbation evaluation

Groups are:

- `identity_matching`
- `relational_structure`
- `effect_size`
- `hit_retrieval`
- `pooled_response`

Controlled long constructions include observed/predicted query rank,
neighborhood agreement, reference-cluster assignment agreement, independent
partition agreement, similarity-matrix agreement, cross-perturbation effect-size
agreement, and perturbation hit retrieval.

Pooled-response metrics intentionally have no singleton method labels. Their
exact formula is retained by the canonical metric and evidence. Kernfeld and
STATE both receive the readable family “cluster agreement” but remain distinct
long constructions.

### Code review

Every AtomicProtocol has exactly one review outcome:

```yaml
code_review:
  outcome: code_evidence_linked  # or no_verifiable_code
  evidence: [metric_implementation_code]
  details: ...
  discrepancy:                   # optional; allowed only when outcome is code_evidence_linked
    kinds: [aggregation_axis_mismatch]
    ranking_impact: changes_rankings  # changes_rankings | rank_preserving | unknown
    evidence: [paper_metric_definition, metric_implementation_code]
    summary: >
      Paper states per-gene macro-AUROC, but pinned code pools all held-out
      perturbation-gene tuples into one micro/pooled AUROC, which can change
      model rankings.
```

When evaluation code is public, it must be inspected and linked using immutable
GitHub/Hugging Face permalinks. `no_verifiable_code` requires details explaining
whether no repository exists, evaluation code is absent, or the executed
revision cannot be recovered. There is no `pending` state in a frozen release.

### Paper–code discrepancies

The canonical protocol records the evaluation practice the authors intended to
use. Released code supplies exact implementation detail when it agrees with the
paper or resolves otherwise underspecified prose. If the paper/specification
clearly defines an intended metric, preprocessing step, feature set, reference
population, DE procedure, target-gene rule, or aggregation axis, **and**
inspected pinned code demonstrably contradicts that claim or contains a bug, the
intended construction remains canonical and the executed divergence is recorded
structurally under `code_review.discrepancy`:

- `metric_reported` preserves the authors' terminology;
- canonical representation/metric fields encode the intended construction and
  `matrix_column` wide-protocol identity is not altered;
- `code_review.discrepancy` is allowed **only** when
  `code_review.outcome == "code_evidence_linked"` and requires:
  - `kinds`: a non-empty list of unique controlled categories from:
    - `formula_bug`: mathematical formula, sign, denominator, argument order, or
      estimator bug vs. the stated equation/definition;
    - `feature_selection_mismatch`: different gene set, top-K rule, or DE filter
      than stated;
    - `preprocessing_mismatch`: different normalization, log base, scale,
      embedding dimensionality, or step order than stated;
    - `aggregation_axis_mismatch`: different contraction axis (e.g., pooled
      global vs. per-perturbation or per-cell vs. pseudobulk);
    - `target_policy_mismatch`: target gene excluded or included contrary to
      prose;
    - `reference_mismatch`: control/reference population or pairing differs from
      prose;
    - `de_method_mismatch`: different DE test, threshold, or multiple-testing
      rule than stated;
    - `other`: a genuine discrepancy that does not fit any controlled category
      above;
  - `ranking_impact`: one of `changes_rankings` (can alter relative model
    ordering), `rank_preserving` (strictly monotone or algebraically equivalent
    difference that preserves ordering), or `unknown` (cannot establish without
    empirical re-execution);
  - `evidence`: non-empty list of valid evidence IDs on the record, including at
    least one pinned `code` evidence record (and ideally both the contradicting
    paper/specification excerpt and the pinned code excerpt);
  - `summary`: a concise, plain-language statement of (a) what the paper or
    specification states, (b) what the pinned code actually executes, and (c)
    why model rankings can or cannot change.

Do **not** attach `code_review.discrepancy` for ordinary underspecification
resolved by code (e.g., prose saying “normalized expression” where code supplies
`normalize_total(1e4) + log1p`), unused helper functions, or speculation lacking
both a stated claim and pinned code evidence.

If author intent is ambiguous rather than merely implemented incorrectly, do not
guess: retain `partial`, `unknown`, `unresolved`, or
`not_publicly_documented` and exclude the record from analyses requiring that
missing detail.

## Reporting pipeline

A ReportingPipeline consumes AtomicProtocols and applies at least one ordered
operation. It cannot consume another ReportingPipeline.

```yaml
reporting_pipelines:
  - id: overall_rank
    label: Final model rank
    inputs: [pearson, mse, pds]
    status: encoded
    steps:
      - operation: aggregation
        unit: metric
        function: mean_rank
        weight_source: uniform
        evidence: [leaderboard_code]
        confidence: code_backed
      - operation: aggregation
        unit: dataset
        function: mean
        weight_source: uniform
        evidence: [leaderboard_code]
        confidence: code_backed
    evidence: [leaderboard_code]
    confidence: code_backed
```

Statuses are `encoded`, `unresolved`, and `not_publicly_documented`.
Aggregation units include `gene`, `perturbation`, `context`, `dataset`,
`metric`, `fold`, `seed`, `resample`, `replicate`, and `other`.
`replicate` is reserved for independently measured technical or biological
experiments, not model seeds or computational resamples.

Baseline normalization retains controlled reference scope, negative and
positive reference, formula, score orientation, clipping, and invalid-case
handling. Operation order distinguishes normalize-then-aggregate from
aggregate-then-normalize.

## Evidence

Evidence records contain searchable excerpts, interpretations, and immutable
locators where possible. Code evidence requires repository URL, 40-character
commit, file path, and immutable permalink. Document evidence requires a
canonical SHA-256 and line range, or an explicit reason why only an external
source is available.

Generated `evidence.csv` exposes reverse links to `protocol_ids`, `context_ids`,
and `reporting_pipeline_ids`. Presentation layers must preserve these links
rather than merging all paper evidence into one undifferentiated panel.

## Generated outputs

- `protocols.csv`: public AtomicProtocol long table
- `protocol_contexts.csv`: explicit dataset–task expansion
- `reporting_pipelines.csv`: normalization/aggregation recipes
- `evidence.csv`: evidence and reverse claim links
- `paper_protocol_matrix.csv`: readable paper × protocol-family matrix
- `protocol_review_audit.csv`: lossless v2.2-to-v3.0 migration review
- `protocol_semantic_review.csv`: v3 semantic and code-review disposition for
  every AtomicProtocol
- `audit_outputs/paper_code_discrepancies.csv` and
  `PAPER_CODE_DISCREPANCY_AUDIT.md`: structured inventory of verified
  paper–code discrepancies

Run:

```bash
python database/build.py
python database/audit_v3_semantics.py
python database/audit_paper_code_discrepancies.py
```

The one-time v2-to-v3 migration parity audit was completed in the private
curation workbench before this database moved here. The Atlas retains its
validation helpers and adjudicated v3 records, while the runnable public audit
checks the current canonical semantics directly.

The builder rejects unregistered metric/equivalence pairs, invalid categorical
values, dangling evidence, orphan evidence, pipeline chaining, unverified code
outcomes without details, and incomplete reporting-tier rules.
