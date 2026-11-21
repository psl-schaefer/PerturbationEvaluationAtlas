# Remaining task-taxonomy review audit

Date: 2026-11-21
Scope: all 22 `action: review` entries in `database/task_taxonomy_migration_ledger.yaml`
Ledger source revision: `6f6e858097c0d8135d27c609040906d73d35ce55`
Decision rule: an evaluated exact perturbation-response condition must be absent from task-specific training, adaptation, and model-selection data. Controls-only target contexts and condition-disjoint perturbation/context holdouts qualify. Random cell or replicate splits from an observed exact response do not. Use of the exact response for validation or early stopping counts as exposure.

## Audit method

The primary scholarly documents already held in LiteratureDB were used as the authoritative sources. No web fallback was needed. The audit checked the experimental split, not merely prose claims such as “OOD,” “unseen,” or “generalization.” Dataset names in the legacy mixed panels were also checked against the experiments actually reported in the source.

`target_context_data` is assigned as follows:

- `controls_only`: the evaluated target context contributes only untreated/control cells to fitting or inference setup;
- `perturbation_responses_available`: the evaluated context contains other perturbation responses, but the exact evaluated condition is absent;
- no admissible context is created when the source does not establish a condition-disjoint split.

Proposed IDs below are migration recommendations, not edits made by this audit.

## Terminal decision table

| Ledger review | Decision | Replacement contexts / reason |
|---|---|---|
| `baiPertAdaptUnlockingSinglecell2026/reported_response_panel` | **Admit; split** | Norman unseen conditions; pooled unseen single-gene conditions across the six single-gene screens |
| `dcm/replogle_four_cell_lines_conditional` | **Exclude** | The paper states that held-out labels are supported, but does not establish that the reported table used such a label split |
| `dcm/replogle_k562_conditional` | **Exclude** | Neither the processed K562 artifact nor a condition-level label split for the reported result is documented |
| `difrancescoDifferentiableRetrievalAugmentedGeneration2026/reported_response_panel` | **Admit; split** | Replogle-Nadig cross-cell-type, Replogle-Nadig cross-perturbation, and Norman cross-perturbation |
| `doPredictingSinglecellResponses2026/reported_response_panel` | **Admit; split** | Adamson, Replogle RPE1, and Norman perturbation-level test splits |
| `driessenModelingChimericAntigen2026/reported_response_panel` | **Admit narrowly** | Leave-one-CAR-variant-out/OOD CAR task only; exclude IID cell split |
| `hePredictingCellspecificGene2025/reported_response_panel` | **Admit task; replace protocols** | Controls-only KO-impact prediction qualifies, but the existing direct-response metric interpretations do not |
| `liControlAnchoredResidualFlow2026/reported_response_panel` | **Admit; split** | Norman strict gene holdout and ComboSciPlex held-out drug-pair task |
| `liGeneralizableFrameworkMultiCondition2026/reported_response_panel` | **Admit narrowly** | Kang IFN-beta leave-one-cell-type-out only |
| `liuEvaluatingFoundationModels2025/k562_model_native_in_silico_perturbation` | **Exclude** | One shared context mixes zero-shot foundation models with GEARS trained on K562 responses |
| `liuScRGPPredictionSinglecell2025/reported_response_panel` | **Admit; split** | Unseen single genes, held-out Norman combinations, and K562/RPE1 cross-cell-line transfer |
| `luoForecastingCellState2026/reported_response_panel` | **Admit; replace dataset panel** | Tahoe unseen-cell-line and unseen-drug tasks |
| `nenerTRAILBLAZERGenerativeMulticellular2026/reported_response_panel` | **Admit narrowly** | Parse PBMC held-out-donor task; exclude treatment holdout that uses the exact response for validation/model selection |
| `pengUnbalancedPerturbationDynamics2026/reported_response_panel` | **Admit; split** | Genetic unseen-condition, SciPlex held-out-drug, and cytokine held-out-condition tasks |
| `shankarCSTATEPredictingCellular2026/reported_response_panel` | **Exclude** | The paper references a STATE split but does not document a model-independent condition-disjoint split sufficiently to curate it |
| `vermaSpectralAdaptiveRepositioning2026/reported_response_panel` | **Admit; replace dataset panel** | Norman additive/held-out combinations, ComboSciPlex, and Parse PBMC benchmark splits |
| `wangWFRMFMOneStepInference2026/reported_response_panel` | **Admit narrowly; replace dataset panel** | Synthetic 5,000-condition perturbation holdout only; legacy real datasets are time-course tasks, not the paper's perturbation benchmark |
| `wuCoupleVAECoupledVariational2025/reported_response_panel` | **Admit narrowly; replace dataset panel** | Hagai cross-species LPS task only; exclude COVID/PBMC IID cell splits |
| `yangMRFlowMechanismStructuredResidual2026/reported_response_panel` | **Admit; split** | Dataset-wise condition-level 80/20 holdouts for the reported genetic and chemical benchmarks |
| `youCorrelationalLagrangianSchrodinger2024/reported_response_panel` | **Admit narrowly** | SciPlex intermediate-dose holdout; exclude unrelated developmental time-course context from this response panel |
| `zengBaiZeMultiViewDynamic2026/reported_response_panel` | **Admit only qualifying arms** | Adamson held-out perturbations, Norman held-out combinations, SciPlex unseen-drug, and SciPlex held-out-cell-line arms |
| `zhangPredictingTranscriptionalInteractions2026/reported_response_panel` | **Admit; split** | Five pair-intervention screens and A375 drug-gene transfer |

