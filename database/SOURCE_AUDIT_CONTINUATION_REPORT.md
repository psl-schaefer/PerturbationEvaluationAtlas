# Primary-Source Audit Checkpoint & Continuation Report

**Checkpoint date:** 2026-12-02  
**Audit standard:** `database/SOURCE_AUDIT_STANDARD.md`  
**Schema & domain standards:** `database/SCHEMA.md`, `CONTEXT.md`  
**Checkpoint entity ledger:** `database/audit_outputs/source_audit_checkpoint_ledger.csv` (`3,667` rows covering all `105` gate-passed records)

---

## 1. Executive Summary

This checkpoint commits the completed primary-source audit work through Wave 1 (`M01`–`M04`) and partial Wave 2 (`M05`–`M08`), together with synchronized database builds, evidence verifications, semantic/discrepancy audits, public web exports, and unit tests. The audit was intentionally paused before Wave 3 (`M09`–`M12`) and final integration (`M13`).

### Coverage Breakdown (`280` Total Atlas Records)

| Status Tier | Milestones / Sub-Batches | Records | Share | Verification State |
|---|---|---:|---:|---|
| **Fully Completed & Gate-PASSED** | `M01` (19), `M02` (8), `M03` (16), `M04` (26), `M05_B1`–`B5` (20), `M06_B3` (5), `M06_B4` (4), `M06_B5` (4), `M07_B1` (3) | **105** | 37.5% | Primary paper/supplement + pinned code audited; fixes applied; Reviewer `APPROVE`, Challenger `PASS/CONFIRM`, Forensic Auditor `CLEAN`; logged in `database/audit_outputs/source_audit_checkpoint_ledger.csv` (`3,667` entities: `2,993` `verified`, `674` `unresolved_source_limitation`) |
| **Partially Audited (Edits Committed, Awaiting Final Gate)** | `M06_B1`–`B2` (8), `M07_B2`–`B5` (25), `M08_B1`–`B5` (28) | **61** | 21.8% | Primary-source exploration and initial Worker edits applied on disk and schema/verifier-valid (`build.py`, `verify_paper_evidence.py`, `verify_code_evidence.py`, `audit_v3_semantics.py` all green), but sub-batch verification / Iteration 2 remediation gates were paused before final sign-off |
| **Not Yet Audited (Wave 3)** | `M09` (29), `M10` (28), `M11` (28), `M12` (29) | **114** | 40.7% | Untouched by the primary-source audit pass; queued for Wave 3 |
| **Final Integration (`M13`)** | Cross-corpus consolidation & deferred shared updates | — | — | Queued after `M05`–`M12` pass all gates |

### Corpus-Wide Database Metrics at This Checkpoint

| Metric | Pre-Audit Baseline | Checkpoint Value | Net Delta |
|---|---:|---:|---:|
| Records (`database/records/*.yaml`) | 280 | **280** | `0` |
| Canonical Datasets (`database/datasets/*.yaml`) | 106 | **108** | `+2` |
| `AtomicProtocol`s (`data/protocols.csv`) | 1,614 | **2,054** | **`+440`** |
| `ReportingPipeline`s (`data/reporting_pipelines.csv`) | 1,186 | **1,637** | **`+451`** |
| `Evidence` records (`data/evidence.csv`) | 2,547 | **3,506** | **`+959`** |
| Protocol–Context links (`data/protocol_contexts.csv`) | 7,053 | **9,169** | **`+2,116`** |
| Documented paper–code discrepancies (`code_review.discrepancy`) | 121 | **504** (across 104 works) | **`+383`** |
| Paper/supplement evidence verification (`verify_paper_evidence.py`) | — | **1,560 / 1,560** (`1,534` supported, `26` external-only, `0` requiring attention) | Clean |
| Pinned code evidence verification (`verify_code_evidence.py`) | — | **1,927 / 1,927** (`0` requiring attention) | Clean |
| Semantic review (`audit_v3_semantics.py`) | 1,614 pass | **2,054 / 2,054 pass (`0` require review)** | Clean |

---

## 2. Detailed Milestone & Sub-Batch Status (`M01`–`M13`)

### 2.1 Completed & Consolidated Milestones (`M01`–`M04` — 69 Records)

All four Wave 1 milestones passed sub-batch gates, milestone ledger consolidation, and independent forensic verification (`CLEAN`):

