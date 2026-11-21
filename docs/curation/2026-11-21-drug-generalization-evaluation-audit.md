# Drug-generalization evaluation audit

Date: 2026-11-21

Status: exploratory curation audit. Evidence-backed observations and methodological inferences are separated below. No production taxonomy decision is recorded here.

## Question

Should the Evaluation Atlas distinguish generalization across compound identity, dose, time, biological context, and compound combinations? If so, do these settings require different evaluation metrics, or mainly different split and reporting metadata?

## Executive conclusion

The settings should be distinguished, but not because each requires a different atomic response metric.

The primary papers usually reuse the same expression- or distribution-fidelity metrics across compound-identity, context, dose, time, and combination holdouts. The distinction matters most for:

1. what scientific claim the evaluation supports;
2. whether the split prevents leakage;
3. whether the held-out values are unordered identities or points on an ordered dose/time axis; and
4. how condition-level scores should be stratified and aggregated.

The smallest public representation is therefore a secondary, potentially multi-valued **Drug evaluation focus**:

- New compound
- New context
- New dose
- New time point
- Compound combination

This should not replace the settled intervention and target-context-data filters. It can appear as a badge or an optional secondary filter when compound or signaling interventions are selected. Detailed geometry such as interpolation versus extrapolation remains provenance unless the Atlas later needs to compare those regimes directly.

## What the primary papers do

