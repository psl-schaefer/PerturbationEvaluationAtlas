# Normalization

Normalization chooses the expression scale supplied to later evaluation components. Common pipelines begin with counts, scale cells to a common library size, and apply a variance-stabilizing transformation such as $\log(1+x)$. Other protocols operate directly on counts, model-specific latent values, or already processed benchmark matrices.

## Interpretation

Normalization changes the numerical geometry in which errors are measured. A metric on count-scale values emphasizes highly expressed genes differently from the same metric on log-transformed values. It can therefore change both score magnitude and model ordering.

## Practical considerations

- Record the input scale, normalization target, transformation, logarithm base, and pseudocount when they are known.
- Fit data-dependent preprocessing only on data available under the benchmark split.
- Avoid treating “normalized expression” as a complete protocol description; several materially different pipelines share that label.

## Related evaluation components

[Feature selection](#/framework/feature-selection) and [population summarization](#/framework/population-summarization) can occur before or after normalization. Their order matters, particularly when pseudobulking raw counts versus already normalized cells.
