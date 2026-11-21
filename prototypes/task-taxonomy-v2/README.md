# Task-taxonomy v2 prototype

This throwaway prototype asks one question: can the proposed task taxonomy
represent the 40-paper pilot without `mixed`, percentage-based supervision
tiers, or paper-specific task labels, while retaining the distinctions that
the sources actually report?

The prototype is deliberately separate from `database/records/`. It records
the pre-migration pilot used to establish the production taxonomy, applies the
decisions in `pilot.yaml`, and writes three
generated artifacts next to this file:

- `pilot-contexts.generated.yaml`: the parallel context representation;
- `migration-ledger.generated.yaml`: every old context mapped to retained,
  split/replaced, or excluded outcomes;
- `task-taxonomy-v2-prototype.html`: a self-contained interactive review page.

Run it with:

```bash
ruby prototypes/task-taxonomy-v2/validate.rb --write
```

Then open `task-taxonomy-v2-prototype.html` directly in a browser. After the
production migration, regenerating the historical artifacts requires a
pre-migration records snapshot supplied via `TASK_TAXONOMY_RECORDS_DIR`.
Nothing in the canonical database or the public Atlas build is modified.

The prototype intentionally treats the existing 0/2, 1/2, and 2/2 statements
as already-curated knowledge. Its contribution is to normalize those statements
from free-text context details into the structured
`target_context_combination_component_support` field and, where the source
reports separate scores, into separate Evaluation Contexts.

Known zero support is explicit (`available: {genetic: 0}`), while an absent
support field means that the concept is not applicable or has not been curated.
