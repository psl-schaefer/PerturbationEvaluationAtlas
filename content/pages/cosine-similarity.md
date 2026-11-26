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
- For weak perturbations, a low score need not indicate a poor prediction. The observed delta is a noisy estimate of the true effect, so even a perfect prediction has an expected cosine similarity that approaches zero as the effect's signal-to-noise ratio falls; the same reasoning yields a replicate-to-replicate reproducibility benchmark [@yeungJointAnalysisMultiply2026]. See *Expected similarity under measurement noise* below.

## Expected similarity under measurement noise

Write the observed delta as the true perturbation effect plus estimation noise, $\Delta^{(obs)}=\boldsymbol{\mu}+\boldsymbol{\varepsilon}$ with $\boldsymbol{\varepsilon}\sim\mathcal{N}(\mathbf{0},\boldsymbol{\Sigma})$ across the $N_G$ evaluated features. Gaussianity is a convenient rather than essential assumption: the results below only use that the noise has mean zero and covariance $\boldsymbol{\Sigma}$. Define the effect's signal-to-noise ratio as

$$
\operatorname{SNR}=\frac{\|\boldsymbol{\mu}\|_2^2}{\operatorname{tr}(\boldsymbol{\Sigma})}.
$$

Assume the prediction is independent of $\boldsymbol{\varepsilon}$. When $N_G$ is large and no single feature dominates the noise, $\boldsymbol{\mu}^\top\boldsymbol{\varepsilon}$ averages to zero and $\|\boldsymbol{\mu}+\boldsymbol{\varepsilon}\|_2^2$ concentrates around $\|\boldsymbol{\mu}\|_2^2+\operatorname{tr}(\boldsymbol{\Sigma})$.

**Perfect prediction.** For $\Delta^{(pred)}=\boldsymbol{\mu}$,

$$
\mathbb{E}\!\left[\operatorname{CosineSim}(\Delta^{(obs)},\Delta^{(pred)})\right]
\approx\frac{\|\boldsymbol{\mu}\|_2^2}{\|\boldsymbol{\mu}\|_2\sqrt{\|\boldsymbol{\mu}\|_2^2+\operatorname{tr}(\boldsymbol{\Sigma})}}
=\sqrt{\frac{\operatorname{SNR}}{\operatorname{SNR}+1}},
$$

with fluctuations around this value of order $1/\sqrt{N_G}$.

**Independent replicate.** For $\Delta^{(pred)}=\boldsymbol{\mu}+\boldsymbol{\varepsilon}'$, with $\boldsymbol{\varepsilon}'\sim\mathcal{N}(\mathbf{0},\boldsymbol{\Sigma})$ independent of $\boldsymbol{\varepsilon}$,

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
