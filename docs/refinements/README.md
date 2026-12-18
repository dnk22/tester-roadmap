# Phase refinement records

PO-approved 2026-12-18 ICT. Temporary, phase-scoped review working records and evidence pointers. Not a curriculum, standing standard, workflow, second task queue, or default context for an agent.

## When to use

When an implemented phase or module is reviewed and PO/Architect requests concrete refinements, record the approved changes in one phase-specific Markdown file here (e.g. `N02-CONTENT-REFINEMENT.md`). The responsible parent task remains the single task identity. For pre-merge feedback, continue on that same PR/branch; for already integrated work use the existing separately approved follow-up/CD method, never reopen a terminal task or use this folder as new execution authority. Ordinary internal corrections may use the existing verification loop without creating a separate file for every finding.

## Minimal record

- Parent task, approved scope/revision, relevant PR/candidate and review date.
- Actual finding or approved improvement, location/evidence, expected result and bounded changes; include acceptance and downstream impact as applicable.
- Actual closure evidence and limitations by pointer to the parent Task Record/PR; preserve review rounds where useful. Do not fabricate findings, tests or acceptance, copy a full report, or track lifecycle status separately.

The parent Task Record links only its applicable refinement file(s), with pinned approval identity; Implementation Status remains the sole task-state index. Mít passes the relevant scoped record to assigned affected roles, using existing role-specific CP/QP/PP or engineering standards and QA. Do not read all files in this folder for each phase, each agent or each scheduled intake. Keep phase-specific requests here rather than modifying general standards; only a genuinely transferable and separately approved rule belongs in its existing canonical standard.

## Retention and cleanup

Retain refinement records as project review evidence during development. At final task integration/compaction, preserve complete actual approval and closure evidence in reachable immutable Git revisions, and keep the parent evidence pointer resolvable under [ES-R10 and Compaction](../workflows/development/tasks/README.md#compaction). At project completion the PO may delete this entire working folder once all relevant tasks are terminal/compacted, required findings are closed or explicitly dispositioned, every evidence reference is pinned to a verified reachable revision (including after squash), and live links/dependencies are removed or replaced with immutable references. Do not delete the Git history or evidence referenced by active work. Remove any obsolete navigation references during cleanup. No automatic deletion, new archive tree, mandatory global read or new schedule.
