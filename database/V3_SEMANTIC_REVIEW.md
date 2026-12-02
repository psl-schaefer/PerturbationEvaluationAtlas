# Ontology v3 semantic review

This audit complements the mechanical migration audit. It reviews every
AtomicProtocol for evidence coverage, observed/predicted representation
coherence, feature, target-gene-policy and DE semantics, metric registry compatibility,
cross-perturbation construction, mandatory code-review disposition, and
ReportingPipeline linkage.

- AtomicProtocols reviewed: **2260**
- Semantic review: **2260 pass**, **0 require review**
- Code-review outcomes: `{'no_verifiable_code': 731, 'code_evidence_linked': 1529}`
- Documented paper–code discrepancies: **511 protocols across 108 distinct works**
- Discrepancy kinds: `{'aggregation_axis_mismatch': 34, 'de_method_mismatch': 60, 'feature_selection_mismatch': 212, 'formula_bug': 158, 'other': 86, 'preprocessing_mismatch': 127, 'reference_mismatch': 26, 'target_policy_mismatch': 30}`
- Discrepancy ranking impact: `{'changes_rankings': 458, 'rank_preserving': 8, 'unknown': 45}`
- Comparison axis distribution: `{'across_cells_and_features_per_condition': 255, 'across_conditions': 152, 'across_conditions_and_features': 211, 'across_conditions_per_feature': 49, 'across_features_per_cell': 21, 'across_features_per_condition': 1491, 'other': 36, 'unresolved': 45}`
- Cross-perturbation classification: `{'ordinary_per_case': 2097, 'relational_structure': 12, 'perturbation_discrimination': 105, 'effect_size': 23, 'hit_retrieval': 21, 'unresolved': 2}`
- Conservative evidence-token exceptions manually adjudicated: **5**

The audit validates the ontology-level scientific construction against the
curated evidence and pinned code records. It does not claim that partial
representation pipelines are complete: those remain explicitly `partial`
until a source establishes every preprocessing step for that protocol.

## Rows requiring review

None.
