# Mahalanobis distance

Given a positive-definite covariance estimate $\Sigma$,

$$
d_M(\mathbf{y}^{(obs)},\mathbf{y}^{(pred)}) =
\sqrt{(\mathbf{y}^{(obs)}-\mathbf{y}^{(pred)})^\top
\Sigma^{-1}(\mathbf{y}^{(obs)}-\mathbf{y}^{(pred)})}.
$$

## Interpretation

Mahalanobis distance rescales directions according to an estimated covariance structure. Errors along high-variance or strongly correlated directions contribute differently from errors under ordinary Euclidean distance.

## Practical considerations

- The covariance source, estimation set, regularization, and inversion method are part of the metric definition.
- In high-dimensional settings the empirical covariance can be singular or unstable.
- Fitting covariance information on test outcomes can leak evaluation information.

## Related evaluation components

[Embedding](#/framework/embedding), [feature selection](#/framework/feature-selection), and [L2 distance](#/framework/l2-mse).
