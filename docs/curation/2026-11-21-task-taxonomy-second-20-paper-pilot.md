# Task-taxonomy pilot: second 20-paper cohort and combined 40-paper verdict

Date: 2026-11-21

Status: curation design study; no canonical records were changed

## Executive conclusion

The second, deliberately non-overlapping cohort supports the ontology proposed after the [first 20-paper pilot](2026-11-21-task-taxonomy-20-paper-pilot.md). Across the 20 additional records and their 56 currently curated Evaluation Contexts:

- 46 contexts represent eligible condition-disjoint response-prediction evaluations, although several must be split or replaced to match the primary paper's reporting units;
- 10 contexts are clearly ineligible because only cells or replicates from already observed exact conditions were held out;
- no paper requires a fourth intervention component kind, a fourth `target_context_data` value, or an additional dose/time regime;
- no case requires abandoning plural `intervention_compositions`, typed combination-component support, or separate contexts for separately reported strata;
- scaffold, mechanism-of-action (MOA), and external-pretraining holdouts are scientifically important split provenance, but do not require another public task-taxonomy field;
- the existing Evaluation Context, `dataset_selections`, and Atomic Protocol-to-context linkage is sufficient for the proposed representation. No scored Evaluation Subset entity is required.

The combined 40-paper pilot covers 127 currently curated contexts. Four contexts in the first cohort and ten in the second fail the admission invariant, for 14 clear removals in total. The proposed schema is therefore **ready for a non-destructive prototype**, but not for a mechanical production migration. The prototype must preserve a context-level exclusion ledger and must split reporting strata before translating old labels.

## Selection rationale

This cohort was selected to be non-overlapping with the first pilot and to target the remaining failure modes rather than repeat ordinary unseen-perturbation cases. It includes:

- older transfer models (`scGen`, `trVAE`) and recent models using target-context adaptation;
- random-cell and observed-condition reconstruction tasks (`aligned`, `cfm-gp`, `GPerturb`, `CRADLE-VAE`, `sams-VAE`, FLeCS);
- measured dose and time trajectories (`PerturbPFN`, `ARTEMIS`, `scCBGM`, annFlux);
- latent generated trajectories that must not be mistaken for measured time generalization (FLeCS);
- gene-pair and drug-pair support strata (annFlux, the Feng framework, scGenePT, Csendes et al.);
- unseen compound, scaffold, and MOA splits (the Zhang framework);
- explicit exclusion of evaluation molecules from external pretraining corpora (the Feng framework and Zhao et al.);
- a competition with released target-context adaptation data (Arc Virtual Cell Challenge);
- pooled cross-dataset and pooled task reporting (`GPerturb`, Zhang et al., Csendes et al.).

The audit used primary full text in LiteratureDB/Zotero plus the paper excerpts and pinned code evidence already stored in the Atlas. Current YAML labels were treated as hypotheses, not ground truth.

## Rules applied

### Admission invariant

An evaluation is admitted only when the response for the exact evaluated condition is absent from task-specific training and adaptation data. The exact condition is the applicable tuple of intervention composition and identity, biological context, dose, and time point.

- Holding out cells or replicates from an exact condition that remains in training is reconstruction or interpolation over observations, not perturbation-response prediction.
- A combination remains eligible when its constituent single interventions are available but the exact combination response is withheld.
- External foundation-model pretraining is not task-specific adaptation. Papers that explicitly remove test interventions from pretraining provide useful leakage evidence, but this does not alter `target_context_data`.
- If condition disjointness cannot be established, the record belongs in review rather than being admitted.

### Proposed controlled representation

```yaml
intervention_compositions:
  - genetic: 2

target_context_data: perturbation_responses_available
# no_target_context_data | controls_only |
# perturbation_responses_available

target_context_combination_component_support:
  available:
    genetic: 1

dose_generalization: interpolation
# interpolation | extrapolation | position_unspecified

time_generalization: extrapolation
# interpolation | extrapolation | position_unspecified
```

The controlled component kinds remain `genetic`, `chemical`, and `biological`, with positive integer counts and zero-valued keys omitted. `biological` intentionally includes cytokines, protein ligands, antibodies, bacteria, and helminths.

`target_context_combination_component_support` applies only to combinatorial targets. It counts constituent singleton responses available in the task-specific training or adaptation data from the same target biological context, matching applicable dose and time. Generic pretraining and responses from other contexts do not count.