- **`M01` — Zero-protocol & Challenge records (19 records, 248 entities: 201 `verified`, 47 `unresolved_source_limitation`, `+23` protocols)**:
  - `VirtualCellChallenge`, `arcVirtualCellChallengeWrapUp2025`, `broad_obesity_ml_competition_2025`, `burkhardtOpenProblemsSingleCell2023`, `mylliaEchoesSilencedGenes2026`, `zhangCommunityMachineLearning2026`, `cellularAI`, `dcm`, `gperturb`, `sVAEplus`, `scCVAE` (`+14` protocols), `hePredictingCellspecificGene2025` (`+4` protocols), `scExploreComparativeStudy2025a` (`+4` protocols), `cfm-gp` (`+1` protocol), `atanackovicMetaFlowMatching2025`, `boylanSingleCellFoundation2025`, `liuEvaluatingFoundationModels2025`, `shankarCSTATEPredictingCellular2026`, `xuGeoSinkhornFlowGeometryAware2026`.
- **`M02` — Largest independent benchmarks (8 records, 641 entities: 501 `verified`, 140 `unresolved_source_limitation`, `+24` protocols)**:
  - `liSystematicComparisonSingleCell2025` (`+13` protocols, fixed `k562 -> rpe1`), `millerDeepLearningPerturbation2026` (`+1`), `millerDeepLearningBasedGenetic2025`, `panagopoulosPitfallEvaluationGene2026` (`+4` `N=500` protocols), `sbb` (`-4` redundant calibrated atomic protocols moved to pipelines, `+2` `r2_deltapert`), `liMechanismannotatedBenchmarkReveals2026`, `maoBenchmarkingVirtualCell2026` (`+10`), `liBenchmarkingAIModels2025`.
- **`M03` — Medium independent benchmarks (16 records, 666 entities: 579 `verified`, 87 `unresolved_source_limitation`, `+19` protocols)**:
  - `coleFoundationModelsImprove2026`, `huangEscapingCellsDilute2026`, `niBenchmarkingBiologicalKnowledgegraph2027`, `perturbench`, `scArchon`, `elPerturb`, `systema`, `chenHarmonisedBenchmarkingFoundation2026`, `perturbhd`, `kalyginaWhereSimpleBaselines`, `kernfeldComparisonComputationalMethods2025`, `csendesBenchmarkingFoundationCell2025`, `cupaioliWhereSinglecellFoundation2026` (`+17`), `sharmaAveragingGenePerturbation2026`, `songPertDiffBenchBenchmarkingDiffusion2026`, `weiBenchmarkingAlgorithmsGeneralizable2025` (`+2`).
- **`M04` — Smaller independent benchmarks (26 records, 657 entities: 571 `verified`, 86 `unresolved_source_limitation`, `+38` protocols)**:
  - `brouwerDrugResponsePrediction2025`, `fullmerAdditiveinputEncodingFails2026`, `liangSplitcontrolCriterionFewshot2026`, `mejia2025diversitydesignaddressingmode` (fixed `k562 -> rpe1`), `qiMechanismsMatterTransportability2026`, `gaoPerturbationPredictorsLearn2026`, `gijsenPredictingUnseenScientific2026`, `velez-arceSignalsCellsMultimodal2024`, `wentelerPertEvalscFMBenchmarkingSingleCell2024`, `yanEvaluatingLearnabilitySinglecell2026`, `dibaeiniaVirtualCellsNeed2026`, `heidariEvaluatingSingleCellPerturbation2026`, `szalataBenchmarkPredictionTranscriptomic2024`, `wongSimpleControlsExceed2025`, `zhangLowrankDecoderBottleneck2026`, `ahlmann2025`, `fuBenchmarkingGeneExpression2026`, `huangSharedClonesMake2026`, `liMVCBenchMultimodalBenchmark2026`, `weidenerVCBenchMultiDimensionalBenchmark2026`, `fanZeroShotCrossCellLinePerturbation2026`, `ghajariPlateDesignConfounds2026`, `hasanajMultimodalBenchmarkingFoundation2025`, `houAccessibleReproducibleDeployment2026`, `huangAmbiModBenchBenchmarkingGene2026`, `tarikereExploringRepresentationAwareModel2026`.

