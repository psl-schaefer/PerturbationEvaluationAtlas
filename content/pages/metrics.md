# Metrics

The representation determines what object is compared; the metric determines how discrepancy or agreement in that representation is scored.

The framework groups metrics by evaluated object:

- [Centroid metrics](#/framework/centroid-metrics) compare aggregate vectors.
- [Marginal distribution metrics](#/framework/marginal-distribution-metrics) compare one feature distribution at a time.
- [Joint distribution metrics](#/framework/joint-distribution-metrics) compare multivariate cell populations.
- [Composition metrics](#/framework/composition-metrics) compare constrained proportion vectors.
- [Differential-expression metrics](#/framework/differential-expression-metrics) compare DE scores, rankings, sets, or directions.

These are families of evaluation objects, not claims that every reported metric is mathematically a distance metric. Exact interpretation requires the representation, feature set, reference, score transformation, and reporting pipeline.
