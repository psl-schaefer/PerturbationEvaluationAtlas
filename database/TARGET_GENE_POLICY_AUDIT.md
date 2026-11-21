# Target-gene-policy audit

This audit reviews target handling in the final comparison-feature panel.
A model-input gene vocabulary is not treated as evidence for evaluation-feature
handling unless the source establishes that the same matrix is scored.

## Policy counts

| Policy | Protocols | Distinct works |
| --- | ---: | ---: |
| `exclude_all_panel_targets` | 24 | 3 |
| `exclude_own_target` | 65 | 21 |
| `force_include_target` | 39 | 11 |
| `not_applicable` | 303 | 60 |
| `ordinary` | 58 | 7 |
| `unspecified` | 938 | 156 |

## Global family replication

A family is globally replicated at threshold *n* when at least *n* distinct
works use that semantic matrix identity. The ‘before’ identity omits only
target policy; the ‘after’ identity includes it.

| Distinct-work threshold | Families before | Families after | Change |
| ---: | ---: | ---: | ---: |
| 1 | 551 | 688 | +137 |
| 2 | 151 | 154 | +3 |
| 3 | 91 | 84 | -7 |
| 5 | 52 | 38 | -14 |

For the current global-eligibility threshold of two independent works,
the eligible-family count changes from **151**
to **154**.

## Families split by target policy

**100** pre-policy families split into multiple target-policy families.
The complete mapping is in `audit_outputs/target_gene_policy_family_splits.csv`.

## Unresolved cases

**938 protocols across 156 works** remain unresolved.
They are retained as `unspecified`, never silently treated as ordinary.
The machine-readable audit contains the evidence reviewed and the reason for
each unresolved row. Work-level counts are:

