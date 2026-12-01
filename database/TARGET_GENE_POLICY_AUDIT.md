# Target-gene-policy audit

This audit reviews target handling in the final comparison-feature panel.
A model-input gene vocabulary is not treated as evidence for evaluation-feature
handling unless the source establishes that the same matrix is scored.

## Policy counts

| Policy | Protocols | Distinct works |
| --- | ---: | ---: |
| `exclude_all_panel_targets` | 25 | 4 |
| `exclude_own_target` | 92 | 32 |
| `force_include_target` | 90 | 24 |
| `not_applicable` | 456 | 106 |
| `ordinary` | 664 | 124 |
| `unspecified` | 258 | 65 |

## Exclusion timing and backfill

For exclusion policies (`exclude_own_target` and `exclude_all_panel_targets`),
`exclusion_stage` records whether target removal occurs before or after
feature-subset selection, and `backfill` records whether fixed-size panels
replace excluded targets to preserve panel size `k`.

### By exclusion stage

| Exclusion stage | Protocols | Distinct works |
| --- | ---: | ---: |
| `after_feature_selection` | 41 | 18 |
| `before_feature_selection` | 48 | 5 |
| `not_applicable` | 26 | 13 |
| `unknown` | 2 | 1 |

### By backfill

| Backfill | Protocols | Distinct works |
| --- | ---: | ---: |
| `no` | 31 | 15 |
| `not_applicable` | 40 | 16 |
| `unknown` | 2 | 1 |
| `yes` | 44 | 4 |

### Combined exclusion breakdown

| Policy | Exclusion stage | Backfill | Protocols | Distinct works |
| --- | --- | --- | ---: | ---: |
| `exclude_all_panel_targets` | `after_feature_selection` | `no` | 8 | 1 |
| `exclude_all_panel_targets` | `after_feature_selection` | `not_applicable` | 1 | 1 |
| `exclude_all_panel_targets` | `before_feature_selection` | `not_applicable` | 2 | 1 |
| `exclude_all_panel_targets` | `before_feature_selection` | `yes` | 13 | 1 |
| `exclude_all_panel_targets` | `not_applicable` | `not_applicable` | 1 | 1 |
| `exclude_own_target` | `after_feature_selection` | `no` | 23 | 14 |
| `exclude_own_target` | `after_feature_selection` | `not_applicable` | 9 | 3 |
| `exclude_own_target` | `before_feature_selection` | `not_applicable` | 2 | 1 |
| `exclude_own_target` | `before_feature_selection` | `yes` | 31 | 3 |
| `exclude_own_target` | `not_applicable` | `not_applicable` | 25 | 13 |
| `exclude_own_target` | `unknown` | `unknown` | 2 | 1 |

## Global family replication

A family is globally replicated at threshold *n* when at least *n* distinct
works use that semantic matrix identity. The ‘before’ identity omits only
target policy; the ‘after’ identity includes it.

| Distinct-work threshold | Families before | Families after | Change |
| ---: | ---: | ---: | ---: |
| 1 | 591 | 831 | +240 |
| 2 | 186 | 179 | -7 |
| 3 | 98 | 87 | -11 |
| 5 | 52 | 37 | -15 |

For the current global-eligibility threshold of two independent works,
the eligible-family count changes from **186**
to **179**.

## Families split by target policy

**153** pre-policy families split into multiple target-policy families.
The complete mapping is in `audit_outputs/target_gene_policy_family_splits.csv`.

## Unresolved cases

**258 protocols across 65 works** remain unresolved.
They are retained as `unspecified`, never silently treated as ordinary.
The machine-readable audit contains the evidence reviewed and the reason for
each unresolved row. Work-level counts are:

- `alphaCell`: 6
- `ambrosia`: 2
- `annFlux`: 4
- `baiScLongBillionparameterFoundation2026`: 2
- `broad_obesity_ml_competition_2025`: 2
- `c3tl`: 2
- `chenHarmonisedBenchmarkingFoundation2026`: 3
- `cisTransCell`: 2
- `clmX`: 11
- `compass`: 2
- `condOT`: 2
- `cupaioliWhereSinglecellFoundation2026`: 7
- `davidReliFlowReliabilityCalibratedResidual2026`: 8
- `dbDiffusion`: 1
- `dcaf`: 3
- `dibaeiniaVirtualCellsNeed2026`: 4
- `doFormer`: 14
- `doPredictingSinglecellResponses2026`: 1
- `dynamo`: 3
- `hasanajMultimodalBenchmarkingFoundation2025`: 4
- `hoEMBERContextualizedGene2026`: 12
- `houAccessibleReproducibleDeployment2026`: 1
- `huangAmbiModBenchBenchmarkingGene2026`: 1
- `hyperMap`: 2
- `liControlAnchoredResidualFlow2026`: 5
- `lingshuCell`: 6
- `liuScRGPPredictionSinglecell2025`: 2
- `lpm`: 2
- `maPredictingContextAwareTranscriptional2026`: 2
- `martellMechPertMechanisticConsensus2026`: 1
- `martensEnhancingGenerativePerturbation2024a`: 4
- `mejjadScDisentangleSequentialDisentanglement2026`: 9
- `miaoCytoWavePerturbationCentricPretraining2026`: 3
- `millerDeepLearningPerturbation2026`: 1
- `pengUnbalancedPerturbationDynamics2026`: 1
- `pertTF`: 4
- `perturbDiff`: 1
- `perturbGen`: 2
- `perturbODE`: 2
- `perturbVAE`: 2
- `ruanTranscriptomeChromatinInformedPrediction2026`: 1
- `saltPeper`: 2
- `scDFM`: 3
- `scLDM`: 16
- `scLambda`: 2
- `sharmaHowFarCan2026`: 2
- `squidiff`: 3
- `strand`: 8
- `sugimotoTranscriptionFactorRegulatory2026`: 2
- `tajOmniPertDeepLearning2025`: 6
- `tanBioDSNN2025`: 1
- `tarikereExploringRepresentationAwareModel2026`: 1
- `wangGraphstructuredJointembeddingPrediction2026`: 1
- `wangRegVeloGeneregulatoryinformedDynamics2026`: 1
- `weiBenchmarkingAlgorithmsGeneralizable2025`: 1
- `weiCAPRAPredictsSinglecell2026`: 17
- `weiHowMuchCan2026`: 12
- `wuPerturbCellRLVerifierGuidedReinforcement2026`: 2
- `wuScLDMConditionalDiffusion2026`: 1
- `wuSynergyAwareResidualFlow2026`: 2
- `x-pert`: 1
- `yanCellRFTReinforcementFineTuning2026`: 13
- `yangMRFlowMechanismStructuredResidual2026`: 6
- `yuInDyVAEInteractionDependencyaware2027`: 7
- `zengBaiZeMultiViewDynamic2026`: 1
