# Perturbation-effect isolation

Perturbation-effect isolation expresses a response relative to a reference population. The reference is often matched control cells, but it can also be another perturbation, a training-set mean, or a context-specific baseline.

Two common constructions are:

- **Reference centering:** subtract a reference centroid or representation to form a delta vector (either during evaluation via `subtract_reference` or upstream when an observed or predicted pipeline starts with `input_state.reference_population` already set while preserving its underlying `expression_scale`).
- **Differential-expression analysis:** contrast perturbed and reference populations to obtain effect estimates, test statistics, rankings, sets, or directions.

## Interpretation

Absolute-expression evaluation asks whether the final state is reconstructed. Reference-centered evaluation asks whether the change associated with the perturbation is reconstructed. These questions are related but not equivalent.

## Practical considerations

When predictions and observed targets reuse the same noisy control estimate, shared control error can inflate their apparent agreement. Independent or split-control scoring removes that shared term and can materially change conclusions [@nicolSpuriousCorrelationInflates2026].

Control identity, matching variables, aggregation, and whether the same estimate is shared across prediction and target should therefore be part of the protocol description.

## Related evaluation components

Control-centered profiles are frequently compared with [Pearson correlation](#/framework/pearson-correlation), [cosine similarity](#/framework/cosine-similarity), or [L2/MSE](#/framework/l2-mse). Differential-expression outputs feed [differential-expression metrics](#/framework/differential-expression-metrics).
