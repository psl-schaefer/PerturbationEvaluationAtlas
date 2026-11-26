# Cosine similarity

For observed and predicted centroid vectors,

$$
\operatorname{CosineSim}(\mathbf{y}^{(obs)},\mathbf{y}^{(pred)}) =
\frac{(\mathbf{y}^{(obs)})^\top\mathbf{y}^{(pred)}}
{\|\mathbf{y}^{(obs)}\|_2\,\|\mathbf{y}^{(pred)}\|_2}.
$$

The same definition applies to reference-centered delta vectors $\Delta^{(obs)}:=\mathbf{y}^{(obs)}-\mathbf{y}^{(ref)}$ and $\Delta^{(pred)}:=\mathbf{y}^{(pred)}-\mathbf{y}^{(ref)}$ by substituting them for $\mathbf{y}^{(obs)}$ and $\mathbf{y}^{(pred)}$.

Cosine distance is commonly defined as $1-\operatorname{CosineSim}$.

## Interpretation

Cosine similarity measures angular agreement. It is invariant to positive global rescaling, so it emphasizes response direction rather than magnitude.

## Practical considerations

- Cosine similarity is undefined if either vector has zero Euclidean norm.
- On uncentered positive expression profiles, common baseline expression can produce high similarities.
- It is therefore often applied to control-centered delta vectors, where it describes agreement in perturbation direction.
- For weak perturbations, a low score need not indicate a poor prediction. The observed delta is a noisy estimate of the true effect, so even a perfect prediction has an expected cosine similarity that approaches zero as the effect's signal-to-noise ratio, the size of the true effect relative to the measurement noise, falls; the same reasoning yields a replicate-to-replicate reproducibility benchmark [@yeungJointAnalysisMultiply2026]. See *Expected similarity under measurement noise* below.

## Expected similarity under measurement noise

The observed delta $\Delta^{(obs)}$ is estimated from a finite number of cells, so it is a random vector over the $N_G$ evaluated features. Its expected value is the true perturbation effect,

$$
\mathbb{E}\big[\Delta^{(obs)}\big]=:\boldsymbol{\mu},
$$

the delta that would be obtained from infinitely many cells. The estimation noise is the deviation from this expectation, $\boldsymbol{\varepsilon}:=\Delta^{(obs)}-\boldsymbol{\mu}$, so that

$$
\Delta^{(obs)}=\boldsymbol{\mu}+\boldsymbol{\varepsilon},
\qquad
\mathbb{E}[\boldsymbol{\varepsilon}]=\mathbf{0},\;\;\mathbb{V}[\boldsymbol{\varepsilon}]=\boldsymbol{\Sigma}.
$$

Throughout, the prediction is assumed to be independent of $\boldsymbol{\varepsilon}$.

**How large is the observed delta / how strong is the overall perturbation effect?** On average the observed delta points to the true effect, but noise does not average out of its size. Taking the expectation of its squared norm,

$$
\begin{aligned}
\mathbb{E} \left[ \|\Delta^{(obs)}\|_2^2 \right]
&=\mathbb{E}\big[(\boldsymbol{\mu}+\boldsymbol{\varepsilon})^\top(\boldsymbol{\mu}+\boldsymbol{\varepsilon})\big] \\
&=\|\boldsymbol{\mu}\|_2^2
+2\,\boldsymbol{\mu}^\top\underbrace{\mathbb{E}[\boldsymbol{\varepsilon}]}_{=\,\mathbf{0}}
+\underbrace{\mathbb{E}[\boldsymbol{\varepsilon}^\top\boldsymbol{\varepsilon}]}_{=\,\operatorname{tr}(\boldsymbol{\Sigma})} \\
&=\|\boldsymbol{\mu}\|_2^2+\operatorname{tr}(\boldsymbol{\Sigma}),
\end{aligned}
$$

