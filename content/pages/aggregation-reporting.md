# Aggregation & stratification

Aggregation turns collections of condition-level scores into reported summaries. Common choices include means, medians, weighted averages, ranks, and hierarchical summaries across perturbations, cell types, datasets, seeds, and metrics.

Stratification preserves results for scientifically relevant groups instead of collapsing them into one number.

## Interpretation

Aggregation determines which observations dominate the final result. A pooled score can weight large conditions more heavily, whereas a mean of condition-level scores gives each condition equal weight. Averaging ranks and ranking averaged scores are also different operations.

## Practical considerations

- State the aggregation order and unit of replication.
- Report uncertainty over the level at which conclusions are intended to generalize.
- Avoid treating individual cells as independent benchmark replicates.
- Stratify when performance differs across perturbation strength, context, modality, or other variables relevant to the claim.
- A single composite rank can hide trade-offs among metrics.

## Related evaluation components

[Score transformation and reporting](#/framework/reporting), [baseline normalization](#/framework/baseline-normalization), and [protocol assessment](#/framework/protocol-assessment).