### 2.2 Wave 2 Milestones — Exact Continuation Points (`M05`–`M08` — 97 Records)

#### `M05` — Discrepancy-bearing model papers (batch 1, 20 records)
- **All 5/5 sub-batches Gate-PASSED** (`920` ledger rows: `713` `verified`, `207` `unresolved_source_limitation`, all included in `source_audit_checkpoint_ledger.csv`):
  - `M05_B1` (PASS): `luoCrossmodalTransferEnables2026`, `scDisInFact`, `tangScVAEATIntegrativeAttentionAugmented2026`, `wangRegVeloGeneregulatoryinformedDynamics2026`
  - `M05_B2` (PASS): `hoEMBERContextualizedGene2026`, `squidiff`, `clamp`, `prNet`
  - `M05_B3` (PASS): `conciSinglecellPerturbationPrediction2026`, `cellflow`, `pallaTabularFoundationModels2026`, `liGeneralizableFrameworkMultiCondition2026`
  - `M05_B4` (PASS): `scDFM`, `morph`, `stack`, `scPerb`
  - `M05_B5` (PASS): `adaPert`, `garm`, `hyperMap`, `dcaf`
- **Where to continue:** Run `M05` joint consolidation review (verify 1:1 bijection of the 920 rows against the 20 YAML files, harmonize minor reporting-pipeline ledger notes across `B1`–`B5`, and run a quick milestone-level forensic spot-check).

#### `M06` — Discrepancy-bearing model papers (batch 2, 21 records)
- **Gate-PASSED (`13` records — in `source_audit_checkpoint_ledger.csv`, `419` entities: `314` `verified`, `105` `unresolved_source_limitation`)**:
  - `M06_B3` (Iter 2 PASS): `scLDM`, `trVAE`, `cellot`, `liuScRGPPredictionSinglecell2025`, `sherlock`
  - `M06_B4` (Iter 2 PASS): `perturbDiff`, `doloris`, `vermaSpectralAdaptiveRepositioning2026`, `dbDiffusion`
  - `M06_B5` (Iter 3 PASS): `SynthPert`, `scBIG`, `huangPredictingSinglecellCellular2024`, `scPreGAN`
- **Where to continue (`8` records remaining to verify/finish):**
  - **`M06_B1`** (`primeflow`, `yuPerturbLDMConditionalLatent2026`, `mapPFN`, `scGen`): Iteration 2 Worker edits are already on disk. Run independent primary-source Verification Wave (Reviewer + Challenger + Forensic Auditor) and record final ledger rows.
  - **`M06_B2`** (`state`, `fengKnowledgedrivenFrameworkPredicting2026`, `prescribe`, `condOT`): Iteration 1 Challenger flagged a **Critical** omission in `state.yaml` (Supplementary Fig. S6 `tahoe_heldout_tissue_zeroshot`) plus Reviewer/Auditor ledger issues. Remediate `state.yaml` and any remaining `M06_B2` findings against primary sources, then re-verify.
  - Consolidate `M06_B1`–`B5` ledgers.

#### `M07` — Code-linked model papers without prior discrepancies (batch 1, 28 records)
- **Gate-PASSED (`3` records — in `source_audit_checkpoint_ledger.csv`, `116` entities: `114` `verified`, `2` `unresolved_source_limitation`)**:
  - `M07_B1` (Iter 2 PASS): `perturbEnergy`, `flecs`, `michiGAN`