Outcome: **18 admitted review entries and 4 excluded review entries**. The four exclusions comprise both DCM entries, the Liu foundation-model benchmark entry, and CSTATE. No `still unresolved` ledger action is needed.

## Detailed decisions

### 1. PertAdapt — admit and split

**Primary source:** LiteratureDB `lit_01M7MAQCQWYPCHMRCED4MNGW02`, document `deb36e…`, experiment setup around lines 116–124 and single-gene interpretation around line 178.

The paper reserves 25% of perturbation conditions for test and assigns every cell from one condition exclusively to train/validation or test. It also states that a held-out single-gene target is never perturbed in training. That is a condition-disjoint split, not a random cell split.

Recommended contexts:

```yaml
- id: norman_unseen_conditions
  datasets: [norman2019]
  intervention_compositions: [{genetic: 1}, {genetic: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "25% of perturbation conditions held out; all cells from a condition remain in one partition."
- id: six_single_gene_screens_unseen_targets
  datasets:
    - replogle2022_rpe1_essential
    - replogle2022_k562_essential
    - adamson2016
    - dixit2016
    - nadig2025_hepg2
    - nadig2025_jurkat
  intervention_compositions: [{genetic: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Held-out target genes are never perturbed in task training; condition-level 75/25 train-validation/test construction."
```

The reported MSE and Pearson response metrics may remain attached to the qualifying contexts.

### 2–3. DCM — exclude both reviews

**Primary source:** LiteratureDB `lit_01M5Y5BQYYYQ5WX7DWVGWTTGMC`, document `45392d…`, model/generalization description around lines 130–146.

The paper explains that the architecture *can* generalize to held-out perturbation labels and reports full Replogle four-line and K562 results. It does not state which perturbation labels, if any, were excluded when fitting the models underlying those tables. The K562 processed artifact is also not exposed sufficiently to reconstruct the source screen and split. A capability claim is not split provenance.

Terminal actions:

- `replogle_four_cell_lines_conditional`: **exclude** — no reported condition-level label split.
- `replogle_k562_conditional`: **exclude** — no processed-artifact identity and no reported condition-level label split.

No protocols should inherit eligibility through these contexts.

### 4. PT-RAG — admit three tasks and correct the panel

**Primary source:** LiteratureDB `lit_01M7MAQCS8F4QPP084HC9FBWX0`, document `ae70a7…`, task definitions around lines 153, 215, 232, and 242.

The source reports: (i) cross-cell-type Replogle-Nadig evaluation in which each target cell type exposes roughly two thirds of perturbations for few-shot training while the remaining conditions are validation/test; (ii) cross-perturbation splits with perturbations assigned to train/validation/test; and (iii) a Norman single-gene split of 32 train, 10 validation, and 63 test perturbations. Exact evaluated conditions are absent from task fitting.

