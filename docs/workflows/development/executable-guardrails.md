# HE-05 — Executable Guardrails

<!-- docs-graph -->
```json
{
  "id": "EXECUTABLE-GUARDRAILS",
  "kind": "standard",
  "authority": [
    "DEV-WORKFLOW",
    "ES-RULES",
    "DOC-GRAPH"
  ],
  "related": [
    "EXECUTION-GRAPH",
    "VERIFICATION-LOOP"
  ]
}
```
<!-- /docs-graph -->

PO approved 2026-12-17 ICT. Add deterministic checks to the existing Website CI job, not a new schedule, new required check name or runtime service. Existing tests and acceptance remain mandatory.

## Guardrails

| Check | Handling |
| --- | --- |
| Metadata syntax, IDs, required/conditional/authority/related references, role routing | Error |
| Execution DAG shape, unique nodes, missing dependencies, cycles, context IDs | Error |
| AG-04 required HE-04 bootstrap entries and file existence | Error |
| Canonical index shape, unique task IDs, valid status, open task record link/identity, immutable terminal history | Error |
| Existing ID removal or terminal task reopen vs verified base | Error; approved follow-up uses new ID |
| New relative Markdown link errors compared with verified base | Error |
| Pre-existing unchanged relative link errors | Report as debt, not PASS; full docs:validate remains strict and must be addressed before claiming reference audit acceptance |
| Unenrolled documents, size budget | Warning; never truncate mandatory context |
| Actual approval, semantic correctness, prose dependency semantics, authority conflicts, evidence applicability, external/anchor/path mentions | Manual mandatory review; automation cannot prove |

Use `pnpm --dir website docs:guard --ref VERIFIED_FULL_SHA` for strict guardrails, optionally `--base VERIFIED_BASE_SHA` for regression comparison. Existing CI uses the actual PR base or previous push SHA where available; otherwise strict mode. No blanket allowlist; report existing errors verbatim and fail for new errors. Do not weaken or bypass branch protection, tests or approval. Existing historical dependency prose (including PREPARED group exceptions) is not automatically parsed into a false task DAG. Review all actual dependency/owner/approval changes manually. A valid guard output is not permission, completion or a claim.

Run docs:test and docs:guard in Website CI before build, with read-only Git history and no persistent credentials. No changes to Database CI, deployment or publication workflows. If guard detects real error, correct the source or escalate; never change validator merely to make an invalid candidate pass. No generated cache. Full audit also uses existing docs:validate and manual reference audit for old unlinked path mentions and pinned historic approvals.