- **Where to continue (`25` records edited on disk, awaiting Verification / Iteration 2):**
  - **`M07_B2`** (`pengUnbalancedPerturbationDynamics2026`, `stamp`, `tanBioDSNN2025`, `baiScLongBillionparameterFoundation2026`, `zengCellFMLargescaleFoundation2024`): Initial Worker edits landed; complete batch audit ledger and run Verification Wave.
  - **`M07_B3`** (`depatures`, `grape`, `scpram`, `fangCellGraphCompassModelingSingle2025`, `ouScCADESuperiorTool2024`, `chenCloneOTPredictingClonespecific2026`): Iteration 1 failed Verification Wave (Auditor integrity findings + Reviewer/Challenger rejections; two orphan exclusion evidence blocks in `chenCloneOT` and `fangCellGraphCompass` were already cleaned for build hygiene). Re-audit against primary sources/code, fix all Iter 1 findings, and re-verify.
  - **`M07_B4`** (`popPert`, `descope`, `scGenePT`, `shengURFPertUnrolledRegulatory2026`, `goudarziMultiomicsCausalDeep2026`, `wangPredictingSingleCellPerturbation2026`, `yehHomogeneousSpaceConstruction2023`): Worker edits landed (`popPert` orphan `poppert_inference_nsamples_default` already linked to `gene_averaged_emd`); run Verification Wave.
  - **`M07_B5`** (`perturbGraph`, `difrancescoDifferentiableRetrievalAugmentedGeneration2026`, `doPredictingSinglecellResponses2026`, `presage`, `wangMultiFlowCoupledFlow2026`, `luoDirectionConstrained2025`, `schrodCODEXCOunterfactualDeep2024`): Iteration 1 Auditor `CLEAN` and Challenger `CONFIRM`, with 4 Major Reviewer semantic/code-grounding items across `presage`, `schrodCODEX`, and `difrancesco`. Fix those 4 items and re-verify.
  - Consolidate `M07_B1`–`B5` ledgers.

#### `M08` — Code-linked model papers without prior discrepancies (batch 2, 28 records)
- **Gate-PASSED (`0` records yet; all 28 records completed primary-source Exploration and initial Worker edits on disk):**
- **Where to continue (`28` records awaiting Verification / Iteration 2):**
  - **`M08_B1`** (`liouGraphguidedFlowMatching2026`, `haoLargescaleFoundationModel2024`, `wangWFRMFMOneStepInference2026`, `zhangBuildingVirtualCell2026`): Iteration 1 Gate FAIL (`Challenger` / `Reviewer` findings). Remediate in Iteration 2 and re-verify.
  - **`M08_B2`** (`cpa`, `scPert`, `langPert`, `scCBGM`, `txpert`, `molina2026`): Iteration 2 Worker and Reviewer (`APPROVE`) finished. Complete Iteration 2 Challenger + Forensic Auditor checks.
  - **`M08_B3`** (`lyuScBalFlowStagedFlow2026`, `sungScDEBARTPredictingSilico2026`, `fuIncorporatingValuablePrior2026`, `scLambda`, `bieDynamicGraphPriorguided2026`, `driessenModelingChimericAntigen2026`): Iteration 1 Gate FAIL (10 spurious `feature_ranking_basis` fields on non-DEG protocols were already removed for build hygiene). Run full Iteration 2 primary-source remediation + Verification Wave.
  - **`M08_B4`** (`wuPerturbCellRLVerifierGuidedReinforcement2026`, `ramakrishnanModelingGeneExpression2025`, `chenPopCornPredictingPerturbation2026`, `sunRethinkingPerturbationPrediction2026`, `graphVCI`, `perturbQA`): Iteration 1 Worker, Reviewer, and Auditor finished. Run Challenger + Gate adjudication (and Iter 2 if findings arise).
  - **`M08_B5`** (`scREPA`, `elsheikhCellJEPALatentRepresentation2026`, `perturbNet`, `x-pert`, `scouter`, `zhaoMultiPertAdversarialAlignment2026`): Iteration 2 Worker finished. Run Iteration 2 Verification Wave.
  - Consolidate `M08_B1`–`B5` ledgers.

---

### 2.3 Untouched Wave 3 Milestones (`M09`–`M12` — 114 Records)

None of the following 114 records have been audited under `SOURCE_AUDIT_STANDARD.md` yet:

- **`M09` — Code-linked model papers, batch 3 (29 records):**
  `aligned`, `artemis`, `attentionPert`, `baekGPOVAE2025`, `bounouaDRIFTDisentangledResponsiveInvariant2026`, `calabroSPECTRAPredictingCellular2026`, `eVAE`, `gandhiTahoex1ScalingPerturbationTrained2025`, `gears`, `hetzelPredictingCellularResponses2022`, `inecikMultiCPAMultimodalCompositional2022`, `kaufmannBiologicalresponseCompoundRepresentation2026`, `lcd`, `liuPerturbBridgeConditionalLatent2026`, `panGlobalCellstateGeneprogram2026`, `pengSparseKGFlowVirtualCell2026`, `pie`, `samsVAE`, `scPEFT`, `sharmaHowFarCan2026`, `slim`, `strand`, `unlasting`, `vci`, `wangPredictingDrugResponses2025`, `wuCoupleVAECoupledVariational2025`, `xcell`, `zengBaiZeMultiViewDynamic2026`, `zhangPredictingTranscriptionalInteractions2026`.

