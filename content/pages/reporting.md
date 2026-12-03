# Score transformation & reporting

Raw protocol scores rarely appear in a paper without further processing. They may be normalized to references, aggregated across perturbations or datasets, stratified by biological variables, converted into ranks, or combined across metrics.

- [Baseline normalization](#/framework/baseline-normalization) interprets scores relative to negative and sometimes positive references.
- [Aggregation and stratification](#/framework/aggregation-reporting) determines which variation remains visible in the final result.

These operations form an ordered reporting pipeline. Two studies can use the same atomic representation–metric construction yet report materially different results because their transformations and aggregation differ.

For uncertainty estimates, report interval coverage on the genes that drive the decision. In the Norman in-distribution audit, Gallone et al. measured 90% coverage over all cell–gene pairs, but only 27% (Ridge) and 34% (scVI) over cell–DE-gene pairs. In a separate retrospective cell-ranking analysis, they compared DE-gene error among the most confident cells with error among equally many randomly selected cells [@gallone2026].
