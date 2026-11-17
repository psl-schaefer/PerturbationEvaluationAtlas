# Kendall's tau

Kendall's tau measures agreement among pairwise feature orderings. Without ties,

$$
\tau = \frac{N_{conc}-N_{disc}}{\binom{G}{2}},
$$

where $N_{conc}$ and $N_{disc}$ are the numbers of concordant and discordant feature pairs. Kendall's $\tau_b$ adds tie corrections. A corresponding distance is often defined as $1-\tau_b$.

## Interpretation

The metric captures ordinal agreement rather than magnitude. Compared with Spearman correlation, its definition directly counts pairwise ordering agreement.

## Practical considerations

- Use a tie-aware variant for sparse or discretized expression representations.
- A naive implementation scales quadratically in the number of features.
- As with other rank metrics, the selected feature universe determines which orderings dominate the score.

## Related evaluation components

[Feature selection and weighting](#/framework/feature-selection) and [Spearman correlation](#/framework/spearman-correlation).
