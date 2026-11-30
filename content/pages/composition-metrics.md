# Composition metrics

Composition metrics compare vectors of cell-type or cell-state proportions. These vectors lie on a simplex: entries are non-negative and sum to one.

Common examples include [total variation distance](#/framework/total-variation-distance), [Jensen–Shannon divergence](#/framework/jensen-shannon-divergence), and [Aitchison distance](#/framework/aitchison-distance). A composition-aware protocol typically evaluates state proportions separately from state-specific expression profiles.

## Interpretation

Because proportions sum to one, changing one component necessarily changes the others. Treating them as independent unconstrained features can therefore be misleading. Aitchison distance uses log-ratio geometry, whereas total variation and Jensen–Shannon treat compositions as discrete probability distributions.

## Practical considerations

- Record how cell states were defined and how uncertain assignments were handled.
- Zero proportions require explicit handling for log-ratio methods.
- Cell composition is distinct from population abundance, whose components need not sum to one.
- Composition accuracy does not establish state-specific expression accuracy.

## Related evaluation components

[Population summarization](#/framework/population-summarization), [centroid metrics](#/framework/centroid-metrics), and [aggregation and stratification](#/framework/aggregation-reporting).
