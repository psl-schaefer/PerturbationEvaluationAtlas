# Cross-perturbation evaluation

Cross-perturbation strategies move beyond scoring each response independently. They relate predictions across a collection of interventions and are especially relevant when models will prioritize experiments or distinguish among candidate perturbations.

- [Retrieval-based evaluation](#/framework/retrieval-based-evaluation) tests whether predicted responses rank the correct or useful interventions highly.
- [Effect-size evaluation](#/framework/effect-size-evaluation) asks whether predicted response magnitudes preserve the relative strength of observed effects.

These strategies typically build on a representation and a lower-level similarity, distance, or effect summary. The entire construction—not only the final ranking statistic—defines the protocol.
