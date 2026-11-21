# Task-taxonomy pilot across 20 papers

Date: 2026-11-21

## Executive conclusion

The proposed taxonomy is viable, but the 20-paper pilot identifies two changes that should be made before a corpus-wide migration:

1. Store **one or more intervention compositions**, not one scalar modality and not necessarily one composition map. Most contexts have one composition, but some papers pool single and combinatorial conditions in one reported result.
2. Store **typed component support** for combinations. A scalar such as `1/2 available` is sufficient for a homogeneous gene pair, but loses whether the available component in a gene–drug combination was genetic or chemical.

The other proposed simplifications mostly survive the pilot:

- An evaluation enters the Atlas only if the exact evaluated condition is withheld from task-specific training and adaptation. This is an admission rule, not a YAML field.
- `target_context_data` needs one additional value, `no_target_context_data`, because PertDiffBench explicitly evaluates a fully out-of-context setting with no target cells available.
- Dose and time need only `interpolation`, `extrapolation`, and `position_unspecified` as optional internal regimes.
- Separately reported support strata should be separate Evaluation Contexts. Pooled results must remain pooled and explicitly list their constituent compositions or support profiles.

The recommendation is therefore **go after a small schema correction**, followed by a second pilot on the corrected schema. Do not begin a blind mechanical migration from `perturbation_modality` and `generalization_target`.

## Pilot design

The sample is purposive rather than random. It contains ordinary single-intervention holdouts and the boundary cases most likely to break the model:

- genetic and chemical single interventions;
- cytokines, signaling perturbations, and infections;
- gene–gene, drug–drug, and gene–drug combinations;
- GEARS-style 0/2, 1/2, and 2/2 component-support strata;
- controls-only and response-supervised target contexts;
- dose and time interpolation and extrapolation;
- pooled and stratified reporting;
- random-cell splits that are not perturbation-prediction tasks;
- currently `mixed` contexts whose ambiguity has different causes.

The 20 selected records contain 71 currently curated Evaluation Contexts. Primary paper text, pinned source excerpts, and immutable code evidence in the records were used to audit the task semantics. Current labels were treated as hypotheses rather than ground truth.

## Admission rule

An Evaluation Context is admitted only if the response for the exact evaluated condition is absent from the benchmark's task-specific training and adaptation data. The exact condition is the applicable tuple of intervention composition and identity, biological context, dose, and time point.

- If only cells or replicates from an already observed exact condition are held out, the context is excluded.
- If all single components are observed but their exact combination is withheld, the combination remains eligible.
- If the source does not establish condition disjointness, the context goes to review rather than being admitted.
- Generic foundation-model pretraining exposure is not inferred. The rule concerns the explicit benchmark split.

This pilot finds four clearly ineligible current contexts: the three random-cell main benchmarks in GPO-VAE and the known-cell-type condition in PertDiffBench. GPO-VAE's separate three-gene holdout case study remains eligible.

## Proposed minimal representation

### Intervention composition

Use controlled component kinds:

- `genetic`: direct genetic manipulation;
- `chemical`: small molecules and drugs;
- `biological`: an exogenous biological signaling agent or organism, including cytokines, protein ligands, bacteria, and helminths.

`biological` must be operationally defined this way; it is not a catch-all for every perturbation that occurs in biology.

Ordinary context:

```yaml
intervention_compositions:
  - genetic: 2
```

Cross-kind combination:

```yaml
intervention_compositions:
  - genetic: 1
    chemical: 1
```

One pooled result over alternative arities:

```yaml
intervention_compositions:
  - genetic: 1
  - genetic: 2
composition_reporting: pooled
```

Keys are controlled, counts are positive integers, zero-valued keys are omitted, and each composition contains at least one component. Public labels such as “single-gene perturbation,” “two-compound combination,” and “genetic + chemical combination” are derived.

### Target-context data

```yaml
target_context_data: controls_only
# no_target_context_data | controls_only |
# perturbation_responses_available
```

