# Wasserstein distance

Wasserstein distance compares probability distributions through the minimum cost required to transport mass from one distribution to another. For $p\geq1$,

$$
W_p(P,Q)=\left(\inf_{\gamma\in\Pi(P,Q)}
\int \|x-y\|^p\,d\gamma(x,y)\right)^{1/p},
$$

where $\Pi(P,Q)$ is the set of couplings with marginals $P$ and $Q$.

## Interpretation

The metric combines geometry in the evaluated space with differences between entire cell populations. Its meaning depends on the ground cost and representation.

## Practical considerations

- Empirical Wasserstein estimates converge slowly in high dimensions and can exhibit substantial finite-sample bias [@fournierRateConvergenceWasserstein2015; @weedSharpAsymptoticFinitesample2019].
- Controlled single-cell-inspired experiments show counterintuitive behavior under high-dimensional variance changes [@heidariEvaluatingSingleCellPerturbation2026].
- State the order $p$, ground metric, estimator, cell balancing, and evaluated space.
- Lower-dimensional [embeddings](#/framework/embedding), sliced approximations, or entropy regularization improve tractability but define different protocols.

## Related evaluation components

[Embedding](#/framework/embedding), [population summarization](#/framework/population-summarization), and [Sinkhorn divergence](#/framework/sinkhorn-divergence).
