# Centroid metrics

Centroid metrics compare observed and predicted responses after each population has been summarized by one vector, usually a mean-expression pseudobulk or a reference-centered delta vector.

They are computationally inexpensive and often easy to interpret, but discard within-population heterogeneity and gene–gene dependence.

## Individual metrics

- [Pearson correlation](#/framework/pearson-correlation)
- [Cosine similarity](#/framework/cosine-similarity)
- [Spearman correlation](#/framework/spearman-correlation)
- [Kendall's tau](#/framework/kendall-tau)
- [L1 distance and MAE](#/framework/l1-mae)
- [L2 distance and MSE](#/framework/l2-mse)
- [RMSE](#/framework/rmse)
- [Mahalanobis distance](#/framework/mahalanobis-distance)
- [Coefficient of determination (R²)](#/framework/r2)

## Practical considerations

The vector being compared matters as much as the metric. Pearson correlation on absolute pseudobulks can be dominated by baseline expression, whereas correlation on control-centered deltas focuses on perturbation-associated changes. Feature selection and weighting can similarly determine whether weakly changing genes dilute the score.

Correlation and cosine emphasize directional agreement and are invariant to positive global rescaling. L1- and L2-based metrics preserve magnitude information. No one centroid metric captures all aspects of prediction quality.