| Paper or benchmark | Evaluated setting | Atomic metrics | Reporting behavior | Evidence |
| --- | --- | --- | --- | --- |
| CPA/chemCPA | Held-out high dose, entirely held-out compound, compound combination, and gene combination | Mean- and variance-profile R2; gene-wise Wasserstein for high-dose evaluation; R2 for combinations | Scores remain condition-specific or summarized within the relevant task | [Primary paper](https://doi.org/10.15252/msb.202211517); [curated evidence](../../database/records/cpa.yaml#L8-L180) |
| Conditional Monge Map | Held-out dose and entirely held-out compound on the same sci-Plex data | The same squared-correlation mean score, MMD, and regularized Wasserstein panel in both settings | Unweighted batch means per evaluated condition | [Primary paper](https://arxiv.org/abs/2504.08328v1); [curated evidence](../../database/records/condMongeMap.yaml#L8-L104) |
| scDCA | Unseen compound, unseen compound-context pair, zero-shot context, and few-shot context | The same top-20-DEG R2 metric for all four tasks | Mean and standard error over five runs | [Primary paper](http://arxiv.org/abs/2412.13478); [curated evidence](../../database/records/scDCA.yaml#L8-L79) |
| State | Underrepresented target contexts for compounds, cytokines, and genetic interventions | One common Cell-Eval panel, including perturbation discrimination, Pearson-delta, AMI, MAE, and MSE | Scores are reported within benchmark strata; 30% of target-context perturbations and all controls remain available | [Primary paper](https://doi.org/10.1016/j.cell.2026.07.052); [curated evidence](../../database/records/state.yaml#L8-L80) |
| PRiMeFlow/PerturBench | Compound covariate transfer plus genetic covariate transfer and combination prediction | The same metric families: log-fold-change cosine, RMSE, MMD, DEG recall, and rank counterparts | Task-specific benchmark results are retained rather than collapsed into one generalization score | [Primary paper](https://arxiv.org/abs/2604.13986); [curated evidence](../../database/records/primeflow.yaml#L8-L78) |
| PertDiffBench | Held-out compound identity, cross-cell-type prediction, and held-out intermediate time points | The same PCC-delta, PCC, MAE, MMD, energy distance, and top-effect panels | Comparable units are averaged within a task; distinct compounds, cell types, and time tasks are not pooled together | [Primary paper](https://doi.org/10.64898/2026.06.13.732013); [curated evidence](../../database/records/songPertDiffBenchBenchmarkingDiffusion2026.yaml#L8-L91) |
| AnnFlux | Held-out time point, single gene, single compound, and genetic or compound combinations | One common expression/distribution metric panel across all settings | Every held-out condition is scored in the same expression space | [Primary paper](https://doi.org/10.64898/2026.09.01.748703); [curated evidence](../../database/records/annFlux.yaml#L8-L86) |
| D-SPIN | Missing points in a two-compound dose grid | Cell-composition cosine, program-mean Euclidean error, cross-correlation error, and optimal transport | Errors are averaged across dose-combination conditions; the paper does not define a curve-level dose metric | [Primary paper](https://doi.org/10.1016/j.cell.2026.04.028); [curated evidence](../../database/records/dspin.yaml#L8-L52) |
| PerturbPFN | Highest dose held out while lower doses of the same compound remain available | Mean distance, Pearson correlation, and multivariate transport distance | Metrics are first summarized across twelve cell-line-by-compound protocols and then combined after model-set-dependent normalization | [Primary paper](http://arxiv.org/abs/2607.23447); [curated evidence](../../database/records/perturbPFN.yaml#L8-L70) |
| scCBGM | Intermediate TCDD doses plus held-out cell-type/cytokine combinations | The same relative MMD, relative FID, and relative Sinkhorn panel | Each predicted population is normalized against the closest observed training population | [Primary paper](https://arxiv.org/abs/2606.07760); [curated evidence](../../database/records/scCBGM.yaml#L8-L73) |
| Knowledge-driven drug framework | Held-out context-compound pairs, entirely unprofiled compounds, and compound combinations | The same Pearson-delta, direction, discrimination, MSE, and Wasserstein panel | Five independent evaluations on the same test set; the source uses the same panel across task types | [Primary paper](https://doi.org/10.1038/s42256-026-01286-w); [curated evidence](../../database/records/fengKnowledgedrivenFrameworkPredicting2026.yaml#L8-L92) |
| Cell-cycle-aware drug model | Molecule identities removed from both benchmark training and external pretraining resources | Mean and median R2 on all genes and a response-gene panel | Aggregation is explicitly across compounds; the split audits external-data overlap | [Primary paper](https://doi.org/10.48550/arXiv.2606.30695); [curated evidence](../../database/records/zhaoModelingCellCycleAwareSingleCell2026.yaml#L8-L48) |
| Zhang et al. deep generative framework | Random unseen-compound, unseen-pathway, and Bemis-Murcko scaffold holdouts | The same R2, Pearson, and MSE response panel across split types | The scaffold evaluation groups compounds before splitting and aggregates over five splits by five seeds | [Primary paper](https://doi.org/10.1016/j.neunet.2026.109005); [curated evidence](../../database/records/zhangDeepGenerativeFramework2026.yaml#L8-L48) |
| FLeCS | Represented and held-out compounds, visualized along generated trajectories | Earth Mover's distance to the target population at each generated trajectory time | The source plots a metric curve but defines no scalar reduction across trajectory times or compounds | [Primary paper](http://arxiv.org/abs/2503.20027); [curated evidence](../../database/records/flecs.yaml#L8-L113) |

## 1. The tasks are scientifically distinct

### New compound

The test asks whether the model predicts the response to a compound identity absent from response training. The main validity risks are identity leakage through external perturbation-response corpora, chemical duplicates, close analogues, scaffolds, or mechanism-of-action groups.

The cell-cycle-aware study explicitly removes test molecules from external LINCS and Tahoe inputs, demonstrating that model exposure must be audited beyond the local train/test split ([primary paper](https://doi.org/10.48550/arXiv.2606.30695); [evidence](../../database/records/zhaoModelingCellCycleAwareSingleCell2026.yaml#L8-L32)). PertDiffBench separately considers ordinary compound splits and leave-one-mechanism-of-action-out splits, while Zhang et al. group Bemis-Murcko scaffolds before splitting. These designs show that molecule-disjoint, mechanism-disjoint, and scaffold-disjoint generalization make progressively different claims ([PertDiffBench primary paper](https://doi.org/10.64898/2026.06.13.732013); [evidence](../../database/records/songPertDiffBenchBenchmarkingDiffusion2026.yaml#L28-L74); [Zhang et al. primary paper](https://doi.org/10.1016/j.neunet.2026.109005); [evidence](../../database/records/zhangDeepGenerativeFramework2026.yaml#L8-L48)).

### New context

The compound is evaluated in a biological context where its response is absent or underrepresented. The key distinction is already captured by Target-Context Data: controls only ("zero-shot") versus perturbation responses available ("few-shot").

scDCA applies the same R2 score to unseen compounds, unseen compound-context pairs, and zero- or few-shot cell-line transfer. State likewise evaluates compound, cytokine, and genetic interventions under one underrepresented-context design, and PRiMeFlow/PerturBench applies a shared metric family to compound and genetic covariate-transfer tasks. This is direct evidence that the context distinction does not by itself require another atomic metric ([scDCA primary paper](http://arxiv.org/abs/2412.13478); [evidence](../../database/records/scDCA.yaml#L8-L79); [State primary paper](https://doi.org/10.1016/j.cell.2026.07.052); [evidence](../../database/records/state.yaml#L8-L80); [PRiMeFlow primary paper](https://arxiv.org/abs/2604.13986); [evidence](../../database/records/primeflow.yaml#L8-L78)).

### New dose

Dose is ordered. A held-out dose can be:

- an intermediate value between observed doses;
- a higher or lower extrapolation beyond the observed range; or
- one coordinate of a multidrug dose grid.

CPA and PerturbPFN evaluate high-dose extrapolation, while D-SPIN evaluates interpolation in a two-drug dose grid ([CPA evidence](../../database/records/cpa.yaml#L8-L76), [PerturbPFN evidence](../../database/records/perturbPFN.yaml#L8-L58), [D-SPIN evidence](../../database/records/dspin.yaml#L8-L30)). These should not be conflated in split provenance, even when their atomic response metrics overlap.

### New time point

Time is also ordered. PertDiffBench holds out intermediate times and calls the task temporal imputation; ARTEMIS holds out a central EMT time point; both primarily compare predicted and observed populations at the held-out time rather than scoring the entire trajectory ([PertDiffBench evidence](../../database/records/songPertDiffBenchBenchmarkingDiffusion2026.yaml#L41-L74), [ARTEMIS evidence](../../database/records/artemis.yaml#L8-L61)).

FLeCS is a partial exception: it plots EMD as a function of generated trajectory time. However, neither the paper nor code defines a scalar trajectory-level reduction, which shows that trajectory-aware reporting is not yet standardized ([primary paper](http://arxiv.org/abs/2503.20027); [evidence](../../database/records/flecs.yaml#L98-L113)).

### Compound combination

The intervention has more than one compound. The exact combination can be withheld while component compounds are both represented, partly represented, or absent. This support regime affects difficulty but not the basic observed-versus-predicted response comparison.

The knowledge-driven framework stratifies combinations by whether both, one, or neither component was represented, while CPA distinguishes a held-out combination with or without the single-agent Panobinostat response. These are best retained as support strata, not separate top-level tasks ([knowledge-driven evidence](../../database/records/fengKnowledgedrivenFrameworkPredicting2026.yaml#L38-L92), [CPA evidence](../../database/records/cpa.yaml#L68-L111)).

## 2. Atomic metric choice is mostly task-independent

### Evidence-backed observation

The current literature does not support a rule such as “dose prediction requires metric X” or “time prediction requires metric Y.”

- Conditional Monge Map applies the same R2, MMD, and Wasserstein metrics to held-out doses and held-out compounds.
- scDCA applies the same R2 metric to compound-, pair-, and context-level holdouts.
- PertDiffBench applies the same eight response metrics to compound, context, and time tasks.
- AnnFlux explicitly uses one common panel for time, single-intervention, and combination tasks.
- The knowledge-driven framework uses one five-metric panel for context pairs, unprofiled compounds, and combinations.

These papers treat the atomic metric as a property of the biological representation and comparison objective—centroid accuracy, distributional fidelity, differential response, or retrieval—not primarily as a property of the held-out coordinate.

### Methodological inference

Dose and time can benefit from additional axis-aware evaluation when a model predicts several linked values. Pointwise response fidelity answers whether each predicted condition matches its observation. It does not answer whether the predicted dose-response curve or temporal trajectory has the right shape, ordering, or continuity.

Axis-aware reporting can therefore complement, but should not replace, ordinary response metrics:

- preserve condition-level scores at each dose or time;
- distinguish interpolation from extrapolation;
- report an integrated or spacing-weighted summary only when several ordered values are evaluated;
- consider trajectory-direction or adjacent-change agreement for a time course;
- consider curve-level summaries for dose series when the biological readout supports them.

EC50, Emax, monotonicity, and similar pharmacological summaries should not be universal transcriptomic metrics. They require a well-defined scalar response and often a justified dose-response model; high-dimensional gene-expression responses may be non-monotonic or pathway-specific. The audited Atlas papers do not establish these summaries as standard evaluation practice.

## 3. Reporting and aggregation should differ

The strongest task-specific requirements concern reporting rather than the atomic metric.

### Compound identity

- Aggregate across held-out compounds only after preserving per-compound scores.
- Report robust summaries when a few compounds dominate response strength.
- Keep molecule-disjoint, scaffold-disjoint, and mechanism-disjoint splits distinguishable.
- Audit external perturbation-response exposure.

### Context transfer

- Preserve per-context scores.
- Retain controls-only versus perturbation-responses-available target-context data.
- Do not let a large or easy context dominate pooled reporting.

### Dose

- Preserve per-dose scores and the ordered dose values.
- Distinguish intermediate-dose interpolation from high-dose or low-dose extrapolation.
- Avoid reporting only an unweighted mean if dose spacing or biological relevance is strongly unequal.

### Time

- Preserve per-time-point scores and actual elapsed times.
- Distinguish temporal interpolation from forecasting beyond the observed interval.
- Avoid silently pooling different time courses or unequal time intervals.

### Combinations

- Preserve component-support strata when the source reports them.
- Distinguish response prediction from a stronger claim about synergy. A predicted combined expression profile can be accurate without a separate synergy quantity being correctly estimated.

## 4. Minimal Atlas classification

### Keep the primary public filters unchanged

1. Intervention
2. Dataset
3. Target-context data

### Add an optional compound-specific facet

When compound or signaling interventions are selected, allow a secondary multi-select facet or visible badges:

**Drug evaluation focus**

- New compound
- New context
- New dose
- New time point
- Compound combination

The values may overlap. D-SPIN is both Compound combination and New dose. A time-course study can also transfer to a new context.

This facet should not be called “small-molecule generalization”: small molecule describes the intervention modality, while compound identity, dose, time, and context describe the evaluated generalization.

### Keep as detail-only for now

- interpolation versus extrapolation;
- exact dose and time values;
- scaffold- or mechanism-disjoint split;
- combination-component support;
- counts or percentages of target-context perturbations;
- per-condition aggregation weights;
- source-specific words such as OOD, imputation, forecasting, or zero-shot.

Promote one of these to a public filter only if readers need to compare evaluation practices specifically across that distinction.

## Recommendation

Record the generalization axis because unseen compound, dose, time, context, and combination evaluations make different scientific claims and require different split validation. Do not prescribe different atomic metrics solely from that axis. Continue to classify metrics through the existing representation–metric framework, then add axis-aware reporting requirements for ordered dose or time evaluations.

For the public interface, start with badges or an optional **Drug evaluation focus** facet rather than another mandatory top-level selector. This preserves the simple intervention-first navigation while making dose and time evaluations discoverable and comparable.