```yaml
- id: replogle_nadig_cross_cell_type
  datasets: [replogle_nadig_four_cell_lines]
  intervention_compositions: [{genetic: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "For each held-out cell type, approximately two thirds of target-context perturbations are few-shot training conditions; the remaining perturbation conditions form validation/test."
- id: replogle_nadig_cross_perturbation
  datasets: [replogle_nadig_four_cell_lines]
  intervention_compositions: [{genetic: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Perturbation identities are assigned disjointly to train, validation, and test across the four cell lines."
- id: norman_cross_perturbation
  datasets: [norman2019]
  intervention_compositions: [{genetic: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "105 single-gene conditions split as 32 train, 10 validation, and 63 test."
```

Remove `arc_virtual_cell_challenge_2026` from this source record; it is not the PT-RAG benchmark described by the primary paper. Reclassify the reported Spearman protocol as **DEG-restricted Spearman**, not all-gene Spearman. Pearson, PCA-MSE, Wasserstein, and energy-distance protocols remain only where their paper tables establish the relevant task.

### 5. Do et al. — admit perturbation-level holdouts

**Primary source:** LiteratureDB `lit_01M7MAQCSYKB45TH6J72K5CS4N`, document `bf5a07…`, dataset and split descriptions around lines 142, 164, and 212.

The source randomly assigns *perturbation identities*, not cells, to train/validation/test and scores test perturbations. Its genetic-interaction task reserves double perturbations for test. The Replogle benchmark is RPE1, not the K562 essential-screen dataset in the legacy panel.

```yaml
- id: adamson_unseen_perturbations
  datasets: [adamson2016]
  intervention_compositions: [{genetic: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Perturbation-identity train/validation/test split; test conditions are absent from fitting."
- id: replogle_rpe1_unseen_perturbations
  datasets: [replogle2022_rpe1_essential]
  intervention_compositions: [{genetic: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Perturbation-identity train/validation/test split; test conditions are absent from fitting."
- id: norman_unseen_perturbations_and_interactions
  datasets: [norman2019]
  intervention_compositions: [{genetic: 1}, {genetic: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "Condition-level holdout; the genetic-interaction evaluation reserves double-perturbation responses for test."
```

The paper's Pearson, MSE, MMD, and Wasserstein metrics may remain on the source-supported tasks.

### 6. CAROT — admit only the CAR-variant OOD task

**Primary source:** LiteratureDB `lit_01M7MAQCWVXMG6BCN56W81NYPV`, document `36ed1f…`, split description around lines 66, 95, and 104.

The paper distinguishes an IID 80/20 cell split from OOD evaluation. The IID split is ineligible because the exact response is observed during training. The leave-one-CAR-variant-out/OOD arm is eligible: all cells for a held-out CAR construct are excluded from fitting.

```yaml
- id: car_variant_ood
  datasets: [driessen2026_car_tcell]  # dataset record must be added/reconciled
  intervention_compositions: [{genetic: 1}]
  target_context_data: controls_only
  split_provenance: "Leave one CAR variant out; every response cell carrying the held-out construct is reserved for evaluation."
```

R2 and MMD are eligible only for the OOD results. Do not curate the IID results as a separate task.

### 7. DKO — admit the controls-only task, but replace the protocol interpretation

**Primary source:** LiteratureDB `lit_01M7MAQD05MDRQ3T5V25WNT6X9`, document `e09267…`, task description around lines 66–71, 177, and evaluation around line 224.

The model is trained from control-cell expression and gene information; perturbed transcriptomes are evaluation ground truth. Therefore the task itself is controls-only and qualifies.

```yaml
- id: k562_controls_only_ko_impact
  datasets: [replogle2022_k562_gwps]
  intervention_compositions: [{genetic: 1}]
  target_context_data: controls_only
  split_provenance: "Task fitting uses control cells and gene covariates; KO response profiles are held out as evaluation ground truth."
```

However, the legacy protocols must not be retained as ordinary post-perturbation response metrics:

- the paper's expression Spearman is a **control reconstruction** score;
- AUROC/accuracy and the perturbation-facing rank correlations evaluate predicted **KO-impact scalar rankings/classes**, not a predicted post-perturbation expression vector.

Accordingly, exclude the legacy Spearman/AUROC/accuracy protocols from the direct-response protocol universe. They may be recaptured later under a dedicated KO-impact/target-prioritization object.

### 8. Control-Anchored Residual Flow / GeneGeoFlow — admit two source-supported tasks

