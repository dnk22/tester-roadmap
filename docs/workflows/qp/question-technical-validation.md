# Question Technical Validation v1.0 — QP-05/06

<!-- docs-graph -->
```json
{
  "id": "QP-TECHNICAL-VALIDATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Read actual bank schema, implemented contracts and [CA-03](../../engineering/modules/quiz/question-bank-assessment.md), [CA-06](../../engineering/modules/content/versioning-i18n.md), [CA-08](../../engineering/modules/content/validation-acceptance.md), [SYNC-02](../../publication/dev-content-publication-automation.md), current approved runtime/migration/publication rules. Educational QA is separate. Do not create a second validator or change DB/API/engine for ordinary question authoring.

## Source and identity gates
- Canonical root question-bank/<domain>/<module>/<lesson>.json, existing physical schema (inspect actual wrappers/fields), unique global stable question IDs, option IDs, required metadata, valid references/status/lesson parents and answer IDs, correct single/multiple cardinality, supported content/Markdown; actual eligible counts and configured lesson/module coverage. No drafts/fixtures mistakenly eligible, answer-bearing translation/client artifact, new schema field or independently edited DB bank.
- Semantic changes to question meaning/options/key require increasing version per CA-06 and actual importer, preserving stable identity for same learning target; unrelated new objective gets new ID. Check wording/explanation/translation changes against actual version policy: no invented same-version exception or gratuitous semantic bump. Equivalent presentational changes only as allowed by actual guard; escalate conflict, no bypass. Preserve translation option IDs and version coherence or explicit fallback. Omission never archive/delete; explicit archive with rationale and sufficient coverage. No routine assessment version bump for ordinary bank edits; scope/rules/membership changes need separate approval.
- Existing account fixed assignment snapshots/history/receipts, guest current-version server grading/restart, progress/bookmark ownership and completion, exact-set grading and no public answer keys unchanged. Historical grades not regraded.

## Technical verification
From website/ use actual current package commands: pnpm questions:validate; pnpm questions:import --target local --dry-run when testing publication; isolated apply/no-op/replay if applicable. Verify supported syntax and actual disposable target, never an implicit remote. Reuse existing CI fixtures and validated planner; test changed versions, actual delta (adds/updates/archive/unchanged), target taxonomy, coverage, invalid input/atomicity, idempotence, stale version/retry, presentation-only pre-submit, correct scoring/explanation after submit, owner/persistence as relevant. Real disposable Auth/PostgREST/browser tests for material runtime risks per current task and existing CI; distinguish static/reference-model/mocked/real evidence. Applicable exact Website and Database CI mandatory, inspect actual results. No hardcoded counts or brittle sampled order; no test/engine/CI waiver. Actual changed candidate evidence and affected retest, NOT_RUN/limitations explicit. AR-05 only under separately scoped technical approval if existing tools cannot validate.

## Publication gate (after source acceptance)
Mít only under existing authorized SYNC/module operator scope. Reuse same import CLI and dedicated protected workflow; no per-content SQL migration, direct DB write, duplicate importer or FE global digest gate for question-only after QR runtime verified. Verify target project/role/credentials/TLS, exact approved merged source and CI, actual dependencies/registry/taxonomy and compatible API, plan freshness and serialized writer lock. Dry run, inspect scoped reviewed delta, atomic apply or NO_CHANGE, verify counts/IDs/versions/revision and actual API/representative flows. No silent archive, unrelated drift repair, implicit registry/Practice publication, migration, deployment or PROD. Actual activation/registration/protections and hosted authorization remain separate; source workflow merge is not operational success. If unavailable, record precise blocker; never bypass or claim import. Use redacted evidence only, no credentials, personal records or raw grading payloads in logs/artifacts. Report source and hosted states separately.
