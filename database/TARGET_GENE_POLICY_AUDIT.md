# Target-gene-policy audit

This audit reviews target handling in the final comparison-feature panel.
A model-input gene vocabulary is not treated as evidence for evaluation-feature
handling unless the source establishes that the same matrix is scored.

## Policy counts

| Policy | Protocols | Distinct works |
| --- | ---: | ---: |
| `exclude_all_panel_targets` | 24 | 3 |
| `exclude_own_target` | 75 | 24 |
| `force_include_target` | 39 | 11 |
| `not_applicable` | 310 | 65 |
| `ordinary` | 228 | 40 |
| `unspecified` | 708 | 124 |

## Global family replication

A family is globally replicated at threshold *n* when at least *n* distinct
works use that semantic matrix identity. The ‘before’ identity omits only
target policy; the ‘after’ identity includes it.

| Distinct-work threshold | Families before | Families after | Change |
| ---: | ---: | ---: | ---: |
| 1 | 517 | 711 | +194 |
| 2 | 160 | 160 | +0 |
| 3 | 87 | 85 | -2 |
| 5 | 49 | 33 | -16 |

For the current global-eligibility threshold of two independent works,
the eligible-family count changes from **160**
to **160**.

## Families split by target policy

**127** pre-policy families split into multiple target-policy families.
The complete mapping is in `audit_outputs/target_gene_policy_family_splits.csv`.

## Unresolved cases

**708 protocols across 124 works** remain unresolved.
They are retained as `unspecified`, never silently treated as ordinary.
The machine-readable audit contains the evidence reviewed and the reason for
each unresolved row. Work-level counts are:

- `adaPert`: 5
- `ahlmann2025`: 2
- `aligned`: 1
- `alphaCell`: 6
- `ambrosia`: 5
- `annFlux`: 4
- `arcVirtualCellChallengeWrapUp2025`: 8
- `attentionPert`: 3
- `baekGPOVAE2025`: 3
- `bendidiOCCAMImprovedSingleCell2026`: 3
- `biolord`: 1
- `broad_obesity_ml_competition_2025`: 3
- `c3tl`: 2
- `cascade`: 8
- `chenHarmonisedBenchmarkingFoundation2026`: 6
- `cisTransCell`: 4
- `clamp`: 2
- `clmX`: 11
- `coleFoundationModelsImprove2026`: 6
- `compass`: 2
- `condOT`: 2
- `cpa`: 2
- `cradleVAE`: 6
- `cupaioliWhereSinglecellFoundation2026`: 9
- `davidReliFlowReliabilityCalibratedResidual2026`: 8
- `dbDiffusion`: 2
- `dcaf`: 7
- `depatures`: 9
- `descope`: 5
- `devarakondaScDEFTDeepLearning2026`: 2
- `difrancescoDifferentiableRetrievalAugmentedGeneration2026`: 5
- `doFormer`: 14
- `doPredictingSinglecellResponses2026`: 1
- `doloris`: 9
- `dynamo`: 3
- `elPerturb`: 1
- `fuIncorporatingValuablePrior2026`: 4
- `gaoPerturbationPredictorsLearn2026`: 2
- `garm`: 9
- `gears`: 6
- `genePert`: 2
- `gijsenPredictingUnseenScientific2026`: 4
- `graphVCI`: 2
- `hasanajMultimodalBenchmarkingFoundation2025`: 5
- `hoEMBERContextualizedGene2026`: 12
- `huangPredictingSinglecellCellular2024`: 4
- `hyperMap`: 7
- `kalyginaWhereSimpleBaselines`: 8
- `langPert`: 3
- `lcd`: 3
- `liBenchmarkingAIModels2025`: 12
- `liControlAnchoredResidualFlow2026`: 5
- `liSystematicComparisonSingleCell2025`: 49
- `lingshuCell`: 6
- `liuPerturbBridgeConditionalLatent2026`: 8
- `luanCenteredCrosscontextPerturbation2026`: 2
- `luoDirectionConstrained2025`: 3
- `luoForecastingCellState2026`: 5
- `maoBenchmarkingVirtualCell2026`: 13
- `mapPFN`: 5
- `martensEnhancingGenerativePerturbation2024a`: 4
- `mejia2025diversitydesignaddressingmode`: 5
- `mejjadScDisentangleSequentialDisentanglement2026`: 9
- `miaoCytoWavePerturbationCentricPretraining2026`: 3
- `millerDeepLearningBasedGenetic2025`: 8
- `millerDeepLearningPerturbation2026`: 5
- `molina2026`: 1
- `morph`: 4
- `nenerTRAILBLAZERGenerativeMulticellular2026`: 1
- `niBenchmarkingBiologicalKnowledgegraph2027`: 12
- `ouScCADESuperiorTool2024`: 2
- `pallaTabularFoundationModels2026`: 4
- `panGlobalCellstateGeneprogram2026`: 1
- `pengScVDMDiffusionModel2026`: 3
- `pengUnbalancedPerturbationDynamics2026`: 6
- `pertTF`: 5
- `perturbDiff`: 8
- `perturbGen`: 2
- `perturbGraph`: 6
- `perturbODE`: 4
- `perturbQA`: 2
- `perturbVAE`: 2
- `perturbhd`: 10
- `presage`: 2
- `prescribe`: 4
- `ramakrishnanModelingGeneExpression2025`: 8
- `rhaister`: 6
- `saltPeper`: 2
- `samsVAE`: 2
- `sbb`: 14
- `scBIG`: 3
- `scDFM`: 3
- `scGenePT`: 6
- `scLambda`: 4
- `scPEFT`: 4
- `scPert`: 5
- `scale`: 7
- `scgpt`: 2
- `squidiff`: 3
- `stamp`: 8
- `state`: 13
- `stateXDiff`: 10
- `strand`: 7
- `sugimotoTranscriptionFactorRegulatory2026`: 2
- `sunNeuralNetworkFreeCalibrationMatches2026`: 9
- `systema`: 5
- `tajOmniPertDeepLearning2025`: 6
- `tanBioDSNN2025`: 1
- `tangScVAEATIntegrativeAttentionAugmented2026`: 2
- `vermaSpectralAdaptiveRepositioning2026`: 7
- `weiBenchmarkingAlgorithmsGeneralizable2025`: 8
- `weiCAPRAPredictsSinglecell2026`: 25
- `weiHowMuchCan2026`: 12
- `wentelerPertEvalscFMBenchmarkingSingleCell2024`: 3
- `x-pert`: 4
- `xcell`: 6
- `yanCellRFTReinforcementFineTuning2026`: 13
- `yangMRFlowMechanismStructuredResidual2026`: 6
- `youCorrelationalLagrangianSchrodinger2024`: 1
- `yuInDyVAEInteractionDependencyaware2027`: 10
- `zengBaiZeMultiViewDynamic2026`: 1
- `zhangCommunityMachineLearning2026`: 5
- `zhangDELPHAIPredictsHeterogeneous2026`: 7
- `zhangDeepGenerativeFramework2026`: 6
