# Perturbation evaluation admissions · 2 December 2026

The benchmark roster comprised 37 papers and one additional phase of the Broad Obesity competition. Of the 37 papers, 31 received new records, one expanded an existing record, three await evidence about the split, and two fall outside the Atlas prediction-task definition. Crunch 2 extends the existing competition record. The batch adds **206 atomic protocols**, **132 evaluation contexts**, **47 reporting pipelines**, **404 evidence entries** and **9 dataset records**.

The 11 previously curated framework references retain their existing page citations. Two of them, Marrakchi and Raju, also appeared in the session’s PDF review and are marked separately below. Little and Nugent belong to the DKO dataset study. The Turbine write-up, scPertEval and CellGemma were excluded from the original assignment.

The [subsequent source and code review](2026-12-02-atlas-gap-source-review.md) records corrections to these admission-time decisions. Counts in this document describe the original admission.

## Decisions by work

Protocol counts are additions relative to the existing Atlas record. A context can support multiple protocols, and a protocol can apply to multiple contexts.

| Candidate | Work | Disposition | Added protocols | Evaluation decision |
|---|---|---|---:|---|
| 01 | scDiVa | Deferred | 0 | Deferred. Figures 4c and 10 report Adamson and Norman scores. The primary text (lines 213–215 and 793–798) and available repository leave the identity of the held-out unit unresolved. |
| 02 | [C2S-Scale](../../database/records/c2s.yaml) | Added | 3 | Dong cytokine combinations, cell types and durations contribute three test tiers. Evaluation compares scGPT embeddings of generated and observed cells. The L1000 arm uses a bulk readout. |
| 03 | [EB-MoCAVI](../../database/records/EB-MoCAVI.yaml) | Added | 3 | Random target and pathway-cluster holdouts on the BMDM RNA arm. Optical features can be available for a test target. Optical-only scores are outside scope. |
| 04 | [Liu · Beyond the global trend](../../database/records/liuTranscriptionalPerturbationEffects2026.yaml) | Added | 7 | Five disjoint folds of CRISPRi targets in 12 screens. Outcome panels exclude each intervention’s own target gene. Fold membership is shared by the competing methods. |
| 05 | [VCR-Agent](../../database/records/jangAutonomousMechanisticReasoning2026.yaml) | Added | 4 | Drug-disjoint TahoeQA in five lines. DE and direction questions have separate F1 scores, with within-line, five-line mean and pooled summaries. |
| 07 | [Refara](../../database/records/zhouReferencecellDesignShapes2026.yaml) | Added | 9 | Control-reference allocation changes the measured error of the same prediction. The record distinguishes reuse and separation of the prediction and observation reference cells. The Sound Life sensitivity analysis does not establish donor–year withholding in the fitted predictor. |
| 08 | [CGC](../../database/records/cgc.yaml) | Added | 11 | The CD4 T-cell, cytokine and drug comparisons differ in the responses available in the target context. Replicate-based recovery and deterministic interaction recovery have separate scoring definitions. |
| 09 | [Zhu · AUPRC](../../database/records/zhuAUPRCMetricEvaluating2025.yaml) | Added | 9 | Kang cell-type holdouts and 100 withheld cell-type–compound combinations in Open Problems. PR integration in the BiB paper and companion R analysis receives a separate paper–code annotation. |
| 10 | [Wang · Reliable perturbations](../../database/records/wangReliableSinglecellPerturbations2026.yaml) | Added | 7 | The common test set for the quality-filtered retraining comparison holds out genetic identities. Replicate ceilings and the reliability of observed responses alone do not qualify as prediction endpoints. |
| 12 | GRNFormer | Deferred | 0 | Deferred. Section 4.2 (lines 103, 119–121) gives Perturb-seq response scores. The split unit is unspecified. The identically named repository checked on admission belongs to a different GRN inference paper. Bulk IC50 panels are outside scope. |
| 13 | [rbio1](../../database/records/istrateRbio1trainingScientificReasoning2025.yaml) | Added | 8 | PerturbQA binary gene-response calls include within-line and held-line generalization. Records distinguish the training and evaluation resources from the figure-specific scorer. |
| 15 | [CausalDiscrepancyVAE](../../database/records/zhangIdentifiabilityGuaranteesCausal2023.yaml) | Added | 5 | All 112 Norman double interventions are excluded during training. Appendix G includes RMSE, R² and MMD. The single-node experiment divides cells from already observed interventions. |
| 16 | [DCD-FG](../../database/records/lopezLargeScaleDifferentiableCausal2022.yaml) | Added | 2 | Intervention-disjoint evaluation within each of three melanoma environments. The released likelihood masks the targeted coordinate and averages over the full dimension. |
| 17 | [NODAGS-Flow](../../database/records/sethuramanNODAGSFlowNonlinearCyclic2023a.yaml) | Added | 2 | Three melanoma environments, five 90/10 intervention splits. The paper describes mean cellwise absolute residuals. Its evaluator compares conditional means before taking absolute errors. |
| 18 | [PACER](../../database/records/tornePACERAcyclicCausal2026.yaml) | Added | 2 | All cells from held-out intervention regimes are reserved within each melanoma environment. The public release leaves the exact absolute-error reduction unresolved. |
| 20 | [CellPLM](../../database/records/wenCellPLMPretrainingCell2023.yaml) | Added | 2 | Held-out Adamson perturbations and Norman double perturbations with one or two unseen constituents. The paper distinguishes nonzero expression entries and the top 20 DE genes. |
| 21 | [CellBench](../../database/records/xuCellBenchTaskdependentPerformance2026.yaml) | Added | 7 | Four RNA screens include held-out single targets and Norman combinations of observed singles. Delta errors, DE overlap and skill against zero change refer to different constructions. |
| 22 | [Sun · Beyond expression prediction](../../database/records/sunRethinkingPerturbationPrediction2026.yaml) | Extended | 22 | Expanded the workshop record using the bioRxiv manuscript. The revised experiment includes signal-strength strata, sparsity calibration and held-out sampling schemes. The existing work identity is retained. |
| 23 | [CITE-VAE](../../database/records/jiangLearningLatentDynamical2026.yaml) | Added | 9 | Two time-resolved stem-cell screens use leave-one-intervention-out evaluation. The held-out unit is the target gene. The appendix defines Δ Pearson at cell level and error metrics on pseudobulk profiles. Synthetic images are outside scope. |
| 24 | [CycSeq](../../database/records/liuCycSeqLeveragingCyclic2025.yaml) | Added | 3 | Scored forward predictions for held-out compounds in K562. The genetic validation scheme withholds a random sampling instance per knockout (Methods, line 90). Inverse reconstruction and that validation split are excluded. The public R² helper returns a training loss. How Table 2 obtained the reported R² is unresolved. |
| 26 | [PerturbMap](../../database/records/cuiPerturbMapCrossContextTransfer2026.yaml) | Added | 8 | Frangieh predictions can use the same intervention measured in other environments. Other interventions are available in the recipient environment. Jiang supplies a secondary test. |
| 27 | [VCLMU](../../database/records/miaoVCLMUMechanismCentricVirtual2026.yaml) | Added | 3 | Six downstream RNA screens with identity-disjoint holdouts. The appendix distinguishes an observed top-20 DEG ranking from predicted absolute mean shifts. Pretraining exposure is documented separately. |
| 28 | [W1-OT](../../database/records/chenFastScalableWasserstein12025.yaml) | Added | 3 | Held-out cell-type sci-Plex 3 comparisons. The scorer squares Pearson correlation and uses a diagonal-inclusive multibandwidth MMD estimator. Within-condition cell splits and 4i imaging are outside scope. |
| 29 | [CellTarNet](../../database/records/shankarCellTarNetSingleCellPerturbation2026.yaml) | Added | 7 | Norman gene-pair holdouts. The exact adjusted-Pearson formula and the distance and candidate set for PDS are unresolved in the available source. |
| 30 | [CellForge](../../database/records/tangCellForgeAgenticDesign2025.yaml) | Added | 18 | RNA arms of the held-out-perturbation benchmarks. Papalexi RNA is distinguishable from its protein measurements. Chromatin and protein-only outputs are excluded. |
| 31 | nHSIC-CBGM | Outside scope | 0 | Outside scope. Real TAURUS cells are edited between anatomical locations (Figure 3, line 105). The donor-specific intervention evaluation uses simulated cells (lines 312–316). |
| 33 | Marrakchi · Classifier discrimination | Framework | 0 | Already cited for framework interpretation. The observed intervention class serves as a discriminative target. The reported classifier evaluation does not establish forward generation of an expression response to an unseen intervention (lines 31 and 108). |
| 34 | [scEval](../../database/records/liuEvaluatingUtilitiesFoundation2024.yaml) | Added | 4 | Genetic response prediction in Norman, Adamson and Dixit. Appendix D.3 defines mean Pearson correlation across cells for each gene. Other foundation-model tasks are excluded. |
| 35 | [Broad Obesity · Crunch 2](../../database/records/broad_obesity_ml_competition_2025.yaml) | Extended | 2 | Extended the existing competition record. The official baseline defines 62 withheld day-14 conditions and requests 100 cells each. The executed metric uses guide-dependent centroids and a phase-specific MMD bandwidth. Crunch 3 inverse design is outside scope. |
| 36 | [CellDISECT](../../database/records/megasIntegratingMulticovariateDisentanglement2025.yaml) | Added | 6 | Kang stimulation and Haber infection RNA panels. For Haber, the focal cell type retains other conditions in training. Gene-wise Wasserstein distances are averaged. Organ and sex swaps in observational data are excluded. |
| 37 | [PertSpectra](../../database/records/changPertSpectraInterpretableMatrix2025.yaml) | Added | 2 | Norman and A549 have separate unseen-combination protocols. The notebooks use a shared predicted mean across held-out combinations. Figure 2 also pools these scores with held-cell singleton results, so its aggregate is excluded. Replogle only holds out cells from seen perturbations. |
| 38 | LAOT · Trackability regimes | Outside scope | 0 | Outside scope. The sci-Plex comparison splits cells within conditions. In the 2i series each time horizon supplies treated training cells (line 193). The held-cell-line OOD comparison uses AP-1 protein measurements (lines 269–271, 842). |
| 40 | [CARD](../../database/records/fanCARDCausalRepresentation2026.yaml) | Added | 15 | Five standard genetic screens plus held-out human islet gain-of-function and chemical experiments. Disease-axis projections and predictive uncertainty are ancillary analyses. |
| 42 | [D²R²](../../database/records/fanD2R2DiscreteDiffusion2026.yaml) | Added | 5 | Norman19 explicitly reserves gene combinations. H1 uses a saved held-cell split (Appendix, line 303), which leaves condition-level withholding unestablished. |
| 43 | [TranScouter](../../database/records/zhuStructuredStudyCrosscondition2026.yaml) | Added | 3 | Seen and globally unseen gene targets are evaluated in withheld line–cytokine environments using recipient controls. Performance is scored on up to 25 observed DE genes. |
| 44 | [PertOmni](../../database/records/longLearningPerturbationEffects2026a.yaml) | Added | 2 | Figure 3 predicts held-out CRISPRi gene-expression profiles in three cell lines by aggregating retrieved training responses. Separate text–transcriptome alignment and image retrieval panels are excluded. |
| 45 | CellScientist | Deferred | 0 | Deferred. Appendix C.1.3 and F.4 (lines 654–660, 716 and 1115) identify Norman and Papalexi RNA scores. The accessible release and paper do not establish which perturbations were withheld. LINCS and morphology experiments fall outside the readout scope. |
| 46 | [Huang · Well effects](../../database/records/huangCellLinesThat2026.yaml) | Added | 10 | Target line–compound response withheld. Same-well versus replicate-well truth, source well, control reference and availability of other target-line responses are distinguished. Descriptive replicate ceilings and negative controls are excluded. |
| 81 | [PerturbRx](../../database/records/inouePerturbRxLearningTreatmentConditioned2026.yaml) | Added | 3 | Appendix C.3 withholds all source rows for 42 drugs. Three scores use scFoundation embeddings of Tahoe transcriptomes. Random row splits and downstream bulk TCGA/PDX viability outcomes are excluded. |
| 83 | Raju · Directional coherence | Framework | 0 | Already cited for effect-size interpretation. The response geometry and split-half analyses quantify coherence of observed effects (lines 77–79). |

