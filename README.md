# Perturbation Evaluation Atlas

An interactive, evidence-backed map of evaluation practices in single-cell
perturbation-response modeling.

This repository is the public-facing layer of a deliberately separated
workflow:

- **LiteratureDB** privately stores source papers and extracted Markdown.
- **MetricHub** is the private curation and analysis workbench.
- **Perturbation Evaluation Atlas** contains only an explicit, sanitized public
  export: research-ready CSV tables and derived JSON application assets.

Nothing becomes public merely because it exists in MetricHub. The export must
be run deliberately and rejects local filesystem paths in public fields.

## Prototype scope

The static React application provides:

- a dataset × task selector, defaulting to Replogle K562 essential × unseen
  single-gene prediction;
- reporting-tier, paper-role, date, and protocol filters (the combined tier
  view also retains older contexts whose tier has not yet been classified);
- the eight-band wide protocol matrix used in the manuscript exploration;
- compact hover previews and persistent paper/protocol evidence panels;
- automatic removal of unused papers and columns from the selected view.

No runtime server or database is required. The production build is ordinary
static HTML, CSS, JavaScript, and JSON and can later be hosted on GitHub Pages.

## Local development

```bash
npm install
npm run dev
```

## Refresh the public snapshot

Run this only after reviewing the private MetricHub curation state:

```bash
conda activate codex
python tools/export_from_metrichub.py --metrichub /absolute/path/to/MetricHub
```

The command writes public research tables to `data/` and derived application
assets to `public/data/`. `data/manifest.json` records the MetricHub commit,
record counts, and whether the source worktree was dirty when exported.

## Checks

```bash
npm run lint
npm run build
```

The domain model and publication boundary are documented in [CONTEXT.md](CONTEXT.md)
and [ADR 0001](docs/adr/0001-public-export-boundary.md).
