# 2026-11-17 literature admission

This ledger accounts for every work in the 2026-11-16 MetricHub historical-gap admission batch. `Curated` means that a primary-manuscript Markdown artifact was hash-bound in LiteratureDB and all direct perturbation-response comparisons identified in this pass were encoded. `Excluded` preserves admission provenance for a work deliberately removed from the active project collection.

Across curated records, `coverage` excludes ablations, runtime/resource results, biological interpretation without a predicted-versus-observed response comparison, inverse-design performance, and unrelated generative tasks. Every encoded protocol has a terminal code disposition. Where a released evaluator was recoverable, evidence is pinned to a 40-character revision and exact source lines; otherwise the record explicitly documents `no_verifiable_code`.

| Work | Status | Atlas record | Artifact status | Qualifying coverage | Code disposition | Unresolved issue |
|---|---|---|---|---|---|---|
| PertAdapt | Curated | `database/records/baiPertAdaptUnlockingSinglecell2026.yaml` | Primary Markdown validated | 2 protocols | `no_verifiable_code` | Exact unreported preprocessing remains partial. |
| SPECTRA | Curated | `database/records/calabroSPECTRAPredictingCellular2026.yaml` | Primary Markdown validated | 9 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| Differentiable RAG | Curated | `database/records/difrancescoDifferentiableRetrievalAugmentedGeneration2026.yaml` | Primary Markdown validated | 5 protocols | `no_verifiable_code` | Exact per-dataset preprocessing remains partial. |
| OT response prediction | Curated | `database/records/doPredictingSinglecellResponses2026.yaml` | Primary Markdown validated | 4 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| CAR response with conditional OT | Curated | `database/records/driessenModelingChimericAntigen2026.yaml` | Primary Markdown validated | 2 protocols | `no_verifiable_code` | Dataset identity remains provisional as `driessen2026_car_tcell`. |
| PRIM | Curated | `database/records/fuIncorporatingValuablePrior2026.yaml` | Primary Markdown validated | 4 protocols | All 4 `code_evidence_linked` | Top-20 DEG selection provenance is established; unreported preprocessing remains partial. |
| Cell-specific KO impact model | Curated | `database/records/hePredictingCellspecificGene2025.yaml` | Primary Markdown validated | 3 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| Control-Anchored Residual Flow | Curated | `database/records/liControlAnchoredResidualFlow2026.yaml` | Primary Markdown validated | 5 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| SAVE | Curated | `database/records/liGeneralizableFrameworkMultiCondition2026.yaml` | Primary Markdown validated | 6 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| scresid | Excluded | — | Metadata preserved; removed from the Zotero LiteratureDB collection and marked inactive | Not encoded | Not applicable | Project-level exclusion requested because the work appears withdrawn; no formal withdrawal notice was independently verified. |
| scRGP | Curated | `database/records/liuScRGPPredictionSinglecell2025.yaml` | Primary Markdown validated | 2 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| CellTempo | Curated | `database/records/luoForecastingCellState2026.yaml` | Primary Markdown validated | 5 protocols | `no_verifiable_code` | Exact trajectory preprocessing remains partial. |
| TRAILBLAZER | Curated | `database/records/nenerTRAILBLAZERGenerativeMulticellular2026.yaml` | Primary Markdown validated | 1 protocol | `no_verifiable_code` | Dataset identity remains provisional as `trailblazer2026_multicellular`. |
| scCADE | Curated | `database/records/ouScCADESuperiorTool2024.yaml` | Primary Markdown validated | 2 protocols | Both `code_evidence_linked` | Source-local Marson identity reconciled to the existing primary-T-cell screen; OOD selection details retained. |
| scVDM | Curated | `database/records/pengScVDMDiffusionModel2026.yaml` | Primary Markdown validated | 3 protocols | `no_verifiable_code` | Official repository contains model code but no recoverable response evaluator; unrelated generation and batch-correction tasks excluded. |
| U-Pert | Curated | `database/records/pengUnbalancedPerturbationDynamics2026.yaml` | Primary Markdown validated | 14 protocols | `no_verifiable_code` | Population mass is temporarily encoded as `COMP`/`composition`, with an explicit caveat that it is unconstrained abundance rather than true composition; exact evaluator revision unavailable. |
| CSTATE | Curated | `database/records/shankarCSTATEPredictingCellular2026.yaml` | Primary Markdown validated | 1 protocol | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| S1Pert | Curated | `database/records/shengS1PertScalableTargetSpecific2026.yaml` | Primary Markdown validated | 5 protocols | `no_verifiable_code` | Encoded as signed DE classification, not full-expression generation. |
| URFPert | Curated | `database/records/shengURFPertUnrolledRegulatory2026.yaml` | Primary Markdown validated | 5 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| Neural-network-free calibration | Curated | `database/records/sunNeuralNetworkFreeCalibrationMatches2026.yaml` | Primary Markdown validated | 9 protocols | `no_verifiable_code` | Supplementary/on-request code is not an immutable public repository; C2ST AUROC has inverse desirability (0.5 best). |
| OmniPert | Curated | `database/records/tajOmniPertDeepLearning2025.yaml` | Primary Markdown validated | 6 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| scVAEAT | Curated | `database/records/tangScVAEATIntegrativeAttentionAugmented2026.yaml` | Primary Markdown validated | 3 protocols | 2 `code_evidence_linked`; MAE `no_verifiable_code` | Released code resolves manuscript “R2” as squared Pearson; source-labeled Zheng processing retained under the existing Kang identity. |
| SPEAR | Curated | `database/records/vermaSpectralAdaptiveRepositioning2026.yaml` | Primary Markdown validated | 7 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| scOTM | Curated | `database/records/wangScOTMDeepLearning2025.yaml` | Primary Markdown validated | 2 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| WFR-MFM | Curated | `database/records/wangWFRMFMOneStepInference2026.yaml` | Primary Markdown validated | 1 protocol | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| CAPRA | Curated | `database/records/weiCAPRAPredictsSinglecell2026.yaml` | Primary Markdown validated; supplement role corrected | 25 protocols | 8 `code_evidence_linked`; 17 `no_verifiable_code` | Complete response, perturbed-reference, centroid-retrieval, and affected-gene threshold panels encoded. |
| CoupleVAE | Curated | `database/records/wuCoupleVAECoupledVariational2025.yaml` | Primary Markdown validated | 3 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| MRFlow | Curated | `database/records/yangMRFlowMechanismStructuredResidual2026.yaml` | Primary Markdown validated | 6 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| Correlational Lagrangian Schrödinger Bridge | Curated | `database/records/youCorrelationalLagrangianSchrodinger2024.yaml` | Primary Markdown validated | 2 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| InDyVAE | Curated | `database/records/yuInDyVAEInteractionDependencyaware2027.yaml` | Primary Markdown validated | 10 protocols | 3 `code_evidence_linked`; 7 `no_verifiable_code` | QC-pass rate excluded as a diagnostic; direct ATE, strength-stratified, and non-additive response metrics encoded. |
| PerturbLDM | Curated | `database/records/yuPerturbLDMConditionalLatent2026.yaml` | Primary Markdown validated | 8 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| BaiZe | Curated | `database/records/zengBaiZeMultiViewDynamic2026.yaml` | Primary Markdown validated | 3 protocols | `no_verifiable_code` | Exact evaluator revision not recoverable. |
| DELPHAI | Curated | `database/records/zhangDELPHAIPredictsHeterogeneous2026.yaml` | Primary Markdown validated | 7 protocols | `no_verifiable_code` | Exact harness revision not recoverable. |
| Deep generative drug-response framework | Curated | `database/records/zhangDeepGenerativeFramework2026.yaml` | Primary Markdown validated | 6 protocols | `no_verifiable_code` | Stated GitHub repository was inaccessible; L1000 is retained as a population-level profile resource, distinct from sci-Plex3 single-cell data. |
| GrnPFN | Curated | `database/records/zhangPredictingTranscriptionalInteractions2026.yaml` | Primary Markdown validated | 1 protocol | `no_verifiable_code` | Constituent screen identities remain provisional as `grnpfn_combination_screens`. |

## Batch totals

- Works accounted for: 35
- Curated Atlas records: 34
- Excluded/inactive works: 1 (scresid)
- Source-deferred works: 0
- New AtomicProtocols: 177 (62 from the final eight source recoveries)
- Final source state: all included works have validated, hash-bound primary Markdown