- `SynthPert`: 12
- `adaPert`: 9
- `ahlmann2025`: 2
- `aligned`: 1
- `alphaCell`: 6
- `ambrosia`: 5
- `annFlux`: 4
- `arcVirtualCellChallengeWrapUp2025`: 8
- `attentionPert`: 3
- `baekGPOVAE2025`: 3
- `baiPertAdaptUnlockingSinglecell2026`: 2
- `bendidiOCCAMImprovedSingleCell2026`: 3
- `biolord`: 1
- `boylanSingleCellFoundation2025`: 3
- `broad_obesity_ml_competition_2025`: 3
- `c3tl`: 2
- `calabroSPECTRAPredictingCellular2026`: 9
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
- `dcm`: 2
- `depatures`: 9
- `descope`: 5
- `devarakondaScDEFTDeepLearning2026`: 2
- `difrancescoDifferentiableRetrievalAugmentedGeneration2026`: 5
- `doFormer`: 14
- `doPredictingSinglecellResponses2026`: 4
- `doloris`: 9
- `driessenModelingChimericAntigen2026`: 2
- `dynamo`: 3
- `eVAE`: 8
- `elPerturb`: 1
- `fuIncorporatingValuablePrior2026`: 4
- `gaoPerturbationPredictorsLearn2026`: 2
- `garm`: 9
- `gears`: 6
- `genePert`: 2
- `gijsenPredictingUnseenScientific2026`: 4
- `gperturb`: 1
- `grape`: 7
- `graphVCI`: 2
- `hasanajMultimodalBenchmarkingFoundation2025`: 5
- `hePredictingCellspecificGene2025`: 3
- `hoEMBERContextualizedGene2026`: 12
- `huangPredictingSinglecellCellular2024`: 4
- `hyperMap`: 8
- `kalyginaWhereSimpleBaselines`: 8
- `langPert`: 3
- `lcd`: 3
- `liBenchmarkingAIModels2025`: 12
- `liControlAnchoredResidualFlow2026`: 5
- `liGeneralizableFrameworkMultiCondition2026`: 6
- `liSystematicComparisonSingleCell2025`: 49
- `lingshuCell`: 6
- `liuEvaluatingFoundationModels2025`: 2
- `liuPerturbBridgeConditionalLatent2026`: 8
- `liuScRGPPredictionSinglecell2025`: 2
- `luanCenteredCrosscontextPerturbation2026`: 2
- `luoDirectionConstrained2025`: 3
- `luoForecastingCellState2026`: 5
- `maoBenchmarkingVirtualCell2026`: 13
- `mapPFN`: 5
- `martensEnhancingGenerativePerturbation2024a`: 4
- `mejia2025diversitydesignaddressingmode`: 6
- `mejjadScDisentangleSequentialDisentanglement2026`: 9
- `miaoCytoWavePerturbationCentricPretraining2026`: 3
- `millerDeepLearningBasedGenetic2025`: 13
- `millerDeepLearningPerturbation2026`: 20
- `molina2026`: 1
- `morph`: 8
- `nenerTRAILBLAZERGenerativeMulticellular2026`: 1
- `niBenchmarkingBiologicalKnowledgegraph2027`: 12
- `ouScCADESuperiorTool2024`: 2
- `pallaTabularFoundationModels2026`: 4
- `panGlobalCellstateGeneprogram2026`: 1
- `pengScVDMDiffusionModel2026`: 3
- `pengUnbalancedPerturbationDynamics2026`: 14
- `pertTF`: 5
- `perturbDiff`: 14
- `perturbEnergy`: 31
- `perturbGen`: 2
- `perturbGraph`: 6
- `perturbNet`: 6
- `perturbODE`: 4
- `perturbQA`: 2
- `perturbVAE`: 2
- `perturbhd`: 10
- `pie`: 4
- `popPert`: 8
- `presage`: 2
- `prescribe`: 4
- `ramakrishnanModelingGeneExpression2025`: 8
- `rhaister`: 6
- `sVAEplus`: 1
- `saltPeper`: 2
- `samsVAE`: 3
- `sbb`: 14
- `scBIG`: 3
- `scCVAE`: 12
- `scDFM`: 7
- `scGenePT`: 6
- `scLambda`: 4
- `scPEFT`: 4
- `scPert`: 5
- `scale`: 7
- `scgpt`: 2
- `shankarCSTATEPredictingCellular2026`: 1
- `shengS1PertScalableTargetSpecific2026`: 5
- `shengURFPertUnrolledRegulatory2026`: 5
- `slim`: 3
- `squidiff`: 3
- `stamp`: 8
- `state`: 15
- `stateXDiff`: 10
- `strand`: 8
- `sugimotoTranscriptionFactorRegulatory2026`: 2
- `sunNeuralNetworkFreeCalibrationMatches2026`: 9
- `sunRethinkingPerturbationPrediction2026`: 5
- `systema`: 7
- `tajOmniPertDeepLearning2025`: 6
- `tanBioDSNN2025`: 3
- `tangScVAEATIntegrativeAttentionAugmented2026`: 3
- `txpert`: 3
- `unlasting`: 6
- `vci`: 2
- `vermaSpectralAdaptiveRepositioning2026`: 7
- `wangScOTMDeepLearning2025`: 2
- `wangWFRMFMOneStepInference2026`: 1
- `weiBenchmarkingAlgorithmsGeneralizable2025`: 8
- `weiCAPRAPredictsSinglecell2026`: 25
- `weiHowMuchCan2026`: 12
- `wentelerPertEvalscFMBenchmarkingSingleCell2024`: 3
- `wuCoupleVAECoupledVariational2025`: 3
- `x-pert`: 4
- `xcell`: 6
- `yanCellRFTReinforcementFineTuning2026`: 13
- `yangMRFlowMechanismStructuredResidual2026`: 6
- `youCorrelationalLagrangianSchrodinger2024`: 2
- `yuInDyVAEInteractionDependencyaware2027`: 10
- `yuPerturbLDMConditionalLatent2026`: 8
- `zengBaiZeMultiViewDynamic2026`: 3
- `zhangCommunityMachineLearning2026`: 6
- `zhangDELPHAIPredictsHeterogeneous2026`: 7
- `zhangDeepGenerativeFramework2026`: 6
- `zhangPredictingTranscriptionalInteractions2026`: 1
