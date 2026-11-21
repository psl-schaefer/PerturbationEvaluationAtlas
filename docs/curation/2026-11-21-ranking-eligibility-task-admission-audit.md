# Ranking-eligibility task-admission audit

## Question and rule

The schema-v4 migration temporarily removed the evidence for three operational
families used by the ranking-sensitivity analysis:

- differential-expression class precision;
- fixed-top-*k* DEG overlap;
- uncentered all-gene pseudobulk Spearman correlation.

This audit revisits every work that supported one of those families in Atlas
commit `6f6e858097c0d8135d27c609040906d73d35ce55`. A response-prediction context is
admitted only when the exact evaluated response is absent from task-specific
training and adaptation data. Random cell or replicate holdouts from an observed
exact condition are excluded. Metric incidence is reviewed separately: an
admissible task does not support a family when the paper evaluated a different
feature universe or response object.

The primary source for each paper is the canonical full text in LiteratureDB.
Local line references below identify the immutable document hash used for this
audit; DOI or arXiv links provide the public source.

## Outcome

All three families retain the required two-work support after task admission and
metric correction:

| Operational family | Valid independent works | Outcome |
| --- | ---: | --- |
| DE class precision | 2 | Retain: SPECTRA and S1Pert |
| Fixed-top-*k* DEG overlap | 3 | Retain: URFPert, scOTM, and DELPHAI OOD/scArchon |
| Uncentered all-gene pseudobulk Spearman | 2 | Retain: PerturbLDM and OmniPert |

The frozen support counts were too high because several monolithic legacy records
combined admissible and inadmissible tasks or assigned the wrong feature universe
to a reported metric. The correct response is source-backed recuration, not
permanent removal of the three families.

## Per-work decisions

### DE class precision

#### SPECTRA — admit and count

- **Context:** Virtual Cell Challenge CRISPRi perturbation-level holdout.
- **Task:** `{genetic: 1}`; `target_context_data: perturbation_responses_available`.
- **Split provenance:** 75/15/15 split by perturbation; every perturbation and all
  associated cells belong exclusively to one partition.
- **Family support:** class precision. The paper reports DEG-recovery classification
  and explicitly discusses expression precision in the same held-out benchmark.

