# Target-gene-policy audit

This audit reviews target handling in the final comparison-feature panel.
A model-input gene vocabulary is not treated as evidence for evaluation-feature
handling unless the source establishes that the same matrix is scored.

## Policy counts

| Policy | Protocols | Distinct works |
| --- | ---: | ---: |
| `exclude_all_panel_targets` | 24 | 3 |
| `exclude_own_target` | 81 | 26 |
| `force_include_target` | 54 | 17 |
| `not_applicable` | 377 | 81 |
| `ordinary` | 602 | 100 |
| `unspecified` | 246 | 53 |

## Global family replication

A family is globally replicated at threshold *n* when at least *n* distinct
works use that semantic matrix identity. The ‘before’ identity omits only
target policy; the ‘after’ identity includes it.

| Distinct-work threshold | Families before | Families after | Change |
| ---: | ---: | ---: | ---: |
| 1 | 517 | 717 | +200 |
| 2 | 160 | 155 | -5 |
| 3 | 87 | 83 | -4 |
| 5 | 49 | 37 | -12 |

For the current global-eligibility threshold of two independent works,
the eligible-family count changes from **160**
to **155**.

## Families split by target policy

**130** pre-policy families split into multiple target-policy families.
The complete mapping is in `audit_outputs/target_gene_policy_family_splits.csv`.

## Unresolved cases

**246 protocols across 53 works** remain unresolved.
They are retained as `unspecified`, never silently treated as ordinary.
The machine-readable audit contains the evidence reviewed and the reason for
each unresolved row. Work-level counts are:

- `alphaCell`: 6
- `ambrosia`: 2
- `annFlux`: 4
- `broad_obesity_ml_competition_2025`: 2
- `c3tl`: 2
- `chenHarmonisedBenchmarkingFoundation2026`: 4
- `cisTransCell`: 4
- `clmX`: 11
- `compass`: 2
- `condOT`: 2
- `cupaioliWhereSinglecellFoundation2026`: 8
- `davidReliFlowReliabilityCalibratedResidual2026`: 8
- `dbDiffusion`: 1
- `dcaf`: 3
- `difrancescoDifferentiableRetrievalAugmentedGeneration2026`: 5
- `doFormer`: 14
- `doPredictingSinglecellResponses2026`: 1
- `dynamo`: 3
- `hasanajMultimodalBenchmarkingFoundation2025`: 4
- `hoEMBERContextualizedGene2026`: 12
- `hyperMap`: 1
- `kalyginaWhereSimpleBaselines`: 8
- `liControlAnchoredResidualFlow2026`: 5
- `lingshuCell`: 6
- `martensEnhancingGenerativePerturbation2024a`: 4
- `mejjadScDisentangleSequentialDisentanglement2026`: 9
- `miaoCytoWavePerturbationCentricPretraining2026`: 3
- `millerDeepLearningPerturbation2026`: 1
- `morph`: 2
- `pengUnbalancedPerturbationDynamics2026`: 1
- `pertTF`: 5
- `perturbDiff`: 1
- `perturbGen`: 2
- `perturbODE`: 4
- `perturbVAE`: 2
- `saltPeper`: 2
- `scBIG`: 3
- `scDFM`: 3
- `scLambda`: 2
- `squidiff`: 3
- `strand`: 7
- `sugimotoTranscriptionFactorRegulatory2026`: 2
- `tajOmniPertDeepLearning2025`: 6
- `tanBioDSNN2025`: 1
- `vermaSpectralAdaptiveRepositioning2026`: 7
- `weiBenchmarkingAlgorithmsGeneralizable2025`: 1
- `weiCAPRAPredictsSinglecell2026`: 17
- `weiHowMuchCan2026`: 12
- `x-pert`: 1
- `yanCellRFTReinforcementFineTuning2026`: 13
- `yangMRFlowMechanismStructuredResidual2026`: 6
- `yuInDyVAEInteractionDependencyaware2027`: 7
- `zengBaiZeMultiViewDynamic2026`: 1