**Primary source:** LiteratureDB `lit_01M7MAQD0XSWNYX9GJAJ6HW1ER`, document `33daac…`, split definition around lines 45, 477, and Norman setup around lines 24 and 477.

The paper explicitly requires disjoint train/test perturbation sets. Norman uses strict gene holdout: every condition containing one of 12 held-out genes is test. ComboSciPlex uses a fixed 24-train/7-test compound partition and evaluates five held-out drug pairs.

```yaml
- id: norman_strict_gene_holdout
  datasets: [norman2019]
  intervention_compositions: [{genetic: 1}, {genetic: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "Twelve genes are held out; every single or combination condition containing a held-out gene is excluded from fitting."
- id: combosciplex_fixed_pair_holdout
  datasets: [lotfollahi2023_sciplex_combo]
  intervention_compositions: [{chemical: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "Fixed 24-train/7-test compound partition; five test drug-pair conditions evaluated without their exact responses in training."
```

Remove Replogle K562, SciPlex3 monotherapy, and Jiang PBMC dosage-combination datasets from this record unless separate paper evidence is added. MSE, MAE, Pearson, cosine, and MMD may remain for the source-supported tables.

### 9. SAVE — admit only Kang IFN-beta leave-one-cell-type-out

**Primary source:** LiteratureDB `lit_01M7MAQD48ARRQZ5X5FCTV7MPD`, document `f9e7bb…`, PBMC experiment around lines 459–463.

The qualifying task holds out one PBMC cell type, trains on other cell types, and predicts the stimulated response from the held-out cell type's control cells.

```yaml
- id: kang_ifnb_leave_one_cell_type_out
  datasets: [kang2018_pbmc_ifnb]
  intervention_compositions: [{biological: 1}]
  target_context_data: controls_only
  split_provenance: "Leave one cell type out; stimulated cells from the target type are absent from fitting while target-type control cells provide the input population."
```

Remove `jiang2026_pbmc_drug_dosage_combinations`; it is not the paper's response-prediction experiment. Pearson, MSE, and R2 are explicitly tied to the PBMC task. The legacy MMD, Wasserstein, and KL evidence is not established for this task by the primary source and should be excluded from this record.

### 10. Liu foundation-model benchmark — exclude

**Primary source:** LiteratureDB `lit_01M5Y5BQYZ9YZ105143DEW5VPN`, document `4ce24a…`.

Geneformer and scGPT are evaluated with zero-shot in-silico perturbation procedures, whereas GEARS is trained on K562 perturbation-response data. The same reported panel therefore does not instantiate one shared exposure regime or one model-independent condition-disjoint task. Splitting the record by model would turn the protocol comparison into comparisons across different tasks.

Terminal action: exclude `k562_model_native_in_silico_perturbation` from this task taxonomy. This does not question the paper's scientific analysis; it prevents its heterogeneous model-native experiment from being counted as one common response-prediction protocol.

### 11. scRGP — admit unseen-gene, unseen-combination, and cross-cell-line tasks

**Primary source:** LiteratureDB `lit_01M7MAQD647QP201JVENE8C0BZ`, document `ff1499…`, split descriptions around lines 35, 50, 64–67, and 153.

The paper splits by perturbed genes (8:1:1 train/validation/test), reports Norman 0/2, 1/2, and 2/2 combination settings in which the exact double response is held out, and evaluates K562-to-RPE1 and RPE1-to-K562 transfer.

```yaml
- id: pooled_unseen_single_gene
  datasets: [adamson2016, dixit2016, replogle2022_k562_essential, replogle2022_rpe1_essential]
  intervention_compositions: [{genetic: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Perturbed genes split 8:1:1 into train, validation, and test."
- id: norman_heldout_double_conditions
  datasets: [norman2019]
  intervention_compositions: [{genetic: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "Exact double-perturbation responses held out in 0/2, 1/2, and 2/2 component-support settings."
- id: replogle_k562_rpe1_cross_cell_line
  datasets: [replogle2022_k562_essential, replogle2022_rpe1_essential]
  intervention_compositions: [{genetic: 1}]
  target_context_data: controls_only
  split_provenance: "Train on one cell line and evaluate response prediction in the other cell line from its control context."
```

Remove `mcfarland2020_mixseq`; it is not part of the reported scRGP benchmark. Pearson and MSE remain.

