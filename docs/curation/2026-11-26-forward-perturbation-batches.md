# Forward perturbation evaluations from the two November 26 batches

All 33 papers contribute a measured response under a held-out intervention or biological context. The selected experiments add 48 evaluation contexts, 56 atomic scoring protocols, 31 reporting pipelines and 190 evidence entries. 42 atomic protocols link to pinned implementation evidence. Coverage is scoped to the panels identified in each record.

## First batch

| Paper | Held-out experiment and scoring evidence |
|---|---|
| [scLong](../../database/records/baiScLongBillionparameterFoundation2026.yaml) | Norman K562, four target-visibility strata. Figure 2b reports MSE on post-perturbation expression and Pearson on expression changes. |
| [scButterfly](../../database/records/caoScButterflyVersatileSinglecell2024.yaml) | Withhold one PBMC cell type’s IFNβ response. Figure 4h scores mean stimulated expression by squared Pearson on the observed top 100 DE genes and counts the overlap of the observed and predicted top-100 lists. |
| [scFoundation](../../database/records/haoLargescaleFoundationModel2024.yaml) | Withhold Norman gene pairs. Figure 5b compares predicted and measured mean endpoint expression on the top 20 DE genes across three target-visibility strata. |
| [CrossSplit](../../database/records/heidariEvaluatingSingleCellPerturbation2026.yaml) | Withhold the Kang B-cell response to IFNβ. Figure 2A compares the predicted and measured expression shifts using Pearson delta with alternative control references. |
| [AmbiModBench](../../database/records/huangAmbiModBenchBenchmarkingGene2026.yaml) | Hold out RPE1 CRISPRi targets across six splits. Tables 3–4 score expression-change direction on 100 genes and compare it with the training-mean baseline. |
| [SafeDelta](../../database/records/liangSplitcontrolCriterionFewshot2026.yaml) | Hold out drug responses within a Tahoe target line after calibrating on 5 or 20 others. Figure 1b scores Pearson against responses constructed with independent scoring controls. |
| [Mechanisms Matter (v3)](../../database/records/qiMechanismsMatterTransportability2026.yaml) | Withhold perturbations within donor–activation contexts in Zhu CD4+ T cells. Figure 4 compares predicted and measured effects on selected response genes by Pearson. |
| [Generative Intervention Models](../../database/records/schneiderGenerativeInterventionModels2025.yaml) | Withhold the highest sci-Plex 3 dose one drug at a time. Figure 5 compares measured and predicted mean profiles by Euclidean distance across 50 markers. |
| [scDEBART](../../database/records/sungScDEBARTPredictingSilico2026.yaml) | Withhold HepG2 CRISPRi targets. Figure 2 evaluates cosine similarity on signed response vectors over six observed top-gene panels, from 50 through 500 genes. |
| [TDC-2](../../database/records/velez-arceSignalsCellsMultimodal2024.yaml) | Withhold RPE1 genetic interventions. Table 2 reports MSE of predicted versus measured mean expression on each intervention’s top 20 DE genes. |
| [scLDM (Wu et al.)](../../database/records/wuScLDMConditionalDiffusion2026.yaml) | Withhold Norman double perturbations. Figure 4g reports squared correlation on mean expression over variable genes for two illustrated pairs. |
| [GeneCompass](../../database/records/yangGeneCompassDecipheringUniversal2023.yaml) | Hold out Norman single and double perturbations. Figure 5b scores top-20 DEG MSE and Figure 5g identifies an explicitly withheld double. |

## Second batch

