# ADR 0001: Keep public publication explicit

- Status: superseded by ADR 0002
- Date: 2026-11-13

## Context

MetricHub is a private research workbench. Its curation is backed by private
LiteratureDB artifacts and may contain unfinished analyses. The atlas must make
the structured evidence public without making workbench contents public by
accident.

## Decision

PerturbationEvaluationAtlas is a separate, static public application. It owns
the public website, versioned CSV snapshots, derived JSON assets, and public
schema documentation. During the preprint revision, MetricHub remains the
canonical authoring environment.

Data enters the atlas only through an explicit export command. The export:

1. selects named public tables;
2. enriches them with public LiteratureDB metadata;
3. maps publication roles for the public interface;
4. scans generated records for private filesystem references; and
5. records the source commit, dirty state, and generation time.

The browser never reads MetricHub or LiteratureDB directly.

## Consequences

- Local curation remains private by default.
- A public snapshot can be inspected and cited independently of the website.
- The public application can be hosted as static files without a server.
- Corrections are made in MetricHub and deliberately re-exported during this
  phase.
- Migrating canonical ownership of the structured evidence to this repository
  remains a later, explicit decision.