### 12. CellTempo — admit Tahoe unseen-context and unseen-drug tasks

**Primary source:** LiteratureDB `lit_01M7MAQD74CSK3ET9W5BKGMDWB`, document `c837ec…`, held-out task description around line 446.

The paper defines two disjoint Tahoe tests: cell lines absent from training with known drugs, and drug identities absent from training with known cell lines.

```yaml
- id: tahoe_unseen_cell_line
  datasets: [tahoe100m]
  intervention_compositions: [{chemical: 1}]
  target_context_data: controls_only
  split_provenance: "Held-out cell lines are absent from task training; evaluated compounds are known from other cell lines."
- id: tahoe_unseen_drug
  datasets: [tahoe100m]
  intervention_compositions: [{chemical: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Held-out drug identities are absent from task training; evaluated cell lines contain other drug responses."
```

Remove Schiebinger reprogramming and Kang IFN-beta from this response panel. The paper's rank-based response metric is a **DEG fold-change Spearman** construction and must not be represented as all-gene Spearman. Other legacy metric anchors should remain only if their exact task association is preserved by the existing metric evidence.

### 13. TRAILBLAZER — admit held-out donors; exclude response-exposed treatment validation

**Primary source:** LiteratureDB `lit_01M7MAQD8GZX5S87PSK7PCTWEV`, document `10b4e9…`, donor benchmark around lines 43, 57, and 385–388; treatment holdout/model selection around lines 408–413.

The donor benchmark trains on nine donors and evaluates three unseen donors. Their treated responses are absent from fitting, while matched donor controls provide the target-context input. This qualifies. In contrast, the nominal held-out-treatment experiment uses the held-out treatment response as a validation loss until plateau; under the frozen rule, that exact response is exposed for model selection and does not qualify.

```yaml
- id: parse_pbmc_heldout_donors
  datasets: [parse2024_pbmc_cytokines]
  intervention_compositions: [{biological: 1}]
  target_context_data: controls_only
  split_provenance: "Nine donors train; three donors are wholly held out for evaluation, with donor-matched controls used as inputs."
```

Replace the provisional `trailblazer2026_multicellular` identifier with the canonical Parse PBMC cytokine dataset. Energy distance remains for the held-out-donor task. Do not admit the held-out-treatment or few-shot-treatment result as condition-disjoint.

### 14. U-Pert — admit three task families; remove unsupported common-DEG protocol

**Primary source:** LiteratureDB `lit_01M7MAQDAJDTF11XWZ6YHD2576`, document `117833…`, genetic task around lines 68–78 and 225, SciPlex task around line 227, cytokine task around line 229.

The paper explicitly evaluates unseen genetic perturbation conditions, a held-out-drug SciPlex split, and held-out cytokines in seen donors with donor-matched controls.

```yaml
- id: genetic_unseen_conditions
  datasets: [norman2019, adamson2016, replogle2022_k562_essential]
  intervention_compositions: [{genetic: 1}, {genetic: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "Perturbation-condition holdout; evaluation conditions are unseen during task fitting."
- id: sciplex3_heldout_drugs
  datasets: [srivatsan2020_sciplex3]
  intervention_compositions: [{chemical: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Drug identities held out across compound–cell-line–dose–time prediction targets."
- id: pbmc_heldout_cytokines_seen_donors
  datasets: [parse2024_pbmc_cytokines]
  intervention_compositions: [{biological: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Cytokine identities held out while donors are seen; donor-matched controls provide source populations."
```

The expression, distribution, mass, and composition metrics explicitly reported for these tasks may remain. `common_degs` lacks primary-source support in the available full text and must be excluded rather than treated as a fixed-top-k DEG protocol. Replace legacy `cui2024_immune_dictionary` with the source-reported Parse PBMC cytokine dataset.

### 15. CSTATE — exclude conservatively

**Primary source:** LiteratureDB `lit_01M7MAQDCN60CRJD2AQA9SY03V`, document `4eb248…`, benchmark statement around line 399.

The paper says that Tahoe chemical and Parse PBMC evaluations use the STATE split and a small training fraction, but it does not give the condition identities, partition logic, or enough information to establish that every evaluated exact response is absent from training/adaptation/model selection. A reference to another benchmark's split is not sufficient provenance for a canonical task unless the exact inherited asset/version is pinned.

