# Ontology v3 semantic review

This audit complements the mechanical migration audit. It reviews every
AtomicProtocol for evidence coverage, observed/predicted representation
coherence, feature, target-gene-policy and DE semantics, metric registry compatibility,
cross-perturbation construction, mandatory code-review disposition, and
ReportingPipeline linkage.

- AtomicProtocols reviewed: **1384**
- Semantic review: **1384 pass**, **0 require review**
- Code-review outcomes: `{'no_verifiable_code': 657, 'code_evidence_linked': 727}`
- Cross-perturbation classification: `{'pooled_response': 33, 'identity_matching': 87, 'ordinary_per_case': 1217, 'effect_size': 24, 'hit_retrieval': 14, 'relational_structure': 9}`
- Conservative evidence-token exceptions manually adjudicated: **5**

The audit validates the ontology-level scientific construction against the
curated evidence and pinned code records. It does not claim that partial
representation pipelines are complete: those remain explicitly `partial`
until a source establishes every preprocessing step for that protocol.

## Rows requiring review

None.
