# Question Technical Validation — QP-05/06

<!-- docs-graph -->
```json
{
  "id": "QP-TECHNICAL-VALIDATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Read actual bank schema, implemented contracts and [CA-03](../../engineering/modules/quiz/question-bank-assessment.md), [CA-06](../../engineering/modules/content/versioning-i18n.md), [CA-08](../../engineering/modules/content/validation-acceptance.md), [SYNC-02](../../delivery/publication/automatic-dev-publication.md), current approved runtime/migration/publication rules. Educational QA is separate. Do not create a second validator or change DB/API/engine for ordinary question authoring.

## Source and identity gates
- Canonical root `question-bank/<domain>/<module>/<number>-<lesson>.json`, existing physical schema (inspect actual wrappers/fields), unique global stable question IDs, option IDs, required metadata, valid references/status/lesson parents and answer IDs, correct single/multiple cardinality, supported content/Markdown; actual eligible counts and configured lesson/module coverage. No drafts/fixtures mistakenly eligible, answer-bearing translation/client artifact, new schema field or independently edited DB bank.
- Semantic changes to question meaning/options/key require increasing version per CA-06 and actual importer, preserving stable identity for same learning target; unrelated new objective gets new ID. Check wording/explanation/translation changes against actual version policy: no invented same-version exception or gratuitous semantic bump. Equivalent presentational changes only as allowed by actual guard; escalate conflict, no bypass. Preserve translation option IDs and version coherence or explicit fallback. Omission never archive/delete; explicit archive with rationale and sufficient coverage. No routine assessment version bump for ordinary bank edits; scope/rules/membership changes need separate approval.
- Existing account fixed assignment snapshots/history/receipts, guest current-version server grading/restart, progress/bookmark ownership and completion, exact-set grading and no public answer keys unchanged. Historical grades not regraded.

## Technical verification
From website/ use actual current package commands: pnpm questions:validate; pnpm questions:import --target local --dry-run when testing publication; isolated apply/no-op/replay if applicable. Verify supported syntax and actual disposable target, never an implicit remote. Reuse existing CI fixtures and validated planner; test changed versions, actual delta (adds/updates/archive/unchanged), target taxonomy, coverage, invalid input/atomicity, idempotence, stale version/retry, presentation-only pre-submit, correct scoring/explanation after submit, owner/persistence as relevant. Real disposable Auth/PostgREST/browser tests for material runtime risks per current task and existing CI; distinguish static/reference-model/mocked/real evidence. Applicable exact Website and Database CI mandatory, inspect actual results. No hardcoded counts or brittle sampled order; no test/engine/CI waiver. Actual changed candidate evidence and affected retest, NOT_RUN/limitations explicit. AR-05 only under separately scoped technical approval if existing tools cannot validate.

## Editorial tooling and presentation verification

The actual Quiz renderer supports block Markdown in stems/explanations (paragraphs, lists, tables, code, local images), and an inline option renderer. Inspect the implementation and validate complex changed items on desktop and narrow mobile: complete visible conditions, table/code access without inaccessible overflow, usable labels/images/alt text, emphasis, locale fallback, randomized options, and no authored feedback/key before the applicable submission. Test affected post-submit feedback; screenshots or actual browser findings should bind to the candidate. Do not require a screenshot per simple item or add a gate. Unsupported needed formats are a technical gap for separate approval.

The planned lightweight `questions:lint` is an advisory diagnostic beside (not a replacement for) `questions:validate` and actual version/publication guards. Until implemented use QED/manual checks. Candidate heuristics: unusually conspicuous keyed option, suspicious absolute/trick or negative wording, missing MC selection count, duplicate/near-duplicate options, position-dependent references, repeated adjacent parentheses/terminology/number formatting, and same-version changes to stem/options/key needing CA-06 classification. No stem, sentence or explanation length threshold, no fixed option-position quota (randomized runtime), no autofix or automatic version bump. Distribution is descriptive only. Calibrate with positive/negative fixtures and actual corpus labels (valid/false positive/uncertain); report only introduced warnings against base when integrated, no new CI lane or warning-only failure. Keep keys/feedback out of public lint output. Hard structural/version failures still belong to existing validators and publication guards.

The planned `questions:review-bundle` automates the [Educational QA](educational-qa.md) projection, not isolation. Keep output out of tracked source, public assets and logs; test positive/negative leak controls, including nested fields and locale. Until implemented use the existing verified OPT-03 procedure. These specifications do not introduce executable commands; evidence actual tool availability and calibration before invoking them.

## Source handoff
AR-07 records exact candidate technical checks and affected source/isolated evidence. AR-08 independently reviews QP-06. Actual hosted operation and receipts follow [Question Bank validation and import](../../delivery/publication/publication-runbook.md) and [DEV synchronization](../../delivery/publication/automatic-dev-publication.md), not QP authority.