Dose/time regimes apply only when the task withholds an actual experimental dose or time coordinate while another coordinate for the same relevant intervention and context is available. A highest-dose evaluation of a completely withheld drug is an unseen-drug task, not dose extrapolation. A model's generated or pseudotime trajectory is not experimental time generalization.

## Paper-by-paper audit

| Paper | Primary split evidence and admission decision | Proposed ontology | Required curation action |
|---|---|---|---|
| [ALIGNED](https://openreview.net/forum?id=CxLaZWbUjc) ([record](../../database/records/aligned.yaml)) | The paper explicitly gives Norman 19 unseen single-gene and 18 unseen double-gene perturbations, but says Dixit and Adamson were split randomly. Admit the two Norman contexts; exclude the two random-cell contexts. | Norman: `{genetic: 1}` and `{genetic: 2}`; `perturbation_responses_available`. | Remove two ineligible contexts. Preserve the Norman pair as separate single and combination contexts. |
| [annFlux](https://doi.org/10.64898/2026.09.01.748703) ([record](../../database/records/annFlux.yaml)) | The time-course task holds out Cook A549 day 1 under TGF-beta1, EGF, or TNF. Other tasks hold out individual genes, drugs, or exact perturbation pairs. All eight contexts are eligible. | Time task: `{biological: 1}`, `time_generalization: interpolation`. Singles: `{genetic: 1}` or `{chemical: 1}`. Pairs: `{genetic: 2}` or `{chemical: 2}`. All have target-context perturbation responses. | The reported pair evaluations include 2/2, 1/2, and 0/2 singleton-support regimes. Create separate contexts wherever the source reports those strata separately. |
| [ARTEMIS](https://doi.org/10.1093/bioinformatics/btaf218) ([record](../../database/records/artemis.yaml)) | A549 cells are measured under TGF-beta1 across five time points and the central time point is held out. Admit. | `{biological: 1}`; `perturbation_responses_available`; `time_generalization: interpolation`. | Translate directly. This is genuine measured-time interpolation. |
| [CellFlow](https://doi.org/10.1101/2025.04.11.648220) ([record](../../database/records/cellflow.yaml)) | PBMC experiments vary the number of donors observed for a held-out cytokine and, separately, the number of cytokine treatments measured for a new donor. sciPlex holds out nine compounds at every dose and in every cell line. All three task families are eligible. | PBMC: `{biological: 1}`. sciPlex: `{chemical: 1}` and `perturbation_responses_available`. The PBMC new-donor sweep spans both controls-only and response-available designs. | Split the new-donor context by `target_context_data` when results are reported separately. Do not create percentage tiers. Do not label sciPlex as dose extrapolation merely because the figure foregrounds the highest dose: the drug is absent at every dose. |
| [CFM-GP](http://arxiv.org/abs/2508.08312) ([record](../../database/records/cfm-gp.yaml)) | The PBMC IFN-beta, glioblastoma Panobinostat, and StateFate cytokine evaluations use cell-level train/validation/test partitions without condition-disjoint test interventions. Exclude all three. | Not applicable after admission filtering. | Remove all three contexts from the response-prediction Atlas; retain an external exclusion explanation. |
| [CRADLE-VAE](http://arxiv.org/abs/2409.05484) ([record](../../database/records/cradleVAE.yaml)) | Norman and Dixit exact combinations are withheld and eligible. The Replogle and Adamson single-gene analyses evaluate trends in observed perturbations without establishing exact-condition disjointness. Admit two combination contexts; exclude two observed-single contexts. | Admitted contexts: `{genetic: 2}`; `perturbation_responses_available`. | Remove the two observed-condition contexts. Record support only after confirming which singleton responses occur in the same target context's task split. |
| [Knowledge-driven framework for drug perturbation prediction](https://doi.org/10.1038/s42256-026-01286-w) ([record](../../database/records/fengKnowledgedrivenFrameworkPredicting2026.yaml)) | Three drug-cell-line holdouts, three completely unprofiled-drug tasks, and the ComboSciPlex exact-pair task are condition-disjoint and eligible. The paper separately reports drug pairs where both, one, or neither constituent single drug is seen. | Singles: `{chemical: 1}`. Pair: `{chemical: 2}`. All use `perturbation_responses_available`. Pair support is `chemical: 2`, `chemical: 1`, or an empty map. | Replace the one pair context with three support-stratum contexts if those scores are independently represented. Explicit removal of test drugs from Tahoe or other pretraining corpora remains leakage-control provenance, not a new task class. |
| [FLeCS](http://arxiv.org/abs/2503.20027) ([record](../../database/records/flecs.yaml)) | The held-out-cell evaluation for seen drugs retains the exact drug conditions in training and is ineligible. The unseen-drug evaluation is condition-disjoint and eligible. | Unseen drugs: `{chemical: 1}`; `perturbation_responses_available`. | Remove the seen-drug held-out-cell context. Do not set `time_generalization`: the reported generated trajectory is model/latent trajectory time, not a withheld experimental time point. |
| [GPerturb](https://www.nature.com/articles/s41467-025-61165-7) ([record](../../database/records/gperturb.yaml)) | The one current context pools four datasets evaluated with a random 20% cell holdout; exact conditions occur on both sides of the split. Exclude. | Not applicable after admission filtering. | Remove the context. Its current `mixed` labels should not be migrated into plural compositions because the underlying evaluation is inadmissible. |
| [PerturbPFN](http://arxiv.org/abs/2607.23447) ([record](../../database/records/perturbPFN.yaml)) | The highest dose is withheld while lower doses of the same drug in the same cell line are available. Admit. | `{chemical: 1}`; `perturbation_responses_available`; `dose_generalization: extrapolation`. | Translate directly. This is the clean highest-dose extrapolation acceptance test. |
| [PrimeFlow](https://arxiv.org/abs/2604.13986) ([record](../../database/records/primeflow.yaml)) | The Srivatsan compound, Jiang genetic, Norman combination, and Arc H1 100-gene tasks hold out exact conditions and are eligible. The Arc task provides 150 other H1 perturbation responses for adaptation. | `{chemical: 1}`, `{genetic: 1}`, or `{genetic: 2}`; all `perturbation_responses_available`. | Translate singles directly. Determine Norman component-support strata from the split evidence before assigning support. Same-gene responses in another context do not count as target-context support. |
| [sams-VAE](https://papers.neurips.cc/paper_files/paper/2023/hash/0001ca33ba34ce0351e4612b744b3936-Abstract-Conference.html) ([record](../../database/records/samsVAE.yaml)) | The Replogle task randomly holds out cells and is ineligible. Norman exact combinations are withheld and eligible; the singleton perturbations are in training. | Norman: `{genetic: 2}`; `perturbation_responses_available`; support `available: {genetic: 2}` where the source confirms both singleton responses. | Remove the random-cell context. Retain the combination context with source-backed support. |
| [scCBGM](https://arxiv.org/abs/2606.07760) ([record](../../database/records/scCBGM.yaml)) | The Kang granular-cell-type IFN-beta response, Immune Dictionary cell-type/cytokine pairs, and intermediate Nault TCDD doses are withheld exact conditions. Admit all three. | `{biological: 1}` for cytokines; `{chemical: 1}` for TCDD. Kang: `controls_only`; Immune Dictionary and Nault: `perturbation_responses_available`. Nault: `dose_generalization: interpolation`. | Translate into three contexts. The Nault task validates interpolation between lower and higher measured doses. |
| [scGen](https://doi.org/10.1038/s41592-019-0494-8) ([record](../../database/records/scGen.yaml)) | Kang IFN-beta, *H. polygyrus*, and Salmonella responses are held out for target cell types while their controls remain available. Admit all three. | `{biological: 1}`; `controls_only`. | Translate directly. Helminth and bacterial infection validate the deliberately broad `biological` family without a pathogen-specific kind. |
| [scGenePT](https://www.biorxiv.org/content/10.1101/2024.10.23.619972v1) ([record](../../database/records/scGenePT.yaml)) | Norman unseen singles and exact combinations plus Adamson unseen singles are eligible. Norman results distinguish 0/2, 1/2, and 2/2 singleton support. | Singles: `{genetic: 1}`. Pairs: `{genetic: 2}`. All have `perturbation_responses_available`. | Split the Norman combination task into separately reported support contexts rather than preserving the support classes in free text. |
| [trVAE](https://doi.org/10.1093/bioinformatics/btaa800) ([record](../../database/records/trVAE.yaml)) | *H. polygyrus* Tuft-cell day-10 and Kang NK-cell IFN-beta responses are held out while target-cell controls remain available. Admit both. | `{biological: 1}`; `controls_only`. | Translate directly; the day-10 label identifies the evaluated condition but is not time generalization unless another time point of the same target task is used for training. |
| [Deep generative framework for drug perturbation prediction](https://doi.org/10.1016/j.neunet.2026.109005) ([record](../../database/records/zhangDeepGenerativeFramework2026.yaml)) | The primary paper evaluates condition-disjoint unseen-compound, unseen-pathway/MOA, and Bemis-Murcko scaffold splits on L1000 and sciPlex. The one current `mixed` context collapses distinct datasets and split families. The underlying tasks are eligible. | `{chemical: 1}`; normally `perturbation_responses_available`. | Replace the monolithic context with dataset- and split-specific contexts wherever scores are reported separately. Scaffold and MOA are withholding-design provenance, not new intervention kinds or target-context values. |
| [Cell-cycle-aware single-cell drug response model](https://doi.org/10.48550/arXiv.2606.30695) ([record](../../database/records/zhaoModelingCellCycleAwareSingleCell2026.yaml)) | Test molecules are withheld; the authors additionally exclude them from LINCS/Tahoe pretraining. Admit. | `{chemical: 1}`; `perturbation_responses_available`. | Translate directly. Preserve the external-pretraining exclusion as strong leakage-control evidence, not as component support or a new public task facet. |
| [Arc Virtual Cell Challenge 2025 wrap-up](https://doi.org/10.1016/j.cell.2025.06.008) ([record](../../database/records/arcVirtualCellChallengeWrapUp2025.yaml)) | Competitors predict 100 held-out H1 genetic perturbations after 150 other H1 perturbation responses are released for adaptation. Admit. | `{genetic: 1}`; `perturbation_responses_available`. | Translate directly. This is not controls-only or no-target-data, even if a pretrained model could make predictions without using the adaptation set. |
| [Csendes et al. benchmark](https://doi.org/10.1186/s12864-025-11600-2) ([record](../../database/records/csendesBenchmarkingFoundationCell2025.yaml)) | The three single-gene datasets and Norman held-out single/combination strata are condition-disjoint and eligible. The current Norman context pools singles and multiple combination-support categories that the paper analyzes separately. | Singles: `{genetic: 1}`. Combinations: `{genetic: 2}` with support 0/2, 1/2, or 2/2. `perturbation_responses_available`. | Keep the ordinary single-gene context. Split Norman into one single-gene context plus the separately reported combination-support contexts; keep a pooled context only for an irreducibly pooled score. |

## Stress-test findings

### 1. Reconstruction-like splits make the admission rule indispensable

The second cohort contains ten clearly ineligible current contexts:

- two random splits in ALIGNED;
- three CFM-GP cell-split contexts;
- two observed-single contexts in CRADLE-VAE;
- one seen-drug held-out-cell context in FLeCS;
- one pooled random-cell context in GPerturb;
- one Replogle random-cell context in sams-VAE.

These are not merely poorly named generalization targets. Their exact evaluated condition responses are represented in task-specific training, so relabeling them would falsely imply perturbation-response prediction. As in the first pilot, admission should remain a corpus inclusion rule rather than an `eligible` YAML flag. A migration ledger outside canonical records should identify every removed context and the primary evidence.

### 2. Target-context data remains a three-value variable

All three values remain semantically distinct:

- `no_target_context_data`: neither target controls nor target perturbation responses are available;
- `controls_only`: target controls but no target perturbation responses are available;
- `perturbation_responses_available`: at least one non-evaluated target-context perturbation response is available.

The second cohort adds no clear `no_target_context_data` example; PertDiffBench from the first cohort remains the decisive case. This confirms that the value is uncommon but necessary. CellFlow supplies the opposite stress test: one paper sweeps the number of target-donor cytokine responses, so the evaluation must split when it crosses from controls-only into response-available. Percentages or exact counts belong in provenance, not in additional controlled values.

Classification follows the task design, not model behavior. Arc competitors receive 150 H1 perturbation responses, so the task is response-available even if a particular model ignores them.

### 3. Combination-component support survives and should be explicitly scoped

annFlux, the Feng framework, scGenePT, sams-VAE, and Csendes et al. all reinforce the need to record singleton support for combinatorial targets. The long field name is justified because its scope must be unmistakable:

```yaml
target_context_combination_component_support:
  available:
    chemical: 1
```

It is absent for single-intervention contexts. It never counts the exact combination response. It counts only matching constituent singleton responses available in task-specific training/adaptation in the same target biological context, at matching relevant dose/time. Thus:

- a gene measured in RPE1 does not support a K562 gene-pair target;
- a generic pretrained embedding does not provide support;
- for a drug pair at a specified dose combination, single-drug observations at unrelated doses do not automatically count;
- 0/2, 1/2, and 2/2 support are derived displays, not separate vocabulary values.

No second-pilot case requires abandoning typed support or adding a support category. Cases with separately reported support strata must be separate Evaluation Contexts. Irreducibly pooled scores may retain one context and a list of support profiles, but must not be fabricated into disaggregated scores.

### 4. Dose and time vocabulary is sufficient, with a crucial boundary

The three ordered-axis regimes cover the observed cases:

- PerturbPFN: highest-dose `extrapolation`;
- scCBGM/Nault: intermediate-dose `interpolation`;
- annFlux and ARTEMIS: held-out interior measured-time `interpolation`;
- incomplete ordering evidence remains `position_unspecified`.

No new regime is needed. Two negative examples sharpen the rule:

- CellFlow's highest-dose figure is not dose extrapolation because the held-out compound is absent at every dose.
- FLeCS-generated trajectories are not time generalization because their trajectory coordinate is inferred/generated rather than a withheld experimental time point.

Validation documentation should therefore require evidence of another observed dose/time coordinate for the same relevant intervention and biological context before either field is populated.

### 5. Scaffold, MOA, and pretraining leakage are provenance, not task axes

The Zhang framework uses random unseen-compound, unseen-pathway/MOA, and scaffold splits. These affect how chemically difficult a compound holdout is, but every target remains one chemical intervention and target-context supervision is classified independently. The Feng and Zhao papers explicitly remove evaluation drugs from large external pretraining resources. This is strong evidence against leakage, but it does not mean `no_target_context_data` and does not alter combination support.

The prototype should preserve these facts in evidence-backed split details. It should not add controlled `generalization_target` replacements such as `unseen_scaffold`, `unseen_moa`, or `absent_from_pretraining` unless a later, separate retrieval use case demands searchable provenance. None is necessary to classify evaluation tasks for the public Atlas table.

### 6. Plural compositions remain correct, but should not rescue inadmissible pooling

The second cohort contains fewer eligible irreducibly pooled composition cases than the first. GPerturb currently pools intervention modalities, but its random-cell protocol is ineligible; the correct action is removal, not a plural composition list. Csendes et al. and the Zhang framework should be split because the source reports identifiable strata or task families. The first cohort's ReliFlow and State cases therefore remain the decisive reasons for plural `intervention_compositions` and `composition_reporting: pooled`.

This is a useful constraint: use plural compositions only for a genuinely pooled reported result that cannot be disaggregated, never to avoid creating source-supported Evaluation Contexts.

## Evaluation Context and linkage sufficiency

The current structural linkage is sufficient:

1. An Evaluation Context identifies the dataset selection, task split, supervision category, and target composition/support stratum.
2. `dataset_selections` specifies the evaluated portion of the canonical dataset within that context.
3. Atomic Protocols link to one or more Evaluation Context IDs, allowing the same metric construction to be reused across contexts.

No reviewed paper requires an Atomic Protocol to link directly to a scored Evaluation Subset. GEARS-style, annFlux, Feng, scGenePT, and Csendes support strata can be represented as separate contexts with their own selection details. CellFlow supervision sweeps can likewise split into contexts without duplicating metric definitions.

The practical migration rule is:

- split when the paper reports distinct results that users should be able to distinguish;
- retain one context when the result is irreducibly pooled;
- never manufacture stratum-specific protocol incidence from a pooled score;
- do not use one monolithic context merely because all tasks appear in one paper or one table.

## Vocabulary and schema verdict

### Controlled vocabulary changes required

None beyond the changes already proposed by the first pilot.

- Keep component kinds: `genetic`, `chemical`, `biological`.
- Keep broad `biological`; do not add `pathogen`.
- Keep exactly three `target_context_data` values.
- Keep exactly three dose/time regime values.
- Keep typed `target_context_combination_component_support`, scoped only to combinations.
- Keep plural `intervention_compositions`.

### Fields to add in the prototype

The prototype should implement only the already-agreed fields:

```yaml
intervention_compositions:
  - genetic: 2
target_context_data: perturbation_responses_available
target_context_combination_component_support:
  available:
    genetic: 1
dose_generalization: interpolation
time_generalization: position_unspecified
composition_reporting: pooled
```

The last four keys are optional and appear only when applicable. `composition_reporting: pooled` is required when a single score covers multiple listed compositions. Dose and time fields must not be populated merely because a condition has a dose or time label.

### Fields not justified

Do not add:

- an admission or eligibility flag to admitted canonical YAML;
- percentages or counts as `target_context_data` categories;
- a global intervention-seen/unseen flag;
- scaffold, MOA, or external-pretraining status as mandatory public task fields;
- a fourth `pathogen` component kind;
- latent/model trajectory time as a time-generalization regime;
- component support for single-intervention contexts.

### Validator additions

The prototype validator should enforce:

1. At least one composition with controlled keys and positive integer counts.
2. No duplicate compositions and no zero-valued component keys.
3. `composition_reporting: pooled` when a score intentionally covers multiple compositions.
4. `target_context_data` is exactly one of the three controlled values.
5. Combination support is absent for all single-intervention contexts.
6. Available support counts do not exceed the target composition and use only kinds present in it.
7. Dose/time regimes use only the three controlled values.
8. Every populated dose/time regime cites evidence for another experimental coordinate of the same relevant intervention/context.
9. Separately reported support or supervision strata use separate context IDs.
10. Every excluded old context appears in a migration ledger with source-backed rationale.

## Comparison with the first pilot

### Decisions strengthened

- **Admission is a rule, not metadata.** The number of clear removals rises from 4 of 71 current contexts in the first cohort to 14 of 127 across both cohorts.
- **Three target-context categories are sufficient.** The second cohort supplies more controls-only and response-available cases without adding a fourth value; the first cohort's rare no-target-data case remains valid.
- **Broad `biological` is workable.** scGen and trVAE add helminth and bacterial infection to the cytokine/signaling examples.
- **Typed combination support is necessary.** Five additional papers depend on 0/2, 1/2, or 2/2 singleton support.
- **Reported strata must become contexts.** The second cohort repeats this need for combination support and for CellFlow's target-context supervision sweep.
- **Dose/time needs only three regimes.** Interior and boundary holdouts fit interpolation/extrapolation; unresolved ordering fits `position_unspecified`.
- **Current linkage is sufficient.** The additional split-heavy papers can all use contexts plus `dataset_selections` and shared Atomic Protocol links.

### Decisions refined

- Name the support field `target_context_combination_component_support`, not the more ambiguous `component_support` used in the first report.
- State explicitly that dose/time fields require measured experimental coordinates; generated trajectories do not qualify.
- Treat scaffold/MOA and pretraining-exclusion facts as evidence-backed split provenance rather than mandatory task taxonomy.
- Do not let plural compositions become a repair for inadmissible or unnecessarily monolithic contexts.

### Decisions overturned

None. No second-cohort case falsifies the three intervention families, three target-context values, typed support, ordered-axis vocabulary, or context-level stratification. The first report's conditional-go recommendation can now advance to a non-destructive schema prototype.

## Go/no-go recommendation

**Go for a non-destructive prototype; no-go for immediate production migration.**

Implement the proposed fields in a sandbox or migration branch, without rewriting canonical YAML. Recurate the combined 40-paper sample into a parallel representation and require it to pass validation. The acceptance set should include:

- ALIGNED or CFM-GP for admission removals;
- CellFlow for a target-context supervision sweep;
- the Feng framework or scGenePT for support strata;
- PerturbPFN and scCBGM for dose extrapolation/interpolation;
- annFlux or ARTEMIS for measured-time interpolation;
- FLeCS for rejection of latent trajectory time;
- the Zhang and Zhao frameworks for scaffold/MOA and pretraining-leakage provenance;
- ReliFlow from the first pilot for irreducibly pooled plural compositions;
- unified perturbational modeling from the first pilot for typed cross-kind support;
- PertDiffBench from the first pilot for `no_target_context_data`.

Proceed to corpus-wide curation only if the parallel prototype represents those cases without free-text semantic escape hatches and produces an auditable old-context-to-new-context/exclusion mapping.

## Primary-source index

The paper-level links in the audit table are the primary sources used for task semantics. Immutable source support is recorded in each linked Atlas record as a source URL, document hash, line range, excerpt, and interpretation; code-dependent claims additionally cite repository commit permalinks. Especially decisive source-backed claims include:

- ALIGNED's explicit distinction between Norman unseen conditions and random Dixit/Adamson splits;
- CellFlow's donor/cytokine supervision sweeps and all-dose unseen-drug split;
- the Feng framework's both/one/neither constituent-drug strata;
- FLeCS's separate seen-drug cell holdout and unseen-drug evaluation;
- PerturbPFN's withheld highest-dose design;
- scCBGM's intermediate-dose holdout;
- Arc's release of 150 H1 training perturbations and 100 held-out targets;
- Csendes et al.'s separately analyzed single-gene and combination-support categories.
