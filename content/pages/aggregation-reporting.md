# Aggregation & stratification

Benchmarks produce scores across many held-out perturbations, biological contexts, datasets, and metrics. Aggregation summarizes those scores for overall model comparison, while stratification preserves performance differences across biologically or experimentally meaningful subsets.

## Perturbations & contexts

- **Unweighted mean:** the default summary across held-out perturbations or contexts, giving every condition equal weight regardless of effect size or measurement noise (though scale-dependent metrics like RMSE can still let large-effect perturbations dominate).
- **Weighted aggregation:** balances unequal biological categories (such as pathways or drug mechanisms of action) or weights test cases by reliability (such as observed cell count). Combining baseline normalization with aggregation places conditions on a more comparable scale first.

## Across metrics

Because no single metric captures every aspect of perturbation prediction, benchmarks often combine multiple protocols into a composite leaderboard score:

- **Rank aggregation:** averages per-metric model ranks to avoid mixing incompatible units, though ranks can exaggerate tiny differences among nearly tied models.
- **Normalized mean:** transforms each metric onto a shared baseline-normalized scale before averaging, optionally weighting distinct evaluation dimensions according to benchmark priorities.

## Stratified reporting

Global averages can mask systematic failures on specific regimes. Stratified reporting breaks scores down by relevant axes—such as combinatorial support (0, 1, or 2 seen constituent singletons), gene class or prior-knowledge level, perturbation effect size, cell type, tissue, or batch—so users can see where models succeed and fail.

## Practical considerations

- State the aggregation order (normalize-then-aggregate vs. aggregate-then-normalize) and distinguish experimental replicates from random seeds or computational resamples.
- Report constituent metric scores alongside any composite summary so trade-offs remain transparent.

## Related evaluation components

[Score transformation and reporting](#/framework/reporting), [baseline normalization](#/framework/baseline-normalization), and the [guiding criteria](#/criteria).
