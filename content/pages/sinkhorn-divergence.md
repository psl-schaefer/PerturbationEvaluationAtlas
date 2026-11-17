# Sinkhorn divergence

Entropy-regularized optimal transport makes the transport problem smoother and faster to solve. The debiased Sinkhorn divergence subtracts self-similarity terms:

$$
S_\varepsilon(P,Q)=OT_\varepsilon(P,Q)
-\tfrac12 OT_\varepsilon(P,P)-\tfrac12 OT_\varepsilon(Q,Q).
$$

## Interpretation

The regularization strength $\varepsilon$ controls a continuum between transport-like and smoother kernel-like behavior. Debiasing ensures that comparing a distribution with itself yields zero under the usual construction.

## Practical considerations

- “Sinkhorn distance” is ambiguous without the regularization, debiasing convention, ground cost, order, and solver.
- Numerical stabilization, stopping tolerance, and batch approximation can affect results.
- The evaluated [embedding](#/framework/embedding) and cell balancing remain part of the protocol.

## Relevant software

[scPertEval](https://github.com/Virtual-Cell-Research-Community/scPertEval) provides reference Sinkhorn-W2 protocols using optional PyTorch and GeomLoss dependencies. Other libraries may implement different regularization or debiasing conventions, so implementation names alone do not establish equivalence.

## Related evaluation components

[Wasserstein distance](#/framework/wasserstein-distance), [embedding](#/framework/embedding), and [joint-distribution metrics](#/framework/joint-distribution-metrics).
