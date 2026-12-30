# Agent Assignment Contract v1.2

<!-- docs-graph -->
```json
{
  "id": "ASSIGNMENT",
  "kind": "contract"
}
```
<!-- /docs-graph -->

Lightweight required information for each actual delegated subtask; message or structured note, no YAML infrastructure or extra queue entries. Extend MA-04. Mít confirms actual runtime capability before delegation; role/profile reference is not enough without context.

Use an admitted parent for implementation. For an actual QA-PATROL session or bounded read-only corrective intake under existing standing authority, use the actual session ID instead of inventing a parent task. Pin the applicable policy and exact deployment/finding evidence as relevant. Scope tools and outputs to the authorized session or pre-admission decision; preserve applicable QA evidence writes and ER requirements. A session assignment does not admit work, grant new access or authorize a source/queue write; follow the owning QA/CD workflow.

Use one pinned parent envelope plus compact per-instance overrides. Every instance receives the resolved contract before action; absent/ambiguous fields must be resolved, never default to broader authority.

```yaml
parent:
  task: <admitted task or actual session ID>
  approvedRevision: <immutable spec/standing authority>
  policy: <pinned standards, model policy, audience, common criteria>
  baseSha: <exact revision>
  constraints: <common permissions, tools, cost, safety and resource boundaries>
  dependencies: <verified shared input revisions and handoffs>
child:
  instance: <unique subtask and worker IDs>
  role: <AR profile, specialization, competency>
  objective: <stage/package, outcome, deliverable and applicable gates>
  inputs: <exact relevant knowledge, source, predecessor evidence, overrides>
  scope: <read/write, tools, isolated resources; explicit prohibitions>
  independence: <producer/non-author scope and actual upstream authorship>
  return: <evidence, result, actual runtime/model or UNKNOWN, gaps, limitations>
  handoff: <to Mít; no remote operations>
```

Only inherit verified common values; per-instance permissions, isolation, actual launch/return, outcome/gate and evidence cannot be inferred from the parent. No duplicate parent text per worker.

For CP/QP/PP AR-01–07 assignments, Mít pins the verified L2 decisions and applicable stage/package/gate IDs, policy revision, model/effort/tools, permissions and exact input/evidence in the existing contract; children load producer or reviewer context per HE-04 and independently expand relevant rules on uncertainty. A scoped handoff is not an approval or substitute for actual evidence. For CP assignments, resolve the applicable stage/role route from the [CP index](../content-production/lesson/README.md) and pin its relevant standards in `inputs` / `readScope`. The assigned role actually reads those documents before work; unrelated role instances and idle intake do not ingest them. If review adds a scoped refinement, supply only the task-linked refinement and affected artifacts to relevant roles; do not read all previous refinement records or turn phase-specific fixes into recurring standards. The existing role gates, independent child review of the exact integrated candidate, and Mít's orchestration/evidence checks still apply.

Example for CP-08: AR-06 Educational QA, computer systems fundamentals and software testing, beginner Vietnamese learner, review candidate L02 Summary/MDX/Research Brief/Instructional Plan on exact revision; read-only; independently verify unclear CPU/RAM/storage claims with primary docs and assess mechanism, depth, flow, examples, transferable understanding and assessment coverage; report prioritized evidence-backed findings, no bank changes/knowledge approval. For AR-05 include actual versions and allowed files; for AR-07 include test environment, exact candidate, safe fixtures and observed evidence. Mít may batch lessons if quality/context permits.

Required return: parent/revision/subtask, role/specialization, actual model/reasoning effort/tools if observable, fallback reason or UNKNOWN per [MA-03](agent-orchestration.md#ma-03--model-selection-and-resource-budget), exact input/candidate, scope read/written, actual COMPLETED/BLOCKED/FAILED (not acceptance), deliverable paths/diff/findings, gap log and verified references, actual checks/evidence, unresolved risks, independence disclosure and limits. Findings include location, observed vs expected, impact/severity, source/reproduction, correction and retest. Mít checks actual artifact identity, integration and evidence provenance/completeness; substantive PASS must come from the assigned independent child. Never mark child DONE as parent PASS. No new permission, cost, runtime entitlement or scheduler.

## QL assignment extension (2026-12-20 ICT)

For [QL-01–06](harness/verification-loop.md#ql-0106--content-quality-loop-po-amendment-2026-12-20-ict), use the existing contract with node/unit (or authorized OPT-01 package with retained stage IDs, risk and justification), attempt R0–R3, pinned PO blueprint and input revision, deliverable, criterion weights/hard gates, actual producer child identity and distinct independent reviewer child identity (never Mít). Expert reviewer receives approved pinned criteria, actual candidate and authoritative evidence; separate actual non-author assignment, not necessarily blind context or independently re-derived baseline. Preserve mandatory QP-04/PP answer-hidden checks and apply sanitized-bundle requirements for optional CP-08 learner diagnostics; follow [OPT-03 sanitized bundle](harness/verification-loop.md#opt-03--sanitized-answer-hidden-review-bundle) and disclose actual context/tool restrictions. Pin the stage-specific standards through CP/QP/PP routes, including when AR-06/07 review another profile's stage. Report observed model/effort, authorship/context limits, actual candidate revision, criteria evidence, findings/severity, fix owner, correction/retest and gate decision. No extra mandatory file or reviewer-of-reviewer recursion. Mít owns parent checkpoint and verifies actual handoff before releasing dependent work.

## Multi-instance assignment (MA)

Use the same contract for every instance even if several share an AR profile. Mít maintains a compact live assignment ledger and persists actual assignment/return evidence at meaningful recoverable checkpoints (not necessarily one Git commit per handoff) under the [Execution Report gate](harness/execution-audit.md#execution-report-gate), reconciles uncertain/in-flight instances, checks readiness and exclusive mutable-resource ownership before dispatch, and collects deliverables in dependency order. Actual runtime instance identifier/model may be unknown; use a local unique assignment ID and disclose uncertainty, not invented runtime telemetry. Distinct read-only reviews may share a pinned candidate. Record requested versus actual runtime identity/model/effort, actual launch/return observations, failed launches and reassignments, actual role/scope evidence, independence, deviations and candidate. No duplicate task claim, independent queue entry, new PR or remote write per instance. Report actual peak concurrency if observable; no fixed numerical agent ceiling. Follow [MA](agent-orchestration.md).
