# Executable Guardrails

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

Add deterministic checks to the existing Website CI job, not a new schedule, new required check name or runtime service. Existing tests and acceptance remain mandatory.

## Guardrails

| Check | Handling |
| --- | --- |
| Non-knowledge path under docs/ | Error; place product blueprints in curriculum/ and execution data in execution/ |
| Metadata syntax, IDs, required/conditional/authority/related references, role routing | Error |
| Capability contracts, stable unique IDs, exact routes, typed targets and acyclic hard prerequisites | Error; verification/feedback/conditional edges not forced into DAG |
| Execution DAG shape, unique nodes, missing dependencies, cycles, context IDs | Error |
| AG-04 required HE-04 bootstrap entries and file existence | Error |
| Canonical index shape, unique task IDs, valid status, open task record link/identity, immutable terminal history | Error |
| Existing ID removal or terminal task reopen vs verified base | Error; approved follow-up uses new ID |
| Existing terminal evidence URL (including fragment) replaced vs verified base | Error; retain original immutable pointer |
| New relative Markdown link errors compared with verified base | Error |
| Pre-existing unchanged relative link errors | Report as debt, not PASS; full docs:validate remains strict and must be addressed before claiming reference audit acceptance |
| CP/QP/PP required-context budget | Advisory reference (13,000 default and existing role/stage references); report new/growing context vs actual base, including all-conditional sensitivity; malformed routes/graph or missing required inputs remain errors |
| Unenrolled documents, other size observations | Warning; never truncate mandatory context |
| Actual approval, semantic correctness, prose dependency semantics, authority conflicts, evidence applicability, external/anchor/path mentions | Manual mandatory review; automation cannot prove |

The existing guard calculates required full-file whitespace-delimited word counts from the actual deduplicated resolver per explicit CP/QP/PP stage/role, and separately reports direct conditional-file words without selecting applicability. These are static estimates, not actual tokens or a runtime limit; L0/L1, separately supplied inputs, skills and L4 evidence are not included. Large conditional selections still require all applicable reads. Reference overruns and growth are warnings, not CI failures by word count. Compare exact base and candidate required and all-conditional closure; inspect added/removed IDs and explain growth or optimize redundant routing in the existing review. Never omit applicable reads or conflate all-conditional sensitivity with actual context; graph integrity and missing mandatory rules remain blocking.

Use `pnpm --dir website docs:guard --ref VERIFIED_FULL_SHA` for strict guardrails, optionally `--base VERIFIED_BASE_SHA` for regression comparison. Existing CI uses the actual PR base or previous push SHA where available; otherwise strict mode. No blanket allowlist; report existing errors verbatim and fail for new errors. Do not weaken or bypass branch protection, tests or approval. Existing historical dependency prose (including PREPARED group exceptions) is not automatically parsed into a false task DAG. Review all actual dependency/owner/approval changes manually. A valid guard output is not permission, completion or a claim.

For an existing INTEGRATED, RELEASED or CANCELLED row, the baseline comparison preserves the full evidence URL, including its fragment, even across the sole permitted terminal transition, INTEGRATED to RELEASED. Cancellation never satisfies integration/release dependencies or changes into a success status. A current-tree document move does not invalidate a historical pinned URL; no relocation exception is needed for such moves. Link display labels may change without changing the target. Initial authorized compaction from an active row may establish a new immutable reference. Preserve later release evidence in the separately authorized release record without replacing the original integration pointer. A genuinely necessary correction of a historical pointer requires separate explicit PO approval, preservation of the original evidence and a reviewed narrowly scoped migration; no general override flag, self-approval or automatic relocation exception. Strict mode without a base checks shape and pinning, not cross-revision preservation; use the actual base for regression verification.

Run docs:test and docs:guard in Website CI before build, with read-only Git history and no persistent credentials. The approved [CI scope policy](../../delivery/ci-cd.md) excludes enumerated non-runtime QA tooling from Database CI; deployment, publication authority, database tests and full applicable gates are unchanged. If guard detects real error, correct the source or escalate; never change validator merely to make an invalid candidate pass. No generated cache. Full audit across docs/, curriculum/ and execution/ uses existing docs:validate and manual reference audit for old unlinked path mentions and pinned historic approvals.

Website Regression runs the existing lesson-quality editorial lint before normal checks: `pnpm --dir website lesson:lint --base FULL_SHA`. ED-L01 internal marker comments and ED-L03 explicitly exposed answers after answer disclosure block only when unambiguous; ED-L02 adjacent glosses, ED-L04 vocabulary/number inconsistencies and contextual ED-L01/03 are location-specific warnings for independent LANG review. Diff-selected authored MDX, parsed without execution; ignore code/identifier examples and unchanged identical diagnostics, compare moves to their baseline. No historical sweep, no automatic rewrite or language PASS. Receipt discovery resolves the exact candidate's canonical admitted task records, not metadata diff membership; duplicate/missing/stale/unbound evidence remains fail-closed.