| Paper | Held-out experiment and scoring evidence |
|---|---|
| [DGP-LA](../../database/records/bieDynamicGraphPriorguided2026.yaml) | Hold out cellular contexts or both drugs and contexts in Tahoe and PBMC data. Figures 2–3 report delta Pearson and endpoint MSE across 2,000 variable genes. |
| [CloneOT](../../database/records/chenCloneOTPredictingClonespecific2026.yaml) | Withhold entire clones across three lineage-tracing datasets. Figure 3b scores predicted versus measured clone means using squared Pearson and Euclidean distance. |
| [Fan et al., cross-cell-line controls](../../database/records/fanZeroShotCrossCellLinePerturbation2026.yaml) | Withhold all perturbed Jurkat cells. Table 1 uses Jurkat controls and K562/RPE1 source responses and scores endpoint MSE and perturbation-centered Pearson. |
| [Cell-GraphCompass](../../database/records/fangCellGraphCompassModelingSingle2025.yaml) | Withhold Norman single and double perturbations. Figure 5a computes MSE, Pearson and delta Pearson after flattening test cell–gene entries. |
| [Hou et al., foundation models (v2)](../../database/records/houAccessibleReproducibleDeployment2026.yaml) | The revised paper uses control-only or static representations to rank response genes for single-TF perturbations. Figure 5e scores AUROC against the 100 largest measured changes. |
| [MultiCPA](../../database/records/inecikMultiCPAMultimodalCompositional2022.yaml) | Withhold THP-1 genetic combinations. Figure 2b evaluates RNA and protein means, with distinct feature panels. The paper and Wessels notebook differ on the number of combinations. |
| [BioPert](../../database/records/kaufmannBiologicalresponseCompoundRepresentation2026.yaml) | Hold out Tahoe compound clusters during fitting and supply each drug’s measured response in a reference line. Score Pearson between predicted and measured expression changes in the target line. |
| [Bison](../../database/records/liuBisonCrossDatasetLearning2026.yaml) | Withhold compound identities across eight training datasets. Tahoe Tables 6–7 score overall response and drug-specific deviations from the within-group mean. |
| [DeMixPert](../../database/records/liuDeMixPertDecomposedResponse2026.yaml) | Withhold individual genetic interventions or combinations. Table 1 scores condition-mean expression error on a frozen feature panel and on each condition’s top 100 observed DE genes. |
| [PertDCR](../../database/records/maPredictingContextAwareTranscriptional2026.yaml) | Withhold Jurkat single-gene interventions. Table 2 reports Pearson for endpoint expression and for expression changes across the measured gene panel. |
| [ChromaPert](../../database/records/ruanTranscriptomeChromatinInformedPrediction2026.yaml) | Withhold each of 18 K562 targets in CAT-ATAC. Table 1 uses paired chromatin information as input and scores RNA expression changes with Pearson. |
| [CODEX](../../database/records/schrodCODEXCOunterfactualDeep2024.yaml) | Withhold the second-highest dose in A549 for four sci-Plex2 drugs. Figure 3 scores mean endpoint expression across variable genes and separately on the top 50 DE genes. |
| [RELAY](../../database/records/sunRELAYRelationalInContext2026.yaml) | Withhold drug–cell-line coordinates in Tahoe under two training regimes. Tables 1–2 report mean-expression MSE, MAE and delta Pearson, with related measured responses available at inference. |
| [Tarikere, model selection](../../database/records/tarikereExploringRepresentationAwareModel2026.yaml) | Withhold 21 Adamson targets. Table 1 reports per-perturbation predictive R² for the retrospectively best fixed model among four candidates. |
| [GB-JEPA](../../database/records/wangGraphstructuredJointembeddingPrediction2026.yaml) | Withhold single or double genetic perturbations. Figure 5c pools gene-wise log-fold changes across interventions before computing Pearson. |
| [scPILOT](../../database/records/wangPredictingSingleCellPerturbation2026.yaml) | Withhold IFNβ-stimulated cells of one Kang PBMC type at a time. Figure 2 compares predicted and measured means across genes by squared Pearson. |
| [SynGeneFlow](../../database/records/wuSynergyAwareResidualFlow2026.yaml) | Withhold a Norman gene pair while observing both single responses. Figure 2 evaluates the non-additive RNA residual using MSE and Pearson. |
| [Yan et al., learnability](../../database/records/yanEvaluatingLearnabilitySinglecell2026.yaml) | Withhold Adamson interventions. Figure 2A scores delta Pearson for the Geneformer pretraining ablation. The caption and released plot code differ on the error bars. |
| [INVAE](../../database/records/yehHomogeneousSpaceConstruction2023.yaml) | Withhold one PBMC type’s IFNβ response while retaining its controls. Figure 3c scores mean expression across 2,000 highly expressed genes. |
| [Zhang et al., low-rank decoder](../../database/records/zhangLowrankDecoderBottleneck2026.yaml) | Withhold target-line CRISPRi interventions while training on other lines and other target-line interventions. Appendix Table 4 reports per-perturbation Pearson between expression changes. |
| [MultiPert](../../database/records/zhaoMultiPertAdversarialAlignment2026.yaml) | Leave one of nine THP-1 perturbations out. Figure 5A–C scores predicted and measured RNA and protein, with implementation-specific pooling across cell–feature entries. |

## Reproduction details

- **scButterfly.** The paper specifies sampling with replacement. The released correlation routine draws 80% of cells without replacement. Its observed top-100 panel uses Wilcoxon ranks, while the separate overlap routine uses t-test ranks.
- **scLong.** The Methods define per-cell error and a variance-based feature selector. The available GEARS evaluator scores condition means on DE indices, while the figure script reads precomputed scores. The exact route to the plotted values remains unresolved.
- **MultiCPA.** The paper describes six withheld THP-1 combinations. The public preprocessing notebook assigns four to its out-of-distribution split. The record preserves both counts.
- **Hou et al.** The imported v2 has a different experiment from the earlier candidate description. The record uses Figure 5e of v2, which ranks downstream response genes for a known perturbation. Its AUROC aggregation is unresolved.
- **GeneCompass and GB-JEPA.** GeneCompass computes condition means before scoring the top 20 DE genes. GB-JEPA concatenates log-fold-change vectors across conditions before scoring. The two aggregation orders have separate representations in the atlas.

## Validation

All 33 LiteratureDB work IDs resolve in the exported CSV and website data. The atlas semantic checks passed for all 1,535 protocols. All 887 code-evidence entries resolve to their cited revisions and line ranges. The database tests, website tests and production build passed.