Terminal action: exclude the review entry and its KL protocol from the executable response-task universe. It can be recurred if a pinned split asset or a source passage with exact partition semantics is added.

### 16. SPEAR — admit the actual benchmark tasks and correct metric semantics

**Primary source:** LiteratureDB `lit_01M7MAQDKNW0EF7R9XA6C5K6P8`, document `2ce588…`, benchmark/task description around lines 109–111 and graph construction around line 420.

SPEAR uses source benchmark splits for Norman additive/held-out combinations, ComboSciPlex, and Parse PBMC. The exact test conditions are absent from fitting; the training graph is constructed from training conditions only.

```yaml
- id: norman_additive_and_heldout_combinations
  datasets: [norman2019]
  intervention_compositions: [{genetic: 1}, {genetic: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "Source benchmark's additive/component-support split; exact held-out combination responses excluded from fitting."
- id: combosciplex_heldout_pairs
  datasets: [lotfollahi2023_sciplex_combo]
  intervention_compositions: [{chemical: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "Source benchmark's fixed held-out drug-pair split."
- id: parse_pbmc_condition_context_holdout
  datasets: [parse2024_pbmc_cytokines]
  intervention_compositions: [{biological: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Source benchmark's fixed cytokine/context holdout; graph and model fitted on training conditions only."
```

Remove Arc VCC, Replogle K562 essential, and SciPlex3 monotherapy from the legacy panel unless separate source evidence is supplied. Reclassify Spearman as **DEG log-fold-change Spearman**, not all-gene Spearman. Retain the remaining reported profile/distribution metrics only on the table in which each is reported.

### 17. WFR-MFM — admit only the synthetic unseen-condition perturbation task

**Primary source:** LiteratureDB `lit_01M7MAQDP1C6T30CXP96Z0D3ZK`, document `d26ed4…`, perturbation benchmark around lines 375–380 and construction around lines 1140–1158.

The perturbation experiment generates 5,100 conditions, assigns 100 to training, and reserves 5,000 unseen conditions for evaluation. This is condition-disjoint. The real EMT/EB/CITE/Mouse experiments are held-out-time dynamics, and the legacy Schiebinger/Jiang dataset panel does not describe the perturbation experiment.

```yaml
- id: synthetic_unseen_parameter_conditions
  datasets: [wfr_mfm_synthetic_perturbations]  # add a dataset record before migration
  intervention_compositions: [{biological: 3}]
  target_context_data: controls_only
  split_provenance: "5,100 parameter-triplet conditions generated; 100 train and 5,000 disjoint test conditions."
```

Here `{biological: 3}` denotes the three jointly varied mechanistic parameters (two transcription-rate parameters and one apoptosis-rate parameter); the dataset record should make that synthetic semantics explicit. Keep Wasserstein only for this perturbation task. Remove `schiebinger_reprogramming` and `jiang2026_pbmc_drug_dosage_combinations` from this record.

### 18. CoupleVAE — admit only cross-species LPS prediction

**Primary source:** LiteratureDB `lit_01M7MAQDVN0HCJP5T0ZZT8XGWE`, document `01e705…`, IID experiments around lines 41 and 54, and cross-species setup around lines 67–83 and 283.

The COVID and PBMC experiments use IID cell splits within an already observed exact response and are ineligible. The Hagai LPS6 cross-species experiment excludes the target species' LPS response while using its controls and LPS responses from other species. Both the leave-one-species condition model and source-species-to-target-species transfer satisfy the rule.

```yaml
- id: hagai_lps_cross_species
  datasets: [hagai2018_cross_species_lps]
  intervention_compositions: [{biological: 1}]
  target_context_data: controls_only
  split_provenance: "Target-species LPS response is absent from fitting; target-species controls and control/LPS cells from other species provide the source information."
```

Replace the legacy Adamson/Dixit/Kang/SciPlex/Papalexi dataset panel. Squared Pearson/R2 on mean expression is supported for the cross-species experiment. MMD and KL are not reported task metrics in the primary source and should be excluded. DEG overlap is reported but was not represented in the legacy evidence list.

### 19. MRFlow — admit dataset-wise condition-level holdouts