The paper states that validation and test perturbations are never observed during
training and contrasts the perturbation-level split with a cell-level split
([primary source](https://doi.org/10.64898/2026.09.21.752624), LiteratureDB
`c916f9...md:46`). It defines the DEG classification evaluation at
`c916f9...md:48` and reports expression precision in the benchmark results at
`c916f9...md:61`.

#### S1Pert — admit and count

- **Contexts:** HepG2, Jurkat, RPE1, and K562 target-held-out screens.
- **Task:** `{genetic: 1}`; `target_context_data: perturbation_responses_available`.
- **Split provenance:** five repeated 70/10/20 target-level splits per cell line;
  all query-gene instances for one target remain in one partition.
- **Family support:** class-wise precision.

The target-disjoint construction is explicit in the benchmark description
([primary source](https://doi.org/10.48550/arXiv.2611.17705), LiteratureDB
`ca4743...md:315`), and class-wise precision is an explicit evaluation metric
(`ca4743...md:397`).

### Fixed-top-k DEG overlap

#### U-Pert — admit tasks, but do not count without additional metric evidence

- **Admissible contexts:** unseen genetic perturbations in Norman, Adamson, and
  Replogle K562; held-out sci-Plex drug–cell-line–dose–time tuples; held-out
  cytokine–donor conditions.
- **Tasks:** genetic compositions for the genetic screens, `{chemical: 1}` for
  sci-Plex, and `{biological: 1}` for the cytokine screen;
  `target_context_data: perturbation_responses_available`.
- **Family support:** unresolved for fixed-top-*k* DEG overlap.

The source calls the genetic cases unseen perturbation conditions
([primary source](https://doi.org/10.64898/2026.06.30.735555), LiteratureDB
`117833...md:71`) and defines each held-out sci-Plex response as a complete
drug–cell-line–dose–time tuple (`117833...md:82–86`). The full text available for
this audit does not define or report the legacy `common_degs` atomic protocol.
The task contexts should return, but this work should not support fixed-top-*k*
DEG overlap until the exact source table, supplement, or implementation is pinned.

#### URFPert — admit and count

- **Contexts:** single-gene condition holdouts in Papalexi, Adamson, and TianAct;
  held-out double perturbations in Wessels and Replogle.
- **Tasks:** `{genetic: 1}` and `{genetic: 2}`;
  `target_context_data: perturbation_responses_available`.
- **Split provenance:** single conditions use 70/10/20 condition-level splits;
  combinations train on all singles and half the doubles, with the other doubles
  divided between validation and test.
- **Family support:** common DEGs/top-100 DEG overlap.

The paper identifies all five evaluations as unseen perturbation regimes
([primary source](https://doi.org/10.24963/ijcai.2026/534), LiteratureDB
`fbe0f0...md:227`), defines the condition-disjoint splits at
`fbe0f0...md:233–235`, and names common DEGs over the top-100 panel at
`fbe0f0...md:237`.

#### scOTM — admit and count

- **Contexts:** leave-one-cell-type-out stimulation in Kang PBMC; the analogous
  held-out-cell-type belinostat evaluation in the Kaggle data.
- **Tasks:** `{biological: 1}` for IFN stimulation and `{chemical: 1}` for
  belinostat; `target_context_data: controls_only`.
- **Split provenance:** all stimulated cells of the target cell type are removed
  from training, while target-cell-type controls are retained for prediction.
- **Family support:** overlap with the top-100 ground-truth DEGs.

The exact held-out response is excluded from training by construction
([primary source](https://doi.org/10.3390/bioengineering12080884), LiteratureDB
`58fcd4...md:54–56`). The paper explicitly reports common DEGs among the top 100
at `58fcd4...md:209–219` and again in the data-scale sensitivity analysis at
`58fcd4...md:233–242`.

#### PerturbLDM — admit tasks, but reclassify the legacy overlap protocol

- **Admissible contexts:** held-out Tahoe drug–cell-line–dose tuples; held-out
  fetal-colon developmental stage; held-out lineage-specific PBMC IFN responses.
- **Tasks:** `{chemical: 1}` for Tahoe and biological-context interventions for
  the two transfer examples; Tahoe has
  `target_context_data: perturbation_responses_available`, while the PBMC target
  lineages retain controls and therefore use `controls_only`.
- **Family support:** all-gene Spearman, but not fixed-top-*k* DEG overlap.

Tahoe withholds 13,942 complete conditions while retaining the individual drug,
cell-line, and dose factor levels in training
([primary source](https://doi.org/10.64898/2026.08.07.743610), LiteratureDB
`950091...md:412`). The PBMC stimulated responses are withheld while matched
controls remain (`950091...md:423`). The DEG evaluation is threshold-defined
precision, recall, specificity, and F1 over a post-detection gene universe
(`950091...md:309`), not a fixed-top-*k* overlap score. The legacy
`common_degs` protocol should therefore be replaced by the reported DE
classification metrics rather than counted for top-*k* overlap.

#### DELPHAI — admit OOD and scArchon contexts; exclude IID exact-response reuse

- **Admitted contexts:** scPerturBench OOD leave-one-context-out and scArchon
  leave-one-out evaluations.
- **Excluded context:** scPerturBench IID, because half of the exact held-out
  response cells are added back to training.
- **Tasks:** dataset-specific biological or chemical intervention compositions;
  the OOD settings retain target-context controls but no target perturbation
  response, so `target_context_data: controls_only`.
- **Family support:** top-100 DEG overlap for scPerturBench OOD and top-20 DEG
  overlap for scArchon.

The paper distinguishes OOD from IID explicitly and states that the IID scenario
adds half of the held-out cells to training
([primary source](https://doi.org/10.64898/2026.07.01.735965), LiteratureDB
`2433d0...md:15`). It describes the held-out-patient OOD construction at
`2433d0...md:22`, the two benchmark harnesses at `2433d0...md:37`, and their
top-100 and top-20 DEG overlap metrics at `2433d0...md:41–46`.

### Uncentered all-gene pseudobulk Spearman

#### CFM-GP — exclude from this family

- **Legacy contexts:** PBMC IFN-beta, glioblastoma panobinostat, and StateFate
  cytokine evaluations.
- **Decision:** exclude. These are cell-level train/test partitions in which the
  exact evaluated condition appears in training.
- **Family support:** none after schema-v4 admission.

The primary paper describes training, validation, and test cells within the same
paired condition panels (for example LiteratureDB `0c5f63...md:506–522`) and
reports expression-profile Spearman on those partitions (`0c5f63...md:266–317`).
This agrees with the migration ledger's explicit exclusion of all three legacy
contexts. The paper's separate cross-species transfer experiment may be admitted
as a different task, but it does not establish the affected all-gene Spearman
protocol for the three excluded contexts.

#### PT-RAG — admit tasks, but move Spearman to a DEG feature family

- **Contexts:** Replogle–Nadig cross-cell-type, Replogle–Nadig
  cross-perturbation, and Norman cross-perturbation.
- **Task:** `{genetic: 1}`;
  `target_context_data: perturbation_responses_available`.
- **Split provenance:** target cell types retain few-shot perturbations in the
  cross-cell-type task; perturbations themselves are disjoint in the two
  cross-perturbation tasks.
- **Family support:** DEG-restricted Spearman, not all-gene Spearman.

The source specifies the two Replogle–Nadig splits
([primary source](https://doi.org/10.48550/arXiv.2603.07233), LiteratureDB
`ae70a7...md:153`) and the Norman 32/10/63 perturbation split at
`ae70a7...md:242`. Its metric is explicitly “Spearman DEG”
(`ae70a7...md:179, 215–222, 246–251`). The task contexts qualify, but the
legacy `feature_set: All` assignment does not.

#### DKO — admit the perturbation task, but exclude the reported Spearman from this family

- **Context:** K562 and RPE1 CRISPRi evaluation using only control cells for
  model training and perturbed cells for evaluation.
- **Task:** `{genetic: 1}`; `target_context_data: controls_only`.
- **Family support:** none for all-gene post-perturbation pseudobulk Spearman.

The perturbation task itself qualifies because training uses controls and the
perturbed transcriptomes are used only as ground truth
([primary source](https://doi.org/10.48550/arXiv.2510.03359), LiteratureDB
`e09267...md:66,177`). However, the reported expression Spearman concerns
control-cell reconstruction, while the perturbation evaluation compares scalar
KO-impact rankings and AUROC (`e09267...md:66–71,224`). It is not the legacy
all-gene pseudobulk Spearman construction.

#### CellTempo-Pert — admit tasks, but move Spearman to a DEG feature family

- **Contexts:** unseen Tahoe cell lines with known drugs; unseen Tahoe drugs in
  known cell lines.
- **Task:** `{chemical: 1}`. The unseen-cell-line arm should record its actual
  control availability after dataset-level verification; the unseen-drug arm has
  `target_context_data: perturbation_responses_available`.
- **Split provenance:** disjoint cell-line and drug test sets.
- **Family support:** DEG fold-change Spearman, not all-gene Spearman.

The source explicitly describes the two disjoint generalization tests
([primary source](https://doi.org/10.64898/2026.02.08.704720), LiteratureDB
`c837ec...md:446`). Its rank metric is “DEG Fold-change SCC” over the intersection
of predicted and ground-truth DEGs (`c837ec...md:475–487`). Therefore the task
qualifies but the legacy all-gene feature assignment does not.

#### OmniPert — admit and count

- **Context:** held-out perturbation–cell-line–dataset triplets across the pooled
  genetic and chemical corpus.
- **Task:** source-specific intervention compositions; the pooled result must
  retain `composition_reporting: pooled`;
  `target_context_data: perturbation_responses_available`.
- **Split provenance:** 90/10 split by unique triplet. The exact validation
  response is absent, although a perturbation may occur in another context or
  combination in training.
- **Family support:** Spearman similarity between predicted and experimental
  expression profiles.

The split is defined at the unique triplet level
([primary source](https://doi.org/10.1101/2025.07.02.662744), LiteratureDB
`b054aa...md:176–178`), and the source describes Spearman between predicted and
ground-truth profiles at `b054aa...md:309`. This supports the all-gene family
unless a pinned implementation establishes an additional feature restriction.

#### SPEAR — admit tasks, but move Spearman to a DEG feature family

- **Contexts:** Norman held-out singles, held-out doubles, and additive
  combinations; ComboSciPlex and Parse-PBMC held-out perturbation settings.
- **Tasks:** genetic, chemical, and biological intervention compositions as
  reported; `target_context_data: perturbation_responses_available`.
- **Family support:** ground-truth-DEG-restricted Spearman-LFC, not all-gene
  Spearman.

The source distinguishes additive combinations of observed single perturbations
from holdouts in which perturbation identities and all associated combinations
are excluded from training
([primary source](https://doi.org/10.64898/2026.11.02.763678), LiteratureDB
`2ce588...md:111`). It defines DE-Spearman-LFC as correlation restricted to
ground-truth DEGs (`2ce588...md:113,245`).

#### PerturbLDM — admit and count

The admissible contexts are described above. For the Tahoe held-out conditions,
the paper reports Spearman correlation on complete mean-expression profiles and
separately on matched-control-relative all-gene effects
([primary source](https://doi.org/10.64898/2026.08.07.743610), LiteratureDB
`950091...md:36–39,262,318,412`). The uncentered absolute-profile construction
therefore supports the affected all-gene Spearman family.

## Migration requirements

1. Preserve the CFM-GP exclusions in the migration ledger.
2. Replace each monolithic `reported_response_panel` with source-backed contexts;
   do not restore the legacy `mixed` labels.
3. Admit only DELPHAI OOD/scArchon contexts; record the IID context as excluded.
4. Restore protocols only where the metric incidence is source-correct:
   - retain SPECTRA and S1Pert class precision;
   - retain URFPert, scOTM, and qualifying DELPHAI top-*k* overlap;
   - retain PerturbLDM and OmniPert all-gene Spearman;
   - move PT-RAG, CellTempo-Pert, and SPEAR Spearman to DEG feature families;
   - remove DKO as evidence for post-perturbation all-gene Spearman;
   - do not count U-Pert or PerturbLDM as fixed-top-*k* overlap without a source
     that actually defines that construction.
5. Update the migration tool so an explicit, source-backed admission or
   replacement resolution is evaluated before the generic legacy-uncertainty
   rule. Otherwise the migration will continue deleting curated replacements.
6. Rebuild and rerun the eligibility audit only after the source records,
   migration ledger, and generated exports validate together.

## Eligibility implication

The apparent `99 → 97` reduction in the in-scope protocol universe is an
intermediate migration artifact. After applying the decisions above, none of the
three affected operational families loses the two-work threshold. Support counts
and individual protocol membership do change, so the final Atlas commit should
still be frozen as a new eligibility snapshot before the ranking-sensitivity
analysis is regenerated.
