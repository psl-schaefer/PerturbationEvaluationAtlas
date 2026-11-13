# Domain glossary

## MetricHub workbench

The private authoring environment in which evaluation-protocol evidence is
curated, validated, and revised. Content in the workbench is not public by
default.

## Public export

A deliberately generated, validated, and sanitized snapshot of selected
MetricHub records. A public export is the only path by which workbench content
enters the atlas.

## Evaluation context

One canonical dataset paired with one prediction task, represented by a
perturbation modality and generalization target. Matrix incidence is always
conditioned on exactly one evaluation context.

## Wide protocol

A reader-facing equivalence class of atomic evaluation protocols used as one
matrix column. It preserves distinctions considered capable of changing model
rankings while collapsing lower-level provenance displayed in the detail view.

## Atomic protocol

The most specific curated representation-metric construction reported by a
source. Multiple atomic protocols may support one filled wide-protocol cell.

## Evidence record

A public excerpt or pinned code reference supporting one or more curated
protocol claims, kept separate from its curator interpretation.

## Publication role

The mutually exclusive role used for this atlas: `benchmark_paper`,
`model_paper`, or `competition`.
