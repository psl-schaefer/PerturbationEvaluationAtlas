# Maximum mean discrepancy

Maximum mean discrepancy compares distributions through their mean embeddings in a reproducing-kernel Hilbert space. A common squared population form is

$$
\operatorname{MMD}^2(P,Q)=
\mathbb{E}_{x,x'\sim P}k(x,x')+
\mathbb{E}_{y,y'\sim Q}k(y,y')-
2\mathbb{E}_{x\sim P,y\sim Q}k(x,y).
$$

## Interpretation

With a characteristic kernel, MMD is zero only when the distributions match. In practice, its sensitivity is determined by the kernel and its hyperparameters.

## Practical considerations

- State the kernel, bandwidth-selection rule, biased or unbiased estimator, and cell-sampling strategy.
- RBF bandwidth changes which discrepancy scales are emphasized.
- Negative finite-sample values can occur for an unbiased estimate of squared MMD.
- Computing MMD in different [embedding](#/framework/embedding) spaces produces different evaluation protocols.

## Related evaluation components

[Joint-distribution metrics](#/framework/joint-distribution-metrics), [embedding](#/framework/embedding), and [population summarization](#/framework/population-summarization).
