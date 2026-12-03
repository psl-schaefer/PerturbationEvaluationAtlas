# Population summarization

Population summarization determines how a condition's collection of cells is represented before comparison.

- **Single-cell population:** retain the empirical collection of cells.
- **Pseudobulk or centroid:** reduce a population to one aggregate vector.
- **Group-specific summaries:** compute separate representations for cell types, states, or other groups.
- **Composition:** represent the proportions of predefined groups, constrained to sum to one.
- **Population abundance:** represent an absolute or relative amount whose components need not sum to one.

## Interpretation

Centroids are inexpensive and interpretable but discard heterogeneity and feature dependence. Single-cell populations retain more structure but require distributional metrics and can be harder to estimate. Composition and abundance answer distinct questions and should not be conflated.

## Practical considerations

- Report the aggregation function and grouping variables.
- Keep cell composition separate from state-specific expression evaluation.
- Unequal cell counts can affect empirical distributional scores even when biological prediction quality is unchanged.
- Summarizing raw counts and averaging normalized cells are different operations.

For a control-centered centroid, Loc and Van derived a first-order estimate of the treated-cell count needed to keep root-mean-square angular error within a chosen tolerance when the directional signal is strong. In their [two-arm model](https://github.com/huulocmedvnu/sample_sufficiency_calculator/blob/d5b8002342c3173e5a28984d6e147cb157691d90/src/engine.py#L34-L53), the count depends on effect magnitude, variation perpendicular to the effect, and control-pool size. With too few controls, even an arbitrarily large treated sample cannot meet the tolerance [@locHowManyCells2026].

## Related evaluation components

[Centroid metrics](#/framework/centroid-metrics), [joint distribution metrics](#/framework/joint-distribution-metrics), and [composition metrics](#/framework/composition-metrics) require different population representations.