- **`M10` — Code-linked model papers, batch 4 (28 records):**
  `anPopulationlevelLearningNonadditive2026`, `baiPertAdaptUnlockingSinglecell2026`, `bendidiOCCAMImprovedSingleCell2026`, `biolord`, `caoScButterflyVersatileSinglecell2024`, `cascade`, `clmX`, `condMongeMap`, `cradleVAE`, `decant`, `genePert`, `kimPredictingConditionawareDruginduced2026`, `leiPredictingTranscriptionalResponses2026`, `lpm`, `luanCenteredCrosscontextPerturbation2026`, `prePR-CT`, `rhaister`, `ruanScBIGLearningGenes2026`, `scVIDR`, `scale`, `scgpt`, `schneiderGenerativeInterventionModels2025`, `shengS1PertScalableTargetSpecific2026`, `sunRELAYRelationalInContext2026`, `wangScOTMDeepLearning2025`, `weiCAPRAPredictsSinglecell2026`, `yangGeneCompassDecipheringUniversal2023`, `yuInDyVAEInteractionDependencyaware2027`.

- **`M11` — No-verifiable-code model papers, batch 1 (28 records; re-check LiteratureDB & paper text for newly released/missed code repositories):**
  `ambrosia`, `annFlux`, `cisTransCell`, `davidReliFlowReliabilityCalibratedResidual2026`, `dspin`, `kawsarTransferringCRISPRiKnockdown2026`, `liControlAnchoredResidualFlow2026`, `liuBisonCrossDatasetLearning2026`, `maPredictingContextAwareTranscriptional2026`, `miaoCytoWavePerturbationCentricPretraining2026`, `nenerTRAILBLAZERGenerativeMulticellular2026`, `pertMind`, `perturbPFN`, `perturbVAE`, `ruanTranscriptomeChromatinInformedPrediction2026`, `scDCA`, `sccausalvi`, `sunNeuralNetworkFreeCalibrationMatches2026`, `tajOmniPertDeepLearning2025`, `wangGraphstructuredJointembeddingPrediction2026`, `weiHowMuchCan2026`, `wuSynergyAwareResidualFlow2026`, `yanCellRFTReinforcementFineTuning2026`, `yangMRFlowMechanismStructuredResidual2026`, `youCorrelationalLagrangianSchrodinger2024`, `zhangDELPHAIPredictsHeterogeneous2026`, `zhaoModelingCellCycleAwareSingleCell2026`, `zhengTransferringDenseResponse2026`.

- **`M12` — No-verifiable-code model papers, batch 2 (29 records; re-check LiteratureDB & paper text for newly released/missed code repositories):**
  `alphaCell`, `c3tl`, `compass`, `devarakondaScDEFTDeepLearning2026`, `doFormer`, `dynamo`, `lingshuCell`, `liuDeMixPertDecomposedResponse2026`, `luoForecastingCellState2026`, `martellMechPertMechanisticConsensus2026`, `martensEnhancingGenerativePerturbation2024a`, `mejjadScDisentangleSequentialDisentanglement2026`, `pegoraroRoleDrugRepresentations2026`, `pengScVDMDiffusionModel2026`, `pertTF`, `perturbGen`, `perturbODE`, `sadriaScVAEDerIntegratingDeep2025`, `saltPeper`, `scPPDM`, `screen`, `stateXDiff`, `sugimotoTranscriptionFactorRegulatory2026`, `sunSinglecellDisentangledRepresentations2026`, `wangSpeciesformerLearnsConserved2026`, `weiGeneralizableSinglecellPerturbation2026`, `wuScLDMConditionalDiffusion2026`, `xiongLLMGuidedRetrievalPrediction2026`, `zhangDeepGenerativeFramework2026`.

---

## 3. Shared Atlas Updates: Applied Now vs. Deferred to `M13`

