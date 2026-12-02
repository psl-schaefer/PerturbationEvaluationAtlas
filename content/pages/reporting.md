# Score transformation & reporting

Raw protocol scores rarely appear in a paper without further processing. They may be normalized to references, aggregated across perturbations or datasets, stratified by biological variables, converted into ranks, or combined across metrics.

- [Baseline normalization](#/framework/baseline-normalization) interprets scores relative to lower and sometimes positive references.
- [Aggregation and stratification](#/framework/aggregation-reporting) determines which variation remains visible in the final result.

These operations form an ordered reporting pipeline. Two studies can use the same atomic representation–metric construction yet report materially different results because their transformations and aggregation differ.

For uncertainty estimates, report interval coverage on the genes that drive the decision. Gallone et al. found that 90% marginal coverage could coincide with only 27–34% coverage on differentially expressed genes. To evaluate experimental prioritization, they measured whether selecting a fixed number of cells by predicted confidence reduced DE-gene error relative to random selection [@gallone2026].
