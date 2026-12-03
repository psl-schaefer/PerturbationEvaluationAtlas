# Embedding & enrichment

An embedding maps cell profiles or aggregate responses from gene-expression space into a transformed coordinate system. The map may be fitted to the benchmark dataset, learned by a pretrained model, or defined by [enrichment analysis](#/framework/enrichment-analysis) over biological gene sets.

Examples include PCA, scVI-like latent spaces, foundation-model embeddings, pathway scores, and other learned representations.

## Interpretation

A metric applied after embedding can only detect differences retained by the embedding. Conversely, a useful embedding may concentrate biologically relevant structure and reduce noise or computational cost. The embedding and metric therefore form a joint evaluation choice.

## Practical considerations

- State which data were used to fit the embedding and whether test outcomes contributed.
- Record the model or algorithm, revision, dimensionality, and pooling operation.
- Distances in different embeddings are not directly comparable merely because they use the same downstream metric.
- Joint distribution metrics are commonly evaluated in a lower-dimensional space to improve tractability and estimation.

## Related evaluation components

[Joint distribution metrics](#/framework/joint-distribution-metrics) frequently depend on embedding. [Population summarization](#/framework/population-summarization) may occur before or after embedding.