where $\mathbb{E}[\boldsymbol{\varepsilon}^\top\boldsymbol{\varepsilon}]=\operatorname{tr}(\boldsymbol{\Sigma})$ since

$$
\mathbb{E}[\boldsymbol{\varepsilon}^\top\boldsymbol{\varepsilon}]
= \mathbb{E}\left[\sum_{g=1}^{N_G}\varepsilon_g^2\right]
=\sum_{g=1}^{N_G}\mathbb{E}[\varepsilon_g^2]
=\sum_{g=1}^{N_G}\Sigma_{gg}
=\operatorname{tr}(\boldsymbol{\Sigma}).
$$

The trace is therefore the total noise variance summed over features. Noise thus inflates the expected squared norm of the observed delta by $\operatorname{tr}(\boldsymbol{\Sigma})$. When $N_G$ is large and no single feature dominates the noise, that is $\lambda_{\max}(\boldsymbol{\Sigma})\ll\operatorname{tr}(\boldsymbol{\Sigma})$, $\|\Delta^{(obs)}\|_2^2$ fluctuates little relative to this expectation and concentrates around $\|\boldsymbol{\mu}\|_2^2+\operatorname{tr}(\boldsymbol{\Sigma})$.

**Signal-to-noise ratio.** The squared size of the observed delta thus splits into a *signal* part, $\|\boldsymbol{\mu}\|_2^2$, contributed by the true effect, and a *noise* part, $\operatorname{tr}(\boldsymbol{\Sigma})$, that measurement noise alone would contribute. Their ratio is the perturbation's signal-to-noise ratio,

$$
\operatorname{SNR}=\frac{\|\boldsymbol{\mu}\|_2^2}{\operatorname{tr}(\boldsymbol{\Sigma})}.
$$

At $\operatorname{SNR}=1$, the true effect and the noise contribute equally to the observed delta; at $\operatorname{SNR}\ll 1$, the observed delta is mostly noise. As shown next, the expected cosine similarity depends on the effect only through this ratio.

In both cases below, the cosine similarity is a ratio of an inner product (numerator) and a product of norms (denominator). Because the norms concentrate, the expected ratio is approximated by the expected inner product divided by the concentrated norms.

**Perfect prediction.** Substituting $\Delta^{(pred)}=\boldsymbol{\mu}$ into the definition gives

$$
\operatorname{CosineSim}(\Delta^{(obs)},\boldsymbol{\mu})
=\frac{\boldsymbol{\mu}^\top\Delta^{(obs)}}{\|\boldsymbol{\mu}\|_2\,\|\Delta^{(obs)}\|_2}.
$$

The inner product in the numerator has expectation $\mathbb{E}\big[\boldsymbol{\mu}^\top\Delta^{(obs)}\big]=\boldsymbol{\mu}^\top\mathbb{E}\big[\Delta^{(obs)}\big]=\|\boldsymbol{\mu}\|_2^2$. In the denominator, $\|\boldsymbol{\mu}\|_2$ is fixed and $\|\Delta^{(obs)}\|_2$ concentrates around $\sqrt{\|\boldsymbol{\mu}\|_2^2+\operatorname{tr}(\boldsymbol{\Sigma})}$. Writing $\|\boldsymbol{\mu}\|_2^2=\|\boldsymbol{\mu}\|_2\cdot\|\boldsymbol{\mu}\|_2$ and cancelling one factor against the denominator, then using $\|\boldsymbol{\mu}\|_2=\sqrt{\|\boldsymbol{\mu}\|_2^2}$ to combine both under one square root, and finally dividing numerator and denominator by $\operatorname{tr}(\boldsymbol{\Sigma})$,

