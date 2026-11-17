# Root mean squared error

Root mean squared error is the square root of MSE:

$$
\operatorname{RMSE}=\sqrt{\frac{1}{G}\sum_{g=1}^{G}(y_g^{(obs)}-y_g^{(pred)})^2}.
$$

## Interpretation

RMSE measures absolute error in the units of the evaluated representation. On a fixed evaluation set it is a monotonic transformation of MSE and produces the same ranking.

## Practical considerations

RMSE is easier to interpret in the original units than MSE, but it remains sensitive to expression scale, feature selection, and large errors. Aggregating per-condition RMSE values is not generally equivalent to taking the square root of a globally pooled MSE.

## Related evaluation components

[L2 distance and MSE](#/framework/l2-mse), [normalization](#/framework/normalization), and [aggregation and stratification](#/framework/aggregation-reporting).