## Dataset records

- [balmas2025_ips2_monolayer](../../database/datasets/balmas2024_ips2_monolayer.yaml)
- [chang2025_a549_combinatorial](../../database/datasets/chang2025_a549_combinatorial.yaml)
- [feng2026_gw_ipsc](../../database/datasets/feng2024_gw_ipsc.yaml)
- [feng2026_ts_ipsc](../../database/datasets/feng2024_ts_ipsc.yaml)
- [ishikawa2023_renge_hipsc](../../database/datasets/ishikawa2023_renge_hipsc.yaml)
- [nourreddine2026_ipsc](../../database/datasets/nourreddine2024_ipsc.yaml)
- [perturbpair_mouse_bmdm](../../database/datasets/perturbpair_mouse_bmdm.yaml)
- [randolph2021_influenza_pbmc](../../database/datasets/randolph2021_influenza_pbmc.yaml)
- [son2021_nd_islet_scgof](../../database/datasets/son2021_nd_islet_scgof.yaml)

## Primary source files

All 37 scholarly source PDFs opened, rendered a first page, and matched the SHA-256 used for curation. These are formally laid-out preprints, proceedings papers or journal articles. A read-only check matched each of the 37 PDFs to a stored attachment on the corresponding Zotero parent. The PMC-hosted W1-OT PDF carries the *Bioinformatics* journal layout. The competition phase instead cites its organizer notebook and scoring code at immutable revisions. File hashes also identify the source used for the two framework-only checks.