The category concerns response measurements made available by the task design, not whether a particular model chooses to consume all available data. The exact evaluated conditions remain withheld in all three categories.

The values are:

- `no_target_context_data`: neither controls nor perturbation responses from the target context are available;
- `controls_only`: target-context controls are available, but no perturbation responses are available;
- `perturbation_responses_available`: non-evaluated target-context perturbation responses are available.

PertDiffBench requires the first value: its fully out-of-context protocol removes all target-cell-type cells. Its partially shared protocols provide 25% or 50% of target controls and therefore use `controls_only`. The amount of control data remains provenance and does not create percentage-based public categories.

### Typed component support

For a two-gene target with one constituent single-gene response available in the target context:

```yaml
component_support:
  available:
    genetic: 1
```

The total is derived from `intervention_compositions`. For a gene–drug target where only the gene response is available:

```yaml
intervention_compositions:
  - genetic: 1
    chemical: 1
component_support:
  available:
    genetic: 1
```

This is scientifically distinct from `available: {chemical: 1}`, even though both are scalar 1/2 support. An empty map represents zero available components. Exact combination availability is never encoded here: if the exact combination response is in task-specific training, the evaluation is ineligible.

When support strata are reported separately, create separate Evaluation Contexts. A support-profile list should be introduced only when one reported score genuinely pools several support patterns and the score cannot be disaggregated.

### Ordered dose and time axes

Optional internal fields:

```yaml
dose_generalization: interpolation
# interpolation | extrapolation | position_unspecified

time_generalization: interpolation
# interpolation | extrapolation | position_unspecified
```

These fields apply only when another dose or time point of the same relevant intervention/context is available. A completely withheld compound is not automatically a dose-generalization task merely because its evaluated condition has a dose.

## Paper-by-paper audit