### 3.1 Already Applied at This Checkpoint
1. **New canonical datasets (`database/datasets/`)**: Added `little2019_nkx2_1_ko_lung.yaml` and `nugent2020_trem2_ko_brain.yaml` (required by `hePredictingCellspecificGene2025.yaml`, `M01`).
2. **Dataset metadata updates**: Updated `perturbase_cross_patient.yaml` (`intervention_mechanisms: [small_molecule]`) and `cupaioli2026_leukodystrophy_organoids.yaml` (`originating_papers`).
3. **`database/reporting_tiers.yaml`**: Removed obsolete K562 rules for `liSystematicComparisonSingleCell2025` (RPE1) and `mejia2025diversitydesignaddressingmode` (RPE1); updated `fuIncorporatingValuablePrior2026` context (`replogle_k562_unseen_gene`), `sunRethinkingPerturbationPrediction2026` (`replogle2022_k562_gwps` + `per_class_precision_perturbqa: supplementary`), `panagopoulosPitfallEvaluationGene2026` prose (`28` protocols), and `coleFoundationModelsImprove2026` (`essential_unseen_single_gene`); added K562 rules for `scCVAE`, `velez-arceSignalsCellsMultimodal2024`, and `goudarziMultiomicsCausalDeep2026`.
4. **`database/audit_v3_semantics.py`**: Added per-arm output validation and a narrow cross-arm predicate for `PBULK/FM` scalar rank-correlation protocols (`cupaioliWhereSinglecellFoundation2026`) while preserving strict same-output checks for all other protocols.
5. **Build hygiene on paused Wave 2 records**: Removed 10 spurious `feature_ranking_basis` keys on non-DEG protocols in `M08_B3` (`bieDynamicGraphPriorguided2026`, `driessenModelingChimericAntigen2026`, `lyuScBalFlowStagedFlow2026`, `sungScDEBARTPredictingSilico2026`), linked `poppert_inference_nsamples_default` in `popPert.yaml`, and removed two orphan exclusion-only evidence entries whose exclusions were already recorded in `coverage:` (`chenCloneOTPredictingClonespecific2026`, `fangCellGraphCompassModelingSingle2025`).
6. **Full derived regeneration & test synchronization**: Re-ran `database/build.py`, `database/build_uncertainties.py`, `tools/build_public_data.py`, `database/verify_paper_evidence.py`, `database/verify_code_evidence.py`, `database/audit_v3_semantics.py`, `database/audit_paper_code_discrepancies.py`, `database/audit_target_gene_policy.py`, `database/audit_pipeline_evidence_specificity.py`, `database/audit_target_policy_evidence_specificity.py`, and `npm run build`, and updated pre-audit snapshot assertions in `database/tests/` and `src/model.test.ts` to match the verified checkpoint counts.

### 3.2 Deferred to Final Integration (`M13`)
1. **Unregistered candidate datasets (`database/datasets/`)**:
   - `M02` (`liBenchmarkingAIModels2025` Fig. 2b): `DatlingerBock2021`, `ShifrutMarson2018`, `TianKampmann2021_CRISPRa`, `TianKampmann2021_CRISPRi`, `PapalexiSatija2021_eccite_arrayed_RNA`.
   - `M05_B3` (`cellflow`, `pallaTabularFoundationModels2026`): `saunders2023_zscape`, `lin2023_ineuron_morphogen`, `amin2024_brain_organoids`, `azbukina2025_posterior_organoids`, `sanchis2024_organoid_patterning`.
   - `M05_B2` (`prNet` Supp. Note 2): `OMIX005223` pediatric AML; `M04` (`heidari`, `fu`): `datlinger2021_jurkat_scifi_crispr`, `LINCS2020` check.
   - Populate `originating_papers` on `arc2025_virtual_cell_challenge_h1.yaml` and `arc_virtual_cell_challenge_2026.yaml`; adjudicate `broad_obesity_adipocyte_crispr.yaml` `source_year` (`null -> 2025`) together with `database/catalog_uncertainties.yaml` (`broad_obesity_release_year`) and `test_uncertainty_report.py`.
2. **Ontology / registry adjudication (`database/metric_registry.yaml`, `database/ranking_equivalence_registry.yaml`, `database/SCHEMA.md`, `database/build.py`)**:
   - Candidate new canonical metrics: `vendi_score`/`vendi_ratio`, `knn_purity_norm`, `correlation_matrix_similarity`, `per_gene_moment_match`, `centered_energy_distance`, `relative_l2_error`, `prevalence_normalized_auprc`, `energy_distance_squared_ground` (`scCVAE`), `pds_r2_deltapert` (`sbb`), signed 3-class micro-precision/recall (`wangRegVelo`).
   - Candidate schema vocabularies: `reference_construction.pairing` (`separate_observed`, `predicted_only`), `V3_TARGET_EXCLUSION_STAGES` (`metric_computation`), `perturbation_discrimination.tie_handling: strict` polarity disambiguation.