| Work | Public source | PDF SHA-256 |
|---|---|---|
| scDiVa | [scDiva](http://arxiv.org/abs/2602.03477) | `b7f8751a154473b1e21613ea6dc433c5a5a3a33245ec97e476f8e8d9f12e0454` |
| C2S-Scale | [c2s](https://www.biorxiv.org/content/10.1101/2025.04.14.648850v1) | `cf061f69b748fa47225ba2f64b7fc5b6232f87b64e78a9b26188fae08b8f2dee` |
| EB-MoCAVI | [EB-MoCAVI](https://www.biorxiv.org/content/10.64898/2026.05.27.728345v1) | `00ade0a04f6877680207544a65b765437be8582f68e0cc199256034ad9bc1162` |
| Liu · Beyond the global trend | [liuTranscriptionalPerturbationEffects2026](https://www.biorxiv.org/content/10.64898/2026.10.05.756839v1) | `0e40370570abf3cbedd540901b9743b76b0b5943dc564c6cfc59f9d5e07ef047` |
| VCR-Agent | [jangAutonomousMechanisticReasoning2026](http://arxiv.org/abs/2604.11661) | `c564858afd784157da12285a35e551d679ca1e60c207c330171f8e97c747922b` |
| Refara | [zhouReferencecellDesignShapes2026](https://www.researchsquare.com/article/rs-11119348/v1) | `af9b99d64026c5506183610137d9280562ac17732e04241802c57e8fbff142e9` |
| CGC | [cgc](https://www.biorxiv.org/content/10.64898/2026.09.30.755756v1) | `0657b3f3696b1d0a8c38482c88923a8cfb5e9da303d055f2edabdf8857e2e77b` |
| Zhu · AUPRC | [zhuAUPRCMetricEvaluating2025](https://academic.oup.com/bib/article-pdf/26/5/bbaf426/64171629/bbaf426.pdf) | `212e90d70d7a62d46c12ec55ebd261f297e13ba884486cef17c7f5dd576decad` |
| Wang · Reliable perturbations | [wangReliableSinglecellPerturbations2026](https://www.biorxiv.org/content/10.64898/2026.08.11.744177v1) | `e91816cb01607458943295047526dec370f9c5d106f9773c3a289c4729c4e52f` |
| GRNFormer | [qiuGRNFormerBiologicallyGuidedFramework2025](http://arxiv.org/pdf/2503.01682v1) | `ac55c05ff73d6ef40b911458b5f3d651f78be567fe3276ed9b14fa8daf1bf88d` |
| rbio1 | [istrateRbio1trainingScientificReasoning2025](https://www.biorxiv.org/content/biorxiv/early/2025/08/22/2025.08.18.670981.full.pdf) | `e3656782318f8cc8b0d9fd4f3ea40ac94e985b7663e3eea390195e238c074761` |
| CausalDiscrepancyVAE | [zhangIdentifiabilityGuaranteesCausal2023](http://arxiv.org/pdf/2307.06250v3) | `db58274ece6295d877399d09d8e0ca236e59b6231b2a47eaf3b7bad13075634c` |
| DCD-FG | [lopezLargeScaleDifferentiableCausal2022](http://arxiv.org/abs/2206.07824) | `3c6660d1e4ffc97da1e2e54c7bdaff0399bba9686e72f5daec4968e334e9ca03` |
| NODAGS-Flow | [sethuramanNODAGSFlowNonlinearCyclic2023a](http://arxiv.org/pdf/2301.01849v1) | `a0868afbae03ccb50e467525fd1ee479a1e8d2bad334de6d780e36e428c601cb` |
| PACER | [tornePACERAcyclicCausal2026](http://arxiv.org/pdf/2605.15353v1) | `361fb34053db47afde27c2bbee180324127c0a0f3e9c1f7d390f1379acc9101b` |
| CellPLM | [wenCellPLMPretrainingCell2023](https://www.biorxiv.org/content/biorxiv/early/2023/10/05/2023.10.03.560734.full.pdf) | `9203db2f7ddbb8cc24f1a967c49a9cc19d334734ab000875f861fefc8c6e6e75` |
| CellBench | [xuCellBenchTaskdependentPerformance2026](https://www.biorxiv.org/content/10.64898/2026.04.01.714123v3.full.pdf) | `eccf1f242ff3d405c4632ce9c97c559572655c612030fd08d44d8906d7997514` |
| Sun · Beyond expression prediction | [sunRethinkingPerturbationPrediction2026](https://www.biorxiv.org/content/10.64898/2026.07.20.739620v1.full.pdf) | `443cd58871afd017067fb7af0622d92f8d8fe6bedddf07900794196cd9df5068` |
| CITE-VAE | [jiangLearningLatentDynamical2026](http://arxiv.org/pdf/2605.25581v1) | `600f55ac3814ba3e2deec3c69ccf43ddeae2a8bcb18bff98a914dcddaa95b9c9` |
| CycSeq | [liuCycSeqLeveragingCyclic2025](https://www.ijcai.org/proceedings/2025/1031.pdf) | `9d8745682dd0a564f6792d1102d9ead02a4732fd9b7592521a1f24aee0ca0c9b` |
| PerturbMap | [cuiPerturbMapCrossContextTransfer2026](https://arxiv.org/pdf/2607.28090v1) | `cf9bfafdfe15ea385493f5c55e752cebdf5be01fddcc96aa175426e0f9cb847d` |
| VCLMU | [miaoVCLMUMechanismCentricVirtual2026](https://arxiv.org/pdf/2610.04475v1) | `74dc6a4ad6a2dc072d787bde1c3f709984a24343c7a07e4c5d507260abf32d8a` |
| W1-OT | [chenFastScalableWasserstein12025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12261427/pdf/btaf253.pdf) | `a7681cc58dd22831b0d1aa72ee05cde5d4343d31480abe5831e5d7c936503ab3` |
| CellTarNet | [shankarCellTarNetSingleCellPerturbation2026](https://openreview.net/pdf?id=fd2dt4zOwa) | `cd336b738f000803a54553764e420dbb1ac64dc82ddd88e19150669e0162da3f` |
| CellForge | [tangCellForgeAgenticDesign2025](http://arxiv.org/pdf/2508.02276v1) | `fd64b55e6d712fdc7c4197b8a568ccfcddb0f27b2dd57a44e7226868d106b6cb` |
| nHSIC-CBGM | [traeubleWhenCovarianceNot2026](https://arxiv.org/pdf/2611.13748v1) | `3e88b160c6de76d09a9df92e269346741c75d671b231092f5f6bf58d26798c06` |
| Marrakchi · Classifier discrimination | [marrakchiScoreDistributionsNot2026](https://arxiv.org/pdf/2607.04595v1) | `3338f8a119527e6e48ae12897acb7f93f45db4b99a50f8fe3260dd116e9cf1f6` |
| scEval | [liuEvaluatingUtilitiesFoundation2024](https://doi.org/10.1002/advs.202514490) | `c67d46a732a2f5cfd921d25dcf02706d84bd49500bafd0ff9f010a6876a48026` |
| CellDISECT | [megasIntegratingMulticovariateDisentanglement2025](https://www.biorxiv.org/content/biorxiv/early/2025/06/06/2025.06.03.657578.full.pdf) | `7201d4b5940732a72aaa42e78b3ee34a89ef8de6c3a77766bf65846b7d311975` |
| PertSpectra | [changPertSpectraInterpretableMatrix2025](https://www.worldscientific.com/doi/10.1142/9789819824755_0033) | `23d2bbe7251e612e4a8978290db3714243ffd53a6a681b344e17aaac47507ea5` |
| LAOT · Trackability regimes | [jafariPositionTemporalMeasurement2026](https://openreview.net/pdf?id=lECKpTE1lW) | `1c3fa64b7982055cd20d7cef083f1a73097ca794e6cfd4107eb9ad0ba7398a13` |
| CARD | [fanCARDCausalRepresentation2026](https://www.biorxiv.org/content/biorxiv/early/2026/11/30/2026.11.26.769387.full.pdf) | `bdb576a5044c3c3d031f5c1b49e7c9f2ad6726246996fdfc0f8f2af57b7dae61` |
| D²R² | [fanD2R2DiscreteDiffusion2026](https://arxiv.org/pdf/2608.15288v2) | `a00b136450b5e7b7325d12091625fbfdb13cbe90329339f2b05f847943837bd4` |
| TranScouter | [zhuStructuredStudyCrosscondition2026](https://www.biorxiv.org/content/biorxiv/early/2026/08/05/2026.07.30.741892.full.pdf) | `c39d69ba8784a10b604b2393453c14d73819314c02b29c052ed43339355034e1` |
| PertOmni | [longLearningPerturbationEffects2026a](https://www.biorxiv.org/content/biorxiv/early/2026/06/26/2026.06.23.734145.full.pdf) | `e2928c45a088773b29b757f6ab458a800ea1b050de6c8dc17a4041a593b1d938` |
| CellScientist | [liCellScientistExecutionFeedback2026](https://arxiv.org/pdf/2605.07335v2) | `2513a0a12fee7cbaf01ecfed2995bd999c8454f1b33aeb97f885e86e3543ee4d` |
| Huang · Well effects | [huangCellLinesThat2026](https://arxiv.org/pdf/2611.01604v1) | `1a218056d4049dc5d249bab915621679f9dd49c1d3ddd85b3d8e3dd7a410c63d` |
| PerturbRx | [inouePerturbRxLearningTreatmentConditioned2026](https://arxiv.org/pdf/2608.21349v1) | `636e2ca1e5a24127281f88840506881021144e6ae4963db732a4c14e92eb1f80` |
| Raju · Directional coherence | [rajuDirectionalCoherenceEffect2026](https://arxiv.org/pdf/2604.16642v4) | `f224697ced3a2527046ac0ba76e5760b271b9dc0b4f5006aa1641818e63bd3e1` |

## Verification

- LiteratureDB validation reported zero errors and zero warnings. A read-only Zotero database snapshot linked all 37 scholarly parent items to a PDF attachment with the curated hash. The live Zotero API was inaccessible during this run.
- The paper-evidence verifier matched 283 new excerpts at their cited lines. One additional item cites the live competition rules and is marked external-only. Across the Atlas, 1,817 excerpts matched the pinned text and 27 entries have documented external-only sources.
- All 120 new or changed code excerpts matched the cited line ranges. Each file was retrieved from GitHub at the recorded commit and checked against its Git blob hash. Direct raw-file requests were unavailable. The 1,927 unchanged excerpts retain their previous verification against identical inputs.
- All 2,260 protocols passed the semantic audit. The target-policy audit covered every protocol. Across the Atlas, 400 policies remain explicitly unresolved in the sources. Paper–code discrepancy and evidence-specificity reports were regenerated. Specificity flags identify entries for editorial review.
- The public registry, CSV tables and website JSON were regenerated. A publication-boundary scan found no project-local paths in those files. Eight historical lines quoting third-party public source code contain original author paths. All eight precede this admission.
- All 11 pre-existing framework citekeys resolved to references and citations on nine distinct framework pages.
- All 171 database tests and 64 frontend tests passed. Content validation, lint and the production build passed.

The rebuilt Atlas contains 311 records, 117 datasets, 2260 atomic protocols and 9945 protocol–context rows. The context-row count in the export includes each applicable dataset and protocol and is distinct from the count of authored contexts above.
