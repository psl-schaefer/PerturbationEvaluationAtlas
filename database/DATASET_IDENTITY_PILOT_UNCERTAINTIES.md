# Dataset identity pilot: residual uncertainties

This report contains only unresolved or deliberately deferred questions after
checkpoint 1. Resolved aliases and deprecated identifiers are documented in the
corresponding `datasets/*.yaml` records with public evidence URLs.

## Active uncertainties

### Generic Replogle labels

- `replogle_k562_unspecified` does not establish whether the authors used the
  K562 essential-gene or genome-wide screen.
- `replogle_unspecified` does not establish a cell line or screen.

Both remain in `provisional_datasets.yaml`. They were not mapped from title or
publication alone because Replogle 2022 contains scientifically distinct K562
screens.

### X-Atlas/Pisces release provenance

The HepG2, iPSC, iPSC Multi-Diff, Jurkat resting, and Jurkat activated screens
are explicitly distinguished by X-Cell and therefore have separate canonical
records. The current public evidence is the X-Cell preprint; an independent
Pisces data-release page or accession was not identified in this checkpoint.
This limits provenance depth, not the screen boundaries.

The former grouped label `xatlas_pisces_jurkat` was not retained as an alias:
it denotes two experimentally distinct screens and therefore cannot resolve to
one canonical dataset without loss.

### sci-Plex-GxE scholarly registry link

The sci-Plex-GxE record is supported by DOI
`10.1016/j.xgen.2023.100487` and GEO `GSE225775`, but its originating paper does
not yet have a linked Atlas `work_id`. The dataset identity is resolved; only
the internal scholarly-record link remains to be added.

## Deliberate decisions, not uncertainties

- OP3 resolves to the Kaggle 2023 experimental cohort. Its relabelling,
  preprocessing, and benchmark split remain Evaluation Subset details on OP3
  contexts rather than defining another dataset.
- sci-Plex A549/K562/MCF7 and Givinostat-only evaluations resolve to the full
  sci-Plex 3 experiment. The exact cell-line or compound subset remains on the
  context.
- Haber day 3 and day 10 resolve to one H. polygyrus infection experiment;
  timepoint remains context metadata. The Salmonella experiment remains a
  separate canonical dataset.
- The Replogle–Nadig four-cell-line object remains a yearless collection because
  it spans Replogle 2022 and Nadig 2025 screens.
- `zhu2025_cd4_crispri` keeps the 2025 originating-preprint year even after the
  2026 journal publication.

## Count effect of reconciliation

The generated context table changed from 5,394 to 5,378 rows because aliases
and evaluation subsets that occurred together in one protocol context now group
under one canonical dataset. No AtomicProtocol was removed: the database still
contains 1,192 protocols and 1,448 evidence records.

The most common pilot dataset–task strata retain their distinct-paper counts:

| Canonical dataset | Modality | Generalization target | Papers before | Papers after |
|---|---|---|---:|---:|
| `replogle2022_k562_essential` | single gene | unseen perturbation | 52 | 52 |
| `replogle2022_rpe1_essential` | single gene | unseen perturbation | 45 | 45 |
| `norman2019` | gene combination | unseen combination | 53 | 53 |
| `srivatsan2020_sciplex3` | single compound | unseen perturbation | 22 | 22 |
| `srivatsan2020_sciplex3` | single compound | unseen context | 14 | 14 |
| `kaggle2023_single_cell_perturbations` | single compound | unseen context | 9 | 9 |
| `haber2017_hpoly_infection` | other stimulus | unseen context | 9 | 9 |
| `haber2017_salmonella_infection` | other stimulus | unseen context | 4 | 4 |

Two Nadig strata gain papers because previously provisional HepG2 labels now
resolve to the canonical screen: unseen-context 6 → 7 and
unseen-perturbation 16 → 17.