3. **Migration ledger & verifier extensions**:
   - Reconcile `database/task_taxonomy_migration_ledger.yaml` (`scCVAE`, `scExploreComparativeStudy2025a`, `cfm-gp`, `hePredictingCellspecificGene2025`, `clamp`, `squidiff`, `hoEMBERContextualizedGene2026`).
   - Update `APPROVED_PROTOCOL_REMOVALS` in `database/audit_v3_migration.py` (`sbb.yaml` calibrated duplicates, `wentelerPertEvalscFMBenchmarkingSingleCell2024.yaml` AUSPC duplicates).
   - Extend `database/verify_code_evidence.py` to also verify GitHub/HuggingFace-permalinked `project_documentation` records.
   - Add dedicated positive/negative unit tests for `cupaioliWhereSinglecellFoundation2026` cross-arm `PBULK/FM` validation in `database/tests/`.
4. **Final consolidated ledger & report**: Merge `M01`–`M12` into `database/audit_outputs/source_audit_ledger.csv` (all 280 records) and `database/SOURCE_AUDIT_REPORT.md`, replacing this checkpoint ledger/report.

---

## 4. Upstream Sibling-Repository Flags (Read-Only, Untouched)

All sibling repositories (`../LiteratureDB`, `../MetricHub`, `../MetricsPaper`) were treated as strictly read-only. Address the following in separate scoped tasks inside their owning repositories:

### 4.1 `../LiteratureDB`
- **CRITICAL — `lit_01M5Y5BQYZQ4TDTV1B7R3GCKFT` (`perturbench`)**: `work.yaml` has `primary_document`/`zotero_status` inverted (`36f30a62...` 2024 5-dataset NeurIPS workshop marked `final`/`current` vs. `5922c95d...` 2025/2026 6-dataset full benchmark marked `preprint`/`superseded`).
- **Force-pushed / broken external repository URLs**:
  - `lit_01M5Y5BQYZM2R9ZQ4S73CWAT2N` (`sbb`): `michavol/sbb-perturbation-benchmark` force-pushed upstream (`d5b2914...` vs. pinned `4a86aca9...`; GitHub still serves `4a86aca9` raw URLs today, and LiteratureDB retains the local checkout).
  - `lit_01M7YJ7EFD13R7YM0SM7X7CZ74` (`wangRegVeloGeneregulatoryinformedDynamics2026`): `WeixuWang/regvelo_reproducibility` returns 404 vs. live `theislab/regvelo_reproducibility`.
  - `lit_01M5Y5BQYY980S2Z1HMMQ39TP4` (`cfm-gp`): `abrarrahmanabir/CFMGP` returns 404.
  - `lit_01M8C5VFHJH417KVT5PT48ET88` (`huangAmbiModBenchBenchmarkingGene2026`): `ambimod/ambimod` returns 404 (`anonymous.4open.science/r/ambimod-4D5B/` + HF `wozhen/ambimod` live).