| Paper | Current contexts and admission | Proposed composition and target-context data | Stratification or ordered-axis finding | Pilot disposition |
|---|---|---|---|---|
| [GEARS](https://doi.org/10.1038/s41587-023-01905-6) ([record](../../database/records/gears.yaml)) | Admit the Replogle single-gene and Norman combination evaluations; exact perturbations or combinations are condition-disjoint. | `{genetic: 1}` and `{genetic: 2}`; `perturbation_responses_available`. | The Norman results explicitly separate 2/2, 1/2, and 0/2 available singleton components. Replace the one free-text Norman context with three contexts. | **Split required.** The current ontology can make three contexts, but the record does not currently do so. |
| [biolord](https://doi.org/10.1038/s41587-023-02079-x) ([record](../../database/records/biolord.yaml)) | Admit Adamson and Norman condition-disjoint evaluations. | `{genetic: 1}` and `{genetic: 2}`; `perturbation_responses_available`. | Norman reporting distinguishes held-out singles and 0/2, 1/2, and 2/2 seen-component combination strata. | **Split required:** one Norman single context plus three Norman combination contexts. |
| [GPO-VAE](https://doi.org/10.1093/bioinformatics/btaf256) ([record](../../database/records/baekGPOVAE2025.yaml)) | Exclude the K562, RPE1, and Adamson main benchmarks: code randomly splits cells, so exact perturbation conditions occur in training and test. Admit the separate TWISTNB/RPL26/RPL34 holdout case study. | Admitted case: `{genetic: 1}`; `perturbation_responses_available`. | No combination/dose/time field needed. | **Three contexts removed; one retained.** This validates making eligibility an admission rule rather than a public field. |
| [PIE](https://doi.org/10.64898/2026.10.02.756297) ([record](../../database/records/pie.yaml)) | Admit unseen-context, unseen-perturbation, and joint holdouts; the paper states that test conditions are absent and target controls remain available. | `{genetic: 1}`. Unseen context and joint unseen: `controls_only`; unseen perturbation in a represented context: `perturbation_responses_available`. | The same intervention composition supports several task designs without a `mixed` target. | **Fits cleanly after splitting axes into contexts and target-context data.** |
| [HyperMap](https://doi.org/10.64898/2026.04.23.720505) ([record](../../database/records/hyperMap.yaml)) | Admit all four contexts; evaluated conditions remain held out after adaptation on seed perturbations. | `{genetic: 1}` or `{chemical: 1}`; all are `perturbation_responses_available` because 10 or 20 target-context seed responses are supplied. | The jointly unseen donor/perturbation task is still response-supervised in the target donor. | **Fits cleanly.** Global perturbation seen/unseen status need not become a public category. |
| [MapPFN](http://arxiv.org/abs/2601.21092) ([record](../../database/records/mapPFN.yaml)) | Admit both IFN-γ target-context settings; evaluated interventions remain withheld. | `{genetic: 1}`. Zero-shot: `controls_only`; few-shot: `perturbation_responses_available`. | The paper's source terminology maps directly onto the controls-only and response-available values. | **Fits cleanly.** |
| [C3TL](http://arxiv.org/abs/2603.13051) ([record](../../database/records/c3tl.yaml)) | Admit chemical, genetic, and signaling contexts; test conditions are disjoint while 8% training and 2% validation conditions from each target context are supplied. | `{chemical: 1}`, `{genetic: 1}`, `{biological: 1}`; `perturbation_responses_available`. | Percentages remain provenance, not categories. | **Fits cleanly.** |
| [State](https://doi.org/10.1016/j.cell.2026.07.052) ([record](../../database/records/state.yaml)) | Admit the three underrepresented-context tasks and the held-out-cell-line response analysis. | Underrepresented contexts: `{chemical: 1}`, `{biological: 1}`, `{genetic: 1}` with `perturbation_responses_available`; fully held-out Tahoe cell lines: `controls_only`. | Tahoe contains ordinary single-drug conditions and Sacubitril–Valsartan conditions. If a reported result pools them, it needs alternative compositions `{chemical: 1}` and `{chemical: 2}`, not one synthetic three-component composition. | **Pooled-composition support required.** |
| [CPA/chemCPA](https://doi.org/10.15252/msb.202211517) ([record](../../database/records/cpa.yaml)) | Admit all eight contexts; exact doses, compounds, or combinations are withheld. | `{chemical: 1}`, `{chemical: 2}`, or `{genetic: 2}`; `perturbation_responses_available`. | CPA sci-Plex dose holdouts and chemCPA high-dose tests are extrapolations. Norman and ComboSciPlex test exact combinations. The two Panobinostat designs distinguish complete from partial singleton support. | **Fits after typed support and ordered-axis fields.** Verify constituent-single availability per combination from split evidence during migration. |
| [D-SPIN](https://doi.org/10.1016/j.cell.2026.04.028) ([record](../../database/records/dspin.yaml)) | Admit the held-out pairwise dose conditions. | `{chemical: 2}`; `perturbation_responses_available`. | `dose_generalization: interpolation`; training contains single-drug series and part of the pairwise grid. | **Fits cleanly.** |
| [Conditional Monge Gap](https://arxiv.org/abs/2504.08328v1) ([record](../../database/records/condMongeMap.yaml)) | Admit unseen-dose and entirely unseen-compound settings. | `{chemical: 1}`; `perturbation_responses_available`. | Unseen dose is `position_unspecified` from the available source wording; the entirely unseen compound is not labeled dose generalization. | **Fits cleanly.** |
| [scDCA](http://arxiv.org/abs/2412.13478) ([record](../../database/records/scDCA.yaml)) | Admit all four condition-disjoint tasks: unseen drug, unseen drug–cell-line pair, few-shot cell line, and controls-only cell line. | `{chemical: 1}`. First three: `perturbation_responses_available`; zero-shot cell line: `controls_only`. | The drug–cell-line task is matrix completion, but it is still eligible because the exact pair is withheld. | **Fits cleanly.** |
| [PertDiffBench](https://doi.org/10.64898/2026.06.13.732013) ([record](../../database/records/songPertDiffBenchBenchmarkingDiffusion2026.yaml)) | Exclude the known-cell-type random-cell/condition reconstruction context. Admit unseen cell type, unseen compound, and held-out time points. | `{biological: 1}` or `{chemical: 1}`. Fully out-of-context/0% target controls: `no_target_context_data`; 25% or 50% target controls: `controls_only`; unseen compound/time: `perturbation_responses_available`. | The current unseen-cell-type context must split at least between no target data and controls-only supervision; 25% versus 50% remains provenance unless separate reported results require distinct contexts. The 4 h and 6 h targets lie between observed 2 h and 8 h states: `time_generalization: interpolation`. | **One context removed; retained cell-type context requires supervision-level split.** |
| [ExpressionVAE](http://biorxiv.org/lookup/doi/10.64898/2026.06.15.732063) ([record](../../database/records/eVAE.yaml)) | Admit the Parse CD4-naive cytokine holdout and reported HepG2 genetic holdout, subject to preserving the dataset-identity caveat already recorded for HepG2. | `{biological: 1}` and `{genetic: 1}`; `controls_only`. | No combination/dose/time field needed. | **Taxonomy fits; dataset identity remains a separate curation issue.** |
| [SCREEN](https://doi.org/10.1007/s11704-024-31014-9) ([record](../../database/records/screen.yaml)) | Admit all seven leave-one-cell-type-out evaluations; target unperturbed cells are the prediction input and target perturbed cells are held out. | PBMC, helminth, and Salmonella: `{biological: 1}`; GNE-69, GNE-104, and erlotinib: `{chemical: 1}`; `controls_only`. | The pilot requires `biological` to include pathogens as well as cytokines, or else requires a fourth `pathogen` kind. | **Three-kind vocabulary works only with an explicit broad definition of biological agent.** The exact PBMC stimulus remains source-uncertain. |
| [ReliFlow](https://arxiv.org/abs/2611.23999) ([record](../../database/records/davidReliFlowReliabilityCalibratedResidual2026.yaml)) | Admit all condition-disjoint evaluations. | Seen-single Norman: `{genetic: 2}`; ComboSciPlex: `{chemical: 2}`; both use `perturbation_responses_available`. The excluded-intervention score pools `{genetic: 1}` and `{genetic: 2}` test conditions. | Seen-single Norman and drug pairs have 2/2 singleton support. The excluded-single result pools 12 singles and 32 doubles and cannot be truthfully encoded as one composition. | **Decisive pooled-composition case:** use `intervention_compositions` plus `composition_reporting: pooled`; do not invent disaggregated scores. |
| [scLAMBDA](https://doi.org/10.1101/2024.12.04.626878) ([record](../../database/records/scLambda.yaml)) | Admit single-gene and multigene condition-disjoint evaluations. | `{genetic: 1}` and `{genetic: 2}`; `perturbation_responses_available`. | The paper reports 0/1-seen singles and 0/2, 1/2, and 2/2 seen-component combinations separately. | **Split required:** a Norman single context and three Norman combination contexts. |
| [TxPert](https://doi.org/10.48550/arXiv.2505.14919) ([record](../../database/records/txpert.yaml)) | Admit perturbation-disjoint K562/RPE1 singles and Norman combinations. | `{genetic: 1}` and `{genetic: 2}`; `perturbation_responses_available`. | The Norman supplement stratifies 0/2, 1/2, and 2/2 component support. | **Split strata when separate scores are reported;** the main 2/2-focused result can remain its own context. |
| [Unified perturbational modeling](https://doi.org/10.64898/2026.10.25.761625) ([record](../../database/records/weiHowMuchCan2026.yaml)) | Admit the condition-disjoint genetic, chemical, cytokine, and combination benchmarks. | `{genetic: 1}`, `{chemical: 1}`, `{biological: 1}`, `{genetic: 2}`, `{chemical: 2}`, and `{genetic: 1, chemical: 1}`. Target data vary: H1/HepG2 within-context tasks have perturbation responses; HCT116, held-out Tahoe lines, and held-out PBMC donors are controls-only. | Norman and the seven detailed drug pairs have 2/2 singleton support. The gene–drug benchmark proves support must be typed. Tahoe reports can pool single-drug and two-drug conditions. High-dose single-compound tests in the source are extrapolations but are not currently first-class contexts. | **Cross-kind and pooled-composition stress test.** Add missing dose contexts only if they contribute reported evaluation protocols. |
| [PT-RAG](https://arxiv.org/abs/2603.07233) ([record](../../database/records/difrancescoDifferentiableRetrievalAugmentedGeneration2026.yaml)) | The one current `reported_response_panel` cannot be admitted as encoded: it pools datasets and tasks and says their splits are uncertain. The primary paper, however, resolves three eligible tasks: Replogle–Nadig cross-cell-type, Replogle–Nadig cross-perturbation, and Norman cross-perturbation. | All are `{genetic: 1}`. Cross-cell-type: `perturbation_responses_available` because about two thirds of target-cell-type perturbations are training examples. Cross-perturbation tasks also have target-context perturbation responses. | No combination/dose/time field needed. The current Arc VCC dataset attachment is not supported by the primary task description inspected here and requires correction. | **Replace monolithic context with source-backed contexts; do not migrate the current `mixed` values.** |

## GEARS and the current ontology

GEARS explicitly defines three two-gene generalization classes according to how many constituent genes were individually observed: 0/2 unseen, 1/2 unseen, and 2/2 unseen. The canonical Atlas wording should use available components, which reverses those counts: 2/2 available, 1/2 available, and 0/2 available.

The current ontology can represent these as three Evaluation Contexts because Atomic Protocols already link to one or more contexts. The shared metric construction can reference all three contexts without being duplicated conceptually.

The current Evaluation Subset concept does not solve the problem by itself. It is represented through `dataset_selections` attached to a context and describes which observations from a canonical dataset were evaluated. It is not a first-class scored or protocol-linked entity. Therefore:

- separately reported GEARS strata should be separate contexts, each with its own dataset selection details and component support;
- a pooled score should remain one context and record the pooled support profiles;
- a free-text statement inside one context is insufficient because the matrix cannot condition protocol incidence or later analyses on the stratum.

## What the pilot changed

### 1. Singular composition became plural

The original proposal used one `intervention_components` map. ReliFlow disproves that as a universal context-level representation: its excluded-single table pools held-out single-gene and double-gene conditions. State and the unified-model benchmark can likewise pool ordinary chemical conditions and two-drug conditions.

These are not a three-component perturbation. They are alternative one- and two-component targets included in one reported result. The correct representation is a list of compositions plus a pooled-reporting flag.

### 2. Component support became typed

For homogeneous pairs, `available: 1` and `total: 2` are adequate. For `{genetic: 1, chemical: 1}`, that scalar loses which evidence was present. Typed maps retain the distinction and still allow the familiar 0/2, 1/2, and 2/2 counts to be derived.

The scope must be “constituent single-intervention responses available in the target context's task-specific training data.” Cross-context or generic pretraining support can remain provenance, not this field.

### 3. `biological` needs a decision, not an `other` fallback

The user-proposed three-family vocabulary covers the pilot only if `biological` is explicitly defined to include exogenous organisms as well as cytokines and signaling proteins. SCREEN includes helminth and bacterial infection. If readers would interpret “biological perturbation” as cytokines only, add `pathogen` as a fourth family. Do not restore `other`.

### 4. A third target-context value is necessary

The sample includes complete context holdout, partial response supervision, seed-based adaptation, and controls at several fractions. PertDiffBench distinguishes genuinely no target-context data from target controls only, so those cannot share a truthful label. Percentages still do not need public tiers: 25% and 50% are both `controls_only`.

### 5. Eligibility removes real current records

The admission rule is not cosmetic. It removes three GPO-VAE random-cell contexts and the PertDiffBench known-context task. The migration must therefore preserve an external exclusion audit so removals remain explainable without placing an eligibility field in canonical YAML.

## Migration implications

Before corpus-wide curation, implement and validate the following shape in a sandbox or migration branch:

```yaml
contexts:
  - id: example_gene_drug
    datasets: [example]
    intervention_compositions:
      - genetic: 1
        chemical: 1
    target_context_data: controls_only
    component_support:
      available:
        genetic: 1
    evidence: [split_definition]
```

For a pooled result:

```yaml
intervention_compositions:
  - genetic: 1
  - genetic: 2
composition_reporting: pooled
```

Validation should enforce:

1. At least one composition per admitted context.
2. Only controlled component kinds and positive integer counts.
3. No duplicate compositions.
4. `composition_reporting: pooled` when one score intentionally covers multiple compositions.
5. Typed available-component counts do not exceed the corresponding target composition.
6. Exact-combination response availability is not represented as component support; such contexts are excluded.
7. `target_context_data` is exactly one of the three public values.
8. Dose/time regimes use the three controlled ordered-axis values.
9. Separately reported support regimes become separate contexts.
10. Pooled results are never duplicated into fabricated stratum-specific scores.

The migration audit should include one row per old context with: admission disposition, new context IDs, intervention compositions, target-context data, typed component support, dose/time regime, reporting scope, evidence, and rationale.

## Go/no-go recommendation

**Conditional go.** The scientific distinctions are stable enough to proceed, but not with the singular composition field from the initial proposal. First implement a non-destructive schema prototype containing:

- plural `intervention_compositions`;
- typed component support;
- three target-context values, including `no_target_context_data`;
- optional dose/time regime;
- explicit pooled versus stratified reporting;
- an external exclusion audit.

Then recurate these same 20 papers into the prototype and run validation. If GEARS, ReliFlow, SCREEN, the unified gene–drug benchmark, and PT-RAG can all be represented without free-text semantic escape hatches, proceed to the full database. Those five are the acceptance tests most likely to expose another structural flaw.

## Primary sources

1. Roohani Y, Huang K, Leskovec J. [GEARS](https://doi.org/10.1038/s41587-023-01905-6).
2. Piran Z et al. [biolord](https://doi.org/10.1038/s41587-023-02079-x).
3. Baek S et al. [GPO-VAE](https://doi.org/10.1093/bioinformatics/btaf256), plus the pinned [random-cell split implementation](https://github.com/dmis-lab/GPO-VAE/blob/4e7c3adbd59e97e98fa9145f0e452e264f52fa2d/gpo_vae/data/replogle/data_module.py#L122-L130).
4. [PIE](https://doi.org/10.64898/2026.10.02.756297).
5. [HyperMap](https://doi.org/10.64898/2026.04.23.720505).
6. [MapPFN](http://arxiv.org/abs/2601.21092).
7. [C3TL](http://arxiv.org/abs/2603.13051).
8. [State](https://doi.org/10.1016/j.cell.2026.07.052).
9. Lotfollahi M et al. [CPA and chemCPA experiments](https://doi.org/10.15252/msb.202211517).
10. [D-SPIN](https://doi.org/10.1016/j.cell.2026.04.028).
11. [Conditional Monge Gap](https://arxiv.org/abs/2504.08328v1).
12. [scDCA](http://arxiv.org/abs/2412.13478).
13. [PertDiffBench](https://doi.org/10.64898/2026.06.13.732013).
14. [ExpressionVAE](http://biorxiv.org/lookup/doi/10.64898/2026.06.15.732063).
15. [SCREEN](https://doi.org/10.1007/s11704-024-31014-9).
16. [ReliFlow](https://arxiv.org/abs/2611.23999).
17. [scLAMBDA](https://doi.org/10.1101/2024.12.04.626878).
18. [TxPert](https://doi.org/10.48550/arXiv.2505.14919).
19. [Unified perturbational modeling](https://doi.org/10.64898/2026.10.25.761625).
20. [PT-RAG](https://arxiv.org/abs/2603.07233).