$$
\mathbb{E}\!\left[\operatorname{CosineSim}(\Delta^{(obs)},\Delta^{(pred)})\right]
\approx\frac{\|\boldsymbol{\mu}\|_2^2}{\|\boldsymbol{\mu}\|_2\sqrt{\|\boldsymbol{\mu}\|_2^2+\operatorname{tr}(\boldsymbol{\Sigma})}}
=\frac{\|\boldsymbol{\mu}\|_2}{\sqrt{\|\boldsymbol{\mu}\|_2^2+\operatorname{tr}(\boldsymbol{\Sigma})}}
=\sqrt{\frac{\|\boldsymbol{\mu}\|_2^2}{\|\boldsymbol{\mu}\|_2^2+\operatorname{tr}(\boldsymbol{\Sigma})}}
=\sqrt{\frac{\operatorname{SNR}}{\operatorname{SNR}+1}},
$$

with fluctuations around this value of order $1/\sqrt{N_G}$.

**Independent replicate.** For $\Delta^{(pred)}=\boldsymbol{\mu}+\boldsymbol{\varepsilon}'$, with $\boldsymbol{\varepsilon}'\sim\mathcal{N}(\mathbf{0},\boldsymbol{\Sigma})$ independent of $\boldsymbol{\varepsilon}$, the definition reads

$$
\operatorname{CosineSim}(\Delta^{(obs)},\Delta^{(pred)})
=\frac{(\Delta^{(obs)})^\top\Delta^{(pred)}}{\|\Delta^{(obs)}\|_2\,\|\Delta^{(pred)}\|_2}.
$$

The two deltas are independent with the same expectation $\boldsymbol{\mu}$, so the expectation of the inner product in the numerator factorizes:

$$
\mathbb{E}\big[(\Delta^{(obs)})^\top\Delta^{(pred)}\big]
=\mathbb{E}\big[\Delta^{(obs)}\big]^\top\mathbb{E}\big[\Delta^{(pred)}\big]
=\|\boldsymbol{\mu}\|_2^2.
$$

Both norms in the denominator are norms of a noisy delta and concentrate around $\sqrt{\|\boldsymbol{\mu}\|_2^2+\operatorname{tr}(\boldsymbol{\Sigma})}$, so

$$
\mathbb{E}\!\left[\operatorname{CosineSim}(\Delta^{(obs)},\Delta^{(pred)})\right]
\approx\frac{\|\boldsymbol{\mu}\|_2^2}{\|\boldsymbol{\mu}\|_2^2+\operatorname{tr}(\boldsymbol{\Sigma})}
=\frac{\operatorname{SNR}}{\operatorname{SNR}+1},
$$

which is the replicate reproducibility benchmark derived in [@yeungJointAnalysisMultiply2026]. The replicate value is the square of the perfect-prediction value, so a noise-free prediction is expected to score above a replicate.

Both expressions approach zero as $\operatorname{SNR}\to 0$: at $\operatorname{SNR}=0.1$, a perfect prediction is expected to score about $0.30$ and a replicate about $0.09$. Per-perturbation scores are therefore more interpretable when read against this ceiling or stratified by effect strength.

For standardized deltas such as Wald $z$-statistics, $\boldsymbol{\Sigma}\approx\mathbf{I}_{N_G}$, which is the noise model $\boldsymbol{\varepsilon}\sim\mathcal{N}(\mathbf{0},\mathbf{I}_{N_G})$ used by Yeung et al.; then $\operatorname{tr}(\boldsymbol{\Sigma})=N_G$ and $\tfrac{1}{N_G}\|\Delta^{(obs)}\|_2^2\approx\operatorname{SNR}+1$ gives a plug-in estimate of SNR. Because control-centered deltas are approximately zero-mean, the same approximations hold for [Pearson correlation](#/framework/pearson-correlation) on deltas. Reusing the observed control estimate when forming the predicted delta violates the independence assumption; see [perturbation-effect isolation](#/framework/effect-isolation).

## Related evaluation components

[Perturbation-effect isolation](#/framework/effect-isolation), [feature selection and weighting](#/framework/feature-selection), and [effect-size evaluation](#/framework/effect-size-evaluation).
