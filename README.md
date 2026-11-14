# Perturbation Evaluation Atlas

An interactive, evidence-backed map of evaluation practices in single-cell
perturbation-response modeling.

This repository is the canonical public home of the evaluation-protocol
ontology, curated records, registries, validation, research-ready CSV tables,
and the static interactive website. Private PDFs, extracted paper Markdown,
and local LiteratureDB paths are deliberately excluded.

## Repository structure

- `database/records/`: canonical AtomicProtocol, EvaluationContext,
  ReportingPipeline, and Evidence records;
- `database/datasets/`: controlled public dataset identities and aliases;
- `database/SCHEMA.md`: v3 ontology and controlled vocabularies;
- `data/`: generated research-ready CSV tables;
- `public/data/`: generated JSON assets consumed by the website;
- `src/`: static React interface.

## Application scope

The static React application provides:

- a dataset × task selector, defaulting to Replogle K562 essential × unseen
  single-gene prediction;
- reporting-tier, paper-role, date, and protocol filters (the combined tier
  view also retains contexts whose tier has not been classified);
- a v3 wide matrix separating evaluated object, metric, DE object, and
  cross-perturbation construction;
- compact hover previews and persistent paper/protocol evidence panels;
- automatic removal of unused papers and columns from the selected view.

No runtime server or database is required. The production build is ordinary
static HTML, CSS, JavaScript, and JSON and can later be hosted on GitHub Pages.

## Local development

```bash
npm install
npm run build:database
npm run build:data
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

## Checks

```bash
python -m unittest discover -s database/tests -v
npm test
npm run lint
npm run build
```

The domain model and publication boundary are documented in [CONTEXT.md](CONTEXT.md)
and [ADR 0002](docs/adr/0002-atlas-owns-public-database.md).
