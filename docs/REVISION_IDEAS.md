# Revision ideas

This document records requested changes for later discussion and implementation.
Items here are proposals, not current application behavior.

## Matrix annotation-band hover details

**Status:** requested; not implemented  
**Recorded:** 2026-11-13

The colored annotation bands above the paper-by-protocol matrix should themselves
be inspectable. In particular, hovering over segments in the following rows
should show contextual information:

- **Metric** — for example, `Pearson`, `MAE`, or `MSE`;
- **Representation** — for example, `PBULK`, `SC`, or `DE`.

The interaction should make the column semantics easier to understand without
requiring the user to locate and open a filled paper–protocol cell first. The
hover treatment should be visually consistent with the compact previews already
used for papers and filled cells.

Questions to settle when implementing:

- what information belongs in each compact hover card beyond the label and a
  short definition;
- whether hovering should highlight the full span of affected protocol columns;
- whether the same behavior should extend to all annotation rows (metric group,
  reference population, feature set, size, space, and weighting).
