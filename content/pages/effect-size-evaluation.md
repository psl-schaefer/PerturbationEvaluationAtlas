# Effect-size evaluation

Effect-size evaluation summarizes the total impact of each perturbation by a single scalar magnitude and asks whether predicted magnitudes agree with observed magnitudes across a panel of perturbations. This complements directional metrics such as [Pearson correlation](#/framework/pearson-correlation) or [cosine similarity](#/framework/cosine-similarity), which are invariant to global rescaling.

## Magnitude summaries

Common scalar summaries of perturbation strength include:

- **Delta norm:** the Euclidean ($\mathrm{L2}$) or $\mathrm{L1}$ norm of a control-centered pseudobulk delta vector, compatible with models that predict only mean responses.
- **DEG count:** the number of statistically significant differentially expressed genes relative to control cells, applicable when models output cell-level distributions suitable for differential-expression testing (sensitive to cell count per perturbation).

Raju quantified [within-perturbation directional coherence](https://github.com/prashantcraju/shesha-crispr/blob/76cd87e74b83c2127d30a116ad4546b9891db338/code/utils/pipeline_core.py#L1150-L1170) by averaging the cosine similarity between nonzero cell displacements from the control centroid and their population’s mean displacement. Across six Perturb-seq datasets, coherence correlated strongly with effect magnitude (Spearman $ρ=0.84$–$0.98$), so associations with coherence can also reflect effect magnitude. The study found residual associations with apoptosis and p53 signaling in the two largest screens after adjusting for magnitude [@rajuDirectionalCoherenceEffect2026].

## Cross-perturbation agreement

Once every perturbation has an observed and predicted scalar magnitude, cross-perturbation agreement can be summarized either as:

- **Correlation across perturbations:** for example, Spearman correlation between predicted and observed DEG counts or delta norms across the perturbation panel.
- **Significant-effect discrimination (AUROC):** labeling perturbations whose observed delta norm exceeds an empirical null as active, and scoring predicted delta norms by AUROC (often paired with a second-stage directional evaluation restricted to active perturbations, since cosine similarity becomes noise-dominated near zero [@yeungJointAnalysisMultiply2026]).

## Practical considerations

- The per-perturbation magnitude definition, reference population, feature set, and cell-count handling are all part of the protocol.
- Strong across-perturbation magnitude agreement does not imply accurate gene-level or cell-level reconstruction—pair effect-size evaluation with directional or distributional metrics.

## Related evaluation components

[Perturbation-effect isolation](#/framework/effect-isolation), [cosine similarity](#/framework/cosine-similarity), and [retrieval-based evaluation](#/framework/retrieval-based-evaluation).
