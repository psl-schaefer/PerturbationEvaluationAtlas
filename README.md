# Perturbation Evaluation Atlas

An interactive, evidence-backed map of how models are evaluated against
perturbation responses measured by single-cell RNA sequencing.
The focus includes expression profiles and outcomes derived from them, such as
differential expression and cell-state proportions.

This repository is the canonical public home of the evaluation-protocol
ontology, curated records, registries, validation, research-ready CSV tables,
and the static interactive website. Private PDFs, extracted paper Markdown,
and local LiteratureDB paths are deliberately excluded.

## Repository structure

- `database/records/`: canonical AtomicProtocol, EvaluationContext,
  ReportingPipeline, and Evidence records;
- `database/datasets/`: controlled public dataset identities and aliases;
- `database/SCHEMA.md`: v3 ontology and controlled vocabularies;
- `database/TARGET_GENE_POLICY_AUDIT.md`: corpus-wide target-handling counts, family splits, replication thresholds, and unresolved work-level cases;
- `database/audit_outputs/target_gene_policy_review.csv`: machine-readable protocol-level target-policy audit;
- `data/`: generated research-ready CSV tables;
- `public/data/`: generated JSON assets consumed by the website;
- `src/`: static React interface.

## Website

The static React application is a living evaluation knowledge base for
intervention-conditioned single-cell response prediction. It provides:

- an editorial homepage explaining the project and its graphical abstract;
- an interactive and accessible Evaluation Framework assembled from
  structured ontology data and concise Markdown topic pages;
- the original dense Evaluation Atlas heatmap and evidence panels;
- a paper catalogue filterable by publication role, dataset, prediction task,
  perturbation modality, generalization target, and publication year;
- an evaluation-diversity analysis (`#/analysis/evaluation-diversity`, linked
  from the homepage) with a census of protocol disagreement between works, the
  effect of protocol choice on model rankings, and a protocol-pair explorer;
- a deliberately curated software overview; and
- citation, contributor, and contribution information.

No runtime server or database is required. The production build is ordinary
static HTML, CSS, JavaScript, and JSON. A GitHub Actions workflow validates,
tests, builds, and deploys the site to GitHub Pages from `main`.

### Editing website content

The homepage and framework explanations are ordinary Markdown files in
`content/pages/`. Edit `content/pages/home.md` to change the homepage narrative
without touching React code. Page images belong in `public/assets/` and can be
inserted with Markdown such as `![Description](/assets/example.png)`.

The visual framework and accessible hierarchy are generated from
`content/ontology.json`. Every ontology node names its Markdown page. References
live in `content/references.json`; cite them from Markdown with the same stable
citekeys used elsewhere, for example `[@schaferTowardsPrincipledEvaluation2026]`.
The build fails if a page, internal framework link, or citekey does not resolve.

The small software catalogue is maintained in `content/software.json`, and team
information is maintained in `content/team.json`.

The evaluation-diversity page reads its prose from
`content/pages/evaluation-diversity.md`, where fenced `chart` blocks place the
charts listed in `content/charts.json`. Its data are a frozen snapshot in
`public/data/analyses/evaluation-diversity/`, exported by
`analyses.web_export` in scPertEval-reproducibility. The manifest there records
the Atlas and scPertEval revisions and the source-data checksums. Replace the
snapshot only by rerunning that export.

## Local development

```bash
npm install
npm run validate:content
npm test
npm run dev
```

## Maintainer-only bibliographic sync

The committed public work registry contains only sanitized citation metadata,
document hashes, and public source URLs. Maintainers with a local LiteratureDB
checkout can refresh it explicitly:

```bash
npm run sync:registry
```

This command does not copy PDFs, extracted Markdown, or local artifact paths.
Committed public metadata for a code-only `model_release` is retained when no
corresponding scholarly work exists in LiteratureDB. Missing papers and other
scholarly evidence still stop the sync.

## Checks

```bash
python -m unittest discover -s database/tests -v
python database/audit_v3_semantics.py
python database/audit_target_gene_policy.py
npm run validate:content
npm test
npm run lint
npm run build
```

The domain model and publication boundary are documented in [CONTEXT.md](CONTEXT.md)
and [ADR 0002](docs/adr/0002-atlas-owns-public-database.md).