**Primary source:** LiteratureDB `lit_01M7MAQDWP4NXBV91NTPJQVTJ8`, document `2914bf…`, split description around lines 438–456 and dataset Table C.1.

MRFlow holds out 20% of condition identities. A condition includes perturbation identity together with dose and context where relevant, so the exact evaluation tuple is absent from fitting.

```yaml
- id: genetic_condition_holdouts
  datasets: [norman2019, replogle2022_rpe1_essential, adamson2016, dixit2016]
  intervention_compositions: [{genetic: 1}, {genetic: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "Dataset-wise 80/20 split over complete condition identities."
- id: chemical_condition_holdouts
  datasets: [srivatsan2020_sciplex3, mcfarland2020_mixseq, lotfollahi2023_sciplex_combo]
  intervention_compositions: [{chemical: 1}, {chemical: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "Dataset-wise 80/20 split over complete compound/dose/context condition identities."
```

The paper also uses an Aissa drug-response dataset; it should be added only after a dataset catalog identity is reconciled. The legacy record incorrectly names Replogle K562 rather than RPE1 and includes Schiebinger reprogramming, which is not in the MRFlow perturbation table. Pearson, MSE, cosine, Wasserstein, energy, and NLL may remain where explicitly reported.

### 20. CLSB — admit SciPlex intermediate-dose holdout

**Primary source:** LiteratureDB `lit_01M7MAQDXRYXNFMC2C20537CGB`, document `537e29…`, Section 4.2 around lines 313 and 328–336.

For each chemical context, CLSB treats dose as pseudo-time, fits on untreated `t0` and terminal 10 µM `t4`, and reserves 10 nM, 100 nM, and 1 µM (`t1–t3`) for evaluation. The exact drug–cell-line–dose responses are absent from fitting even though another dose of the same drug is observed.

```yaml
- id: sciplex3_intermediate_dose_holdout
  datasets: [srivatsan2020_sciplex3]
  intervention_compositions: [{chemical: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Train on untreated and 10 µM terminal responses; evaluate held-out 10 nM, 100 nM, and 1 µM condition tuples."
```

The reported protocol is per-gene Wasserstein distance with mean and median reductions. Pearson is not the chemical-task metric in this source and should be excluded from this record. Schiebinger reprogramming is a developmental dynamics experiment, not part of this perturbation-response context.

### 21. BaiZe — admit qualifying arms; exclude response-exposed arms

**Primary source:** LiteratureDB `lit_01M7MAQE1RTFKECTNXH7RQEDK7`, document `cf0177…`, Adamson/Norman/SciPlex settings around lines 65, 84, and 104; cross-species and few-shot settings around lines 143 and 311; HIF1A adaptation around line 185; state holdout around lines 297–303.

The primary source contains both qualifying and nonqualifying experiments. The qualifying legacy-relevant arms are:

```yaml
- id: adamson_heldout_perturbations
  datasets: [adamson2016]
  intervention_compositions: [{genetic: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Perturbation identities held out from fitting."
- id: norman_heldout_combinations
  datasets: [norman2019]
  intervention_compositions: [{genetic: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "Exact double-perturbation combinations held out from fitting."
- id: sciplex3_unseen_drugs
  datasets: [srivatsan2020_sciplex3]
  intervention_compositions: [{chemical: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Drug identities held out; target cell lines contain responses to other compounds."
- id: sciplex3_heldout_cell_lines
  datasets: [srivatsan2020_sciplex3]
  intervention_compositions: [{chemical: 1}]
  target_context_data: controls_only
  split_provenance: "K562 or A549 response context held out; target-context controls provide the initial state."
```

Exclude random/IID SciPlex splits. Exclude target-species few-shot and HIF1A adaptation arms because response cells from the same exact condition enter adaptation before evaluation; a held-out-cell subset does not restore condition-disjointness. Zero-shot cross-species and embryo state-holdout arms appear condition-disjoint, but they require dataset-catalog reconciliation before adding contexts and are not needed to resolve the legacy five-dataset panel. Remove Replogle K562 and Dixit unless separate paper evidence is added. Pearson, MSE, and MAE may remain only on qualifying arms with source tables.

### 22. GrnPFN — admit pair holdouts and A375 drug-gene transfer

**Primary source:** LiteratureDB `lit_01M7MAQE45TJRQX6N8E36GRWT4`, document `9dd1db…`, pair split around lines 142–158 and A375 transfer around lines 111–113.

