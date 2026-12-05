# Pearson correlation

For observed and predicted centroid vectors $\mathbf{y}^{(obs)}$ and $\mathbf{y}^{(pred)}$ over $N_G$ features, Pearson correlation is

$$
r = \frac{\sum_{g=1}^{N_G} (y_g^{(obs)}-\bar y^{(obs)})(y_g^{(pred)}-\bar y^{(pred)})}
{\sqrt{\sum_{g=1}^{N_G} (y_g^{(obs)}-\bar y^{(obs)})^2}\sqrt{\sum_{g=1}^{N_G} (y_g^{(pred)}-\bar y^{(pred)})^2}}.
$$

The same definition applies to reference-centered delta vectors $\Delta^{(obs)}:=\mathbf{y}^{(obs)}-\mathbf{y}^{(ref)}$ and $\Delta^{(pred)}:=\mathbf{y}^{(pred)}-\mathbf{y}^{(ref)}$ by substituting them for $\mathbf{y}^{(obs)}$ and $\mathbf{y}^{(pred)}$.

Pearson distance is commonly defined as $1-r$.

## Interpretation

Pearson correlation measures linear association across evaluated features. It emphasizes agreement in relative patterns and is unchanged by a positive affine rescaling of either vector. It does not measure absolute effect magnitude.

## Practical considerations

- Pearson correlation is undefined when either evaluated vector is constant.
- On absolute expression, strong baseline expression can dominate perturbation-associated changes.
- On control-centered deltas, it measures directional agreement in the perturbation effect but can be unstable when the observed effect is close to zero.
- For weak perturbations, a low score need not indicate a poor prediction. Control-centered deltas are approximately zero-mean, so Pearson correlation between $\Delta^{(obs)}$ and $\Delta^{(pred)}$ behaves like cosine similarity: even a perfect prediction, $\Delta^{(pred)}$ equal to the true effect, has an expected correlation of about $\sqrt{\operatorname{SNR}/(\operatorname{SNR}+1)}$, and an independent replicate about $\operatorname{SNR}/(\operatorname{SNR}+1)$, both approaching zero as the effect's signal-to-noise ratio falls [@yeungJointAnalysisMultiply2026]. The derivation is on the [cosine similarity](#/framework/cosine-similarity) page under *Expected similarity under measurement noise*.
- Reusing the same noisy control estimate in predictions and targets can spuriously inflate correlation; independent-control scoring avoids that shared noise [@nicolSpuriousCorrelationInflates2026].

On the Systema unseen-target splits, Zo-1 reports Pearson correlation after centering each profile on either the control mean or the mean of training perturbation centroids. The second reference asks how well the model recovers the part of the response that varies among perturbations [@brilliRetrievalNotPretraining2026].

## Related evaluation components

[Perturbation-effect isolation](#/framework/effect-isolation), [feature selection and weighting](#/framework/feature-selection), and [population summarization](#/framework/population-summarization).
