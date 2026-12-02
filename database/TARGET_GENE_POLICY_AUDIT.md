# Target-gene-policy audit

This audit reviews target handling in the final comparison-feature panel.
A model-input gene vocabulary is not treated as evidence for evaluation-feature
handling unless the source establishes that the same matrix is scored.

## Policy counts

| Policy | Protocols | Distinct works |
| --- | ---: | ---: |
| `exclude_all_panel_targets` | 26 | 4 |
| `exclude_own_target` | 176 | 38 |
| `force_include_target` | 118 | 27 |
| `not_applicable` | 686 | 129 |
| `ordinary` | 854 | 133 |
| `unspecified` | 400 | 88 |

## Exclusion timing and backfill

For exclusion policies (`exclude_own_target` and `exclude_all_panel_targets`),
`exclusion_stage` records whether target removal occurs before or after
feature-subset selection, and `backfill` records whether fixed-size panels
replace excluded targets to preserve panel size `k`.

### By exclusion stage

| Exclusion stage | Protocols | Distinct works |
| --- | ---: | ---: |
| `after_feature_selection` | 54 | 18 |
| `before_feature_selection` | 61 | 7 |
| `not_applicable` | 35 | 16 |
| `unknown` | 52 | 5 |

### By backfill

| Backfill | Protocols | Distinct works |
| --- | ---: | ---: |
| `no` | 40 | 15 |
| `not_applicable` | 53 | 18 |
| `unknown` | 54 | 6 |
| `yes` | 55 | 5 |

### Combined exclusion breakdown

| Policy | Exclusion stage | Backfill | Protocols | Distinct works |
| --- | --- | --- | ---: | ---: |
| `exclude_all_panel_targets` | `after_feature_selection` | `no` | 8 | 1 |
| `exclude_all_panel_targets` | `after_feature_selection` | `not_applicable` | 2 | 1 |
| `exclude_all_panel_targets` | `before_feature_selection` | `not_applicable` | 2 | 1 |
| `exclude_all_panel_targets` | `before_feature_selection` | `yes` | 13 | 1 |
| `exclude_all_panel_targets` | `not_applicable` | `not_applicable` | 1 | 1 |
| `exclude_own_target` | `after_feature_selection` | `no` | 32 | 14 |
| `exclude_own_target` | `after_feature_selection` | `not_applicable` | 12 | 3 |
| `exclude_own_target` | `before_feature_selection` | `not_applicable` | 2 | 1 |
| `exclude_own_target` | `before_feature_selection` | `unknown` | 2 | 1 |
| `exclude_own_target` | `before_feature_selection` | `yes` | 42 | 4 |
| `exclude_own_target` | `not_applicable` | `not_applicable` | 34 | 16 |
| `exclude_own_target` | `unknown` | `unknown` | 52 | 5 |

## Global family replication

A family is globally replicated at threshold *n* when at least *n* distinct
works use that semantic matrix identity. The ‘before’ identity omits only
target policy; the ‘after’ identity includes it.

| Distinct-work threshold | Families before | Families after | Change |
| ---: | ---: | ---: | ---: |
| 1 | 836 | 1132 | +296 |
| 2 | 210 | 234 | +24 |
| 3 | 118 | 107 | -11 |
| 5 | 63 | 48 | -15 |

For the current global-eligibility threshold of two independent works,
the eligible-family count changes from **210**
to **234**.

## Families split by target policy

**192** pre-policy families split into multiple target-policy families.
The complete mapping is in `audit_outputs/target_gene_policy_family_splits.csv`.

## Unresolved cases

**400 protocols across 88 works** remain unresolved.
They are retained as `unspecified`, never silently treated as ordinary.
The machine-readable audit contains the evidence reviewed and the reason for
each unresolved row. Work-level counts are:

- `EB-MoCAVI`: 3
- `alphaCell`: 6
- `ambrosia`: 2
- `annFlux`: 4
- `baiScLongBillionparameterFoundation2026`: 2
- `broad_obesity_ml_competition_2025`: 4
- `brouwerDrugResponsePrediction2025`: 2
- `c3tl`: 2
- `cgc`: 5
- `changPertSpectraInterpretableMatrix2025`: 2
- `chenHarmonisedBenchmarkingFoundation2026`: 3
- `cisTransCell`: 2
- `clmX`: 11
- `compass`: 2
- `condOT`: 2
- `cuiPerturbMapCrossContextTransfer2026`: 8
- `cupaioliWhereSinglecellFoundation2026`: 18
- `davidReliFlowReliabilityCalibratedResidual2026`: 8
- `dbDiffusion`: 1
- `dcaf`: 9
- `dibaeiniaVirtualCellsNeed2026`: 4
- `doFormer`: 14
- `dynamo`: 3
- `fanCARDCausalRepresentation2026`: 12
- `fanD2R2DiscreteDiffusion2026`: 5
- `fangCellGraphCompassModelingSingle2025`: 1
- `hasanajMultimodalBenchmarkingFoundation2025`: 4
- `hePredictingCellspecificGene2025`: 2
- `hoEMBERContextualizedGene2026`: 8
- `houAccessibleReproducibleDeployment2026`: 2
- `hyperMap`: 5
- `jiangLearningLatentDynamical2026`: 9
- `liControlAnchoredResidualFlow2026`: 5
- `lingshuCell`: 6
- `liuEvaluatingUtilitiesFoundation2024`: 4
- `lopezLargeScaleDifferentiableCausal2022`: 1
- `lpm`: 2
- `luoDirectionConstrained2025`: 1
- `maPredictingContextAwareTranscriptional2026`: 2
- `martellMechPertMechanisticConsensus2026`: 1
- `martensEnhancingGenerativePerturbation2024a`: 4
- `mejjadScDisentangleSequentialDisentanglement2026`: 9
- `miaoCytoWavePerturbationCentricPretraining2026`: 3
- `miaoVCLMUMechanismCentricVirtual2026`: 3
- `millerDeepLearningPerturbation2026`: 1
- `ouScCADESuperiorTool2024`: 2
- `pengUnbalancedPerturbationDynamics2026`: 3
- `pertTF`: 4
- `perturbGen`: 2
- `perturbODE`: 2
- `perturbVAE`: 2
- `ruanTranscriptomeChromatinInformedPrediction2026`: 1
- `saltPeper`: 2
- `scDFM`: 3
- `scLDM`: 19
- `scLambda`: 2
- `shankarCellTarNetSingleCellPerturbation2026`: 7
- `sharmaHowFarCan2026`: 2
- `squidiff`: 3
- `strand`: 8
- `sugimotoTranscriptionFactorRegulatory2026`: 2
- `sungScDEBARTPredictingSilico2026`: 6
- `tajOmniPertDeepLearning2025`: 6
- `tanBioDSNN2025`: 1
- `tangCellForgeAgenticDesign2025`: 9
- `tarikereExploringRepresentationAwareModel2026`: 8
- `tornePACERAcyclicCausal2026`: 2
- `wangGraphstructuredJointembeddingPrediction2026`: 1
- `wangRegVeloGeneregulatoryinformedDynamics2026`: 1
- `wangReliableSinglecellPerturbations2026`: 7
- `weiBenchmarkingAlgorithmsGeneralizable2025`: 1
- `weiCAPRAPredictsSinglecell2026`: 17
- `weiHowMuchCan2026`: 12
- `wenCellPLMPretrainingCell2023`: 2
- `wuPerturbCellRLVerifierGuidedReinforcement2026`: 2
- `wuScLDMConditionalDiffusion2026`: 1
- `wuSynergyAwareResidualFlow2026`: 2
- `x-pert`: 1
- `xuCellBenchTaskdependentPerformance2026`: 7
- `yanCellRFTReinforcementFineTuning2026`: 13
- `yangMRFlowMechanismStructuredResidual2026`: 6
- `yuInDyVAEInteractionDependencyaware2027`: 7
- `zengBaiZeMultiViewDynamic2026`: 1
- `zengCellFMLargescaleFoundation2024`: 1
- `zhangIdentifiabilityGuaranteesCausal2023`: 5
- `zhengTransferringDenseResponse2026`: 4
- `zhouReferencecellDesignShapes2026`: 3
- `zhuStructuredStudyCrosscondition2026`: 3
