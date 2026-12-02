# Ontology v3 semantic review

This audit complements the mechanical migration audit. It reviews every
AtomicProtocol for evidence coverage, observed/predicted representation
coherence, feature, target-gene-policy and DE semantics, metric registry compatibility,
cross-perturbation construction, mandatory code-review disposition, and
ReportingPipeline linkage.

- AtomicProtocols reviewed: **2054**
- Semantic review: **2054 pass**, **0 require review**
- Code-review outcomes: `{'code_evidence_linked': 1436, 'no_verifiable_code': 618}`
- Documented paper–code discrepancies: **504 protocols across 104 distinct works**
- Discrepancy kinds: `{'aggregation_axis_mismatch': 31, 'de_method_mismatch': 60, 'feature_selection_mismatch': 212, 'formula_bug': 157, 'other': 81, 'preprocessing_mismatch': 127, 'reference_mismatch': 26, 'target_policy_mismatch': 30}`
- Discrepancy ranking impact: `{'changes_rankings': 455, 'rank_preserving': 7, 'unknown': 42}`
- Comparison axis distribution: `{'across_cells_and_features_per_condition': 229, 'across_conditions': 146, 'across_conditions_and_features': 172, 'across_conditions_per_feature': 48, 'across_features_per_cell': 19, 'across_features_per_condition': 1378, 'other': 33, 'unresolved': 29}`
- Cross-perturbation classification: `{'ordinary_per_case': 1897, 'perturbation_discrimination': 100, 'effect_size': 23, 'hit_retrieval': 21, 'relational_structure': 11, 'unresolved': 2}`
- Conservative evidence-token exceptions manually adjudicated: **5**

The audit validates the ontology-level scientific construction against the
curated evidence and pinned code records. It does not claim that partial
representation pipelines are complete: those remain explicitly `partial`
until a source establishes every preprocessing step for that protocol.

## Rows requiring review

None.
