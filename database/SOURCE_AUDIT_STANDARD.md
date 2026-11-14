# Independent source-audit standard

This audit is distinct from the v3 migration and semantic-coherence checks. A
row is source-reviewed only after the primary paper, supplement, challenge
specification, and relevant released evaluation code have been inspected.
Generated CSV files are never treated as independent evidence.

## Review unit

The canonical review unit is one YAML record in `data/`. A paper/record is
complete only when every context, AtomicProtocol, ReportingPipeline, and linked
Evidence record has a terminal source-audit disposition.

Every AtomicProtocol is checked for:

1. protocol and metric identity, including ranking equivalence;
2. context and dataset identity;
3. observed and predicted representation construction and operation order;
4. reference, comparison-feature, weighting, and structured-DE semantics;
5. cross-perturbation classification;
6. exact released-code behavior or an explained `no_verifiable_code` outcome;
7. direct support from every linked evidence record; and
8. the complete ordered ReportingPipeline reduction, when one consumes it.

Executed evaluation/scoring code takes precedence for implementation details,
except when it contains a clear bug and the record deliberately represents the
authors' stated intended definition. Such discrepancies must cite both sources
and must not be silently normalized.

## Controlled audit statuses

Dimension-level statuses are:

- `not_reviewed`: no independent primary-source disposition yet;
- `verified`: the encoded claim is directly supported;
- `correction_required`: primary evidence establishes a different encoding;
- `unresolved_source_limitation`: available primary sources do not determine
  the claim;
- `not_applicable`: the dimension genuinely does not apply.

`source_review_status` uses the same values except `not_applicable`. A record
may be `verified` only when all applicable dimensions are `verified`. It is
`correction_required` when at least one source-backed correction remains to be
applied or rechecked. It is `unresolved_source_limitation` when no correction is
justified but public evidence cannot establish at least one material detail.

`correction_required` in the ledger is `yes`, `no`, or `uncertain`. Uncertainty
must describe the competing interpretations and name the missing or conflicting
source. Reviewer notes must cite immutable code permalinks or canonical
LiteratureDB document hashes and line ranges whenever available.

Automated validator success, evidence-token recall, or a pre-existing
`confidence` value is never sufficient for `verified`.
