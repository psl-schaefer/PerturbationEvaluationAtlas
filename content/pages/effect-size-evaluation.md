# Effect-size evaluation

Effect-size evaluation asks whether predictions preserve the relative magnitude of responses across perturbations. The effect for each perturbation may be defined by a norm, distance from a reference, or another scalar summary; predicted and observed effect sizes are then compared across the panel.

## Interpretation

This construction separates “did the model predict a response in the right direction?” from “did it predict how strong the response would be?” It can be useful when experimental prioritization depends on response magnitude.

## Practical considerations

- The per-perturbation effect definition, reference, feature set, and normalization are part of the protocol.
- Near-zero effects make directional comparisons unstable and may warrant separate treatment.
- A high across-perturbation association can coexist with poor per-gene or per-cell reconstruction.

## Related evaluation components

[Perturbation-effect isolation](#/framework/effect-isolation), [cosine similarity](#/framework/cosine-similarity), and [retrieval-based evaluation](#/framework/retrieval-based-evaluation).