Pair interventions are assigned to five folds, so a test pair response is absent from fitting even when one or both component interventions occur in other pairs. The A375 drug-gene transfer arm also predicts held-out pair conditions.

```yaml
- id: five_combination_screen_pair_holdouts
  datasets: [grnpfn_combination_screens]
  intervention_compositions: [{genetic: 2}, {chemical: 2}]
  target_context_data: perturbation_responses_available
  split_provenance: "Pair conditions are assigned to five disjoint folds; test-pair responses are absent from fitting."
- id: a375_drug_gene_transfer
  datasets: [grnpfn_a375_drug_gene]  # add/reconcile constituent dataset record
  intervention_compositions: [{genetic: 1, chemical: 1}]
  target_context_data: perturbation_responses_available
  split_provenance: "Drug–gene pair responses are evaluated in held-out transfer folds; single-component and other-pair responses remain available."
```

Cosine similarity remains attached to these pair-level response tasks. The grouped `grnpfn_combination_screens` dataset should eventually be decomposed into its two genetic and three chemical constituent screens, but that catalog normalization does not alter task eligibility.

## Required protocol migrations

The task audit changes protocol eligibility or meaning in the following records:

| Record | Required protocol action |
|---|---|
| PT-RAG | Reclassify Spearman as DEG-restricted; remove Arc VCC association |
| CAROT | Keep R2/MMD only for OOD CAR-variant results; exclude IID-cell-split results |
| DKO | Remove Spearman/AUROC/accuracy from direct-response protocols; recurate as control reconstruction and KO-impact ranking if those objects enter scope |
| GeneGeoFlow | Limit MSE/MAE/Pearson/cosine/MMD to Norman and ComboSciPlex source-supported tasks |
| SAVE | Keep Pearson/MSE/R2 for Kang leave-one-cell-type-out; remove MMD/Wasserstein/KL from this record |
| Liu FM benchmark | Exclude every protocol through this mixed-exposure context |
| CellTempo | Reclassify response Spearman as DEG fold-change Spearman; remove Schiebinger/Kang task associations |
| TRAILBLAZER | Keep energy distance only for held-out donors; exclude response-exposed held-out-treatment analysis |
| U-Pert | Exclude `common_degs`; retain other metrics only for their reported task/table |
| CSTATE | Exclude KL through this insufficiently specified context |
| SPEAR | Reclassify Spearman as DEG log-fold-change Spearman; replace legacy dataset associations |
| WFR-MFM | Keep Wasserstein only for the synthetic unseen-condition perturbation benchmark |
| CoupleVAE | Keep squared Pearson/R2 for Hagai cross-species; exclude MMD/KL; optionally add reported top-100 DEG overlap in a separate metric curation |
| MRFlow | Replace K562 with RPE1 and remove Schiebinger; otherwise retain source-reported metrics |
| CLSB | Keep per-gene Wasserstein with mean/median reductions; remove Pearson from the chemical task |
| BaiZe | Attach Pearson/MSE/MAE only to qualifying arms; exclude IID, few-shot target-response, and HIF1A adaptation results |

## Dataset/catalog follow-up

The following dataset identities need catalog work but do not change the terminal task decisions:

- add/reconcile `driessen2026_car_tcell`;
- add a clearly synthetic `wfr_mfm_synthetic_perturbations` record and confirm whether `{biological: 3}` is the desired ontology representation for its parameter triplet;
- identify the Aissa dataset used by MRFlow before adding it;
- add/reconcile `grnpfn_a375_drug_gene` and eventually decompose `grnpfn_combination_screens`;
- optionally curate BaiZe's embryo and zero-shot cross-species datasets as additional qualifying contexts.

These are catalog completeness issues, not reasons to retain `action: review`.

## Migration conclusion

All 22 ledger reviews can be made terminal now:

- use `replace` or `split` for the 18 admitted entries, with the exact contexts above;
- use `exclude` for both DCM entries, the Liu mixed-exposure benchmark, and CSTATE;
- do not leave any entry as `review` or `still unresolved`;
- migrate protocol associations only after applying the reclassifications and exclusions in this report.

No canonical Atlas record, migration plan, generated artifact, or git state was modified during this audit.
