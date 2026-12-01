# Ontology v3 semantic review

This audit complements the mechanical migration audit. It reviews every
AtomicProtocol for evidence coverage, observed/predicted representation
coherence, feature, target-gene-policy and DE semantics, metric registry compatibility,
cross-perturbation construction, mandatory code-review disposition, and
ReportingPipeline linkage.

- AtomicProtocols reviewed: **1614**
- Semantic review: **1614 pass**, **0 require review**
- Code-review outcomes: `{'code_evidence_linked': 1103, 'no_verifiable_code': 511}`
- Documented paper–code discrepancies: **121 protocols across 49 distinct works**
- Discrepancy kinds: `{'aggregation_axis_mismatch': 19, 'de_method_mismatch': 7, 'feature_selection_mismatch': 34, 'formula_bug': 56, 'preprocessing_mismatch': 45, 'reference_mismatch': 6, 'target_policy_mismatch': 3}`
- Discrepancy ranking impact: `{'changes_rankings': 116, 'rank_preserving': 2, 'unknown': 3}`
- Cross-perturbation classification: `{'pooled_response': 75, 'identity_matching': 96, 'ordinary_per_case': 1392, 'effect_size': 26, 'hit_retrieval': 14, 'relational_structure': 9, 'unresolved': 2}`
- Conservative evidence-token exceptions manually adjudicated: **5**

The audit validates the ontology-level scientific construction against the
curated evidence and pinned code records. It does not claim that partial
representation pipelines are complete: those remain explicitly `partial`
until a source establishes every preprocessing step for that protocol.

## Rows requiring review

None.