- **Missing `repositories` metadata in `work.yaml`**: Numerous works in `M01`–`M08` have `repositories: []` despite verified public repositories (including `VirtualCellChallenge`, `arcVirtualCellChallengeWrapUp2025`, `broad_obesity_ml_competition_2025`, `liSystematicComparisonSingleCell2025`, `millerDeepLearningPerturbation2026`, `millerDeepLearningBasedGenetic2025`, `liMechanismannotatedBenchmarkReveals2026`, `liBenchmarkingAIModels2025`, `niBenchmarkingBiologicalKnowledgegraph2027`, `coleFoundationModelsImprove2026`, `huangEscapingCellsDilute2026`, `elPerturb`, `chenHarmonisedBenchmarkingFoundation2026`, `kernfeldComparisonComputationalMethods2025`, `csendesBenchmarkingFoundationCell2025`, `brouwerDrugResponsePrediction2025`, `fullmerAdditiveinputEncodingFails2026`, `liangSplitcontrolCriterionFewshot2026`, `qiMechanismsMatterTransportability2026`, `gijsenPredictingUnseenScientific2026`, `gaoPerturbationPredictorsLearn2026`, `velez-arceSignalsCellsMultimodal2024`, `yanEvaluatingLearnabilitySinglecell2026`, `szalataBenchmarkPredictionTranscriptomic2024`, `heidariEvaluatingSingleCellPerturbation2026`, `zhangLowrankDecoderBottleneck2026`, `huangSharedClonesMake2026`, `weidenerVCBenchMultiDimensionalBenchmark2026`, `ghajariPlateDesignConfounds2026`, `fanZeroShotCrossCellLinePerturbation2026`, `houAccessibleReproducibleDeployment2026`, `atanackovicMetaFlowMatching2025`, `scExploreComparativeStudy2025a`).
- **Missing external supplements / metadata fixes**:
  - `scCVAE` (`S1 Text. Appendix.pdf` missing; `cea9fb5f` preprint URL mismatch), `gperturb` (Nature Comms Supplementary Information missing), `sVAEplus` (author typo `"Kyunghyn"` -> `"Kyunghyun"` Cho), `millerDeepLearningPerturbation2026` (Nature Biotech Supplementary Tables 1–2 & Notes 1–2 missing), `liSystematicComparisonSingleCell2025` (Supplementary Tables 1–5 missing), `coleFoundationModelsImprove2026` (Supplemental Methods PDF missing), `cupaioliWhereSinglecellFoundation2026` (bioRxiv `DC1`/`DC2` missing), `weiBenchmarkingAlgorithmsGeneralizable2025` (Nature Methods Supplementary Notes 1–15 / `MOESM12` missing), `liMVCBenchMultimodalBenchmark2026` (Supplementary Figs. 1–6 missing; typo repo `QSonggithub/MVCBench`), `hasanajMultimodalBenchmarkingFoundation2025` (OpenReview PDF `2ARDDBj08X` missing), `kalyginaWhereSimpleBaselines` (missing ICML 2026 workshop venue metadata), `mylliaEchoesSilencedGenes2026` (unarchived Kaggle scoring notebook `scriptVersionId=293155945`).
  - After upstream `../LiteratureDB` updates, run `npm run sync:registry` (`tools/sync_public_registry.py --literaturedb ../LiteratureDB`).

### 4.2 `../MetricHub`
- Confirm no downstream catalog analyses or scripts depend on legacy dataset aliases `adamson` or `norman_crispra` for `ahlmann2025` (normalized to canonical `adamson2016` and `norman2019` in Atlas).

---

## 5. How to Resume This Audit

When resuming this line of work:
1. **Do NOT re-audit the `105` Gate-PASSED records** listed in Section 2.1, `M05_B1`–`B5`, `M06_B3`–`B5`, and `M07_B1` (their verified entity rows are preserved in `database/audit_outputs/source_audit_checkpoint_ledger.csv`).
2. **Finish Wave 2 verification (`61` records + `M05` consolidation)** in order:
   - `M05` joint consolidation & ledger bijection check (`20` records already Gate-PASSED at sub-batch level).
   - `M06_B1` (Iter 2 Verification Wave) and `M06_B2` (remediate `state.yaml` Fig. S6 + Iter 2 Verification Wave), then `M06` consolidation.
   - `M07_B2`–`B5` (complete ledgers / Iter 2 fixes for `B3` and `B5`, run Verification Waves), then `M07` consolidation.
   - `M08_B1`–`B5` (complete Iter 2 verification on `B2`/`B5`, Challenger on `B4`, Iter 2 remediation on `B1`/`B3`), then `M08` consolidation.
3. **Audit Wave 3 (`M09`–`M12`, `114` records)** against primary papers/supplements (`../LiteratureDB`) and released code per `database/SOURCE_AUDIT_STANDARD.md`.
4. **Execute `M13`**: apply deferred items from Section 3.2, merge all 280 records into `database/audit_outputs/source_audit_ledger.csv` + `database/SOURCE_AUDIT_REPORT.md`, remove this checkpoint report/ledger, and run the full build, strict evidence verification, semantic/discrepancy/policy audits, Python `unittest`, and `npm run lint && npm run test && npm run build`.
