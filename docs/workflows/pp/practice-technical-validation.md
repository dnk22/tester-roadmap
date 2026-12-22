# Practice Technical & Visual Validation — PP-06 / PP-08

<!-- docs-graph -->
```json
{
  "id": "PP-TECHNICAL-VALIDATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

PO-approved 2026-12-17 ICT — PP v1.0 standing standard for separately admitted Practice work. Read [PP index](README.md) and the actual approved scope. No new task, dependency, schema, engine, hosted mutation or release authority.

## Exact candidate checks

Use existing [CA-04](../../engineering/modules/practice/practice-architecture.md), [ENG-03](../../engineering/modules/practice/practice-engine.md), [PL](../../engineering/ui/design-system.md), [CA-06](../../engineering/modules/content/versioning-i18n.md), [CA-08](../../engineering/modules/content/validation-acceptance.md), [development workflow](../development/development-workflow.md) and actual contracts. Validate canonical JSON, stable IDs/slugs, related lesson/module, status/visibility, supported registry/config, definition/engine compatibility and locale/fallback. Maintain one canonical definition, no parallel metadata. Scope meaningful model/validation tests: normal, edge, invalid, equivalent valid solutions, relevant negative cases, feedback, completion and reset. Where applicable test known seeded defects and intended isolation.

Verify actual Guest/Account parity of learning behavior, distinct persistence, owner/version scoped draft/resume/reset, history/artifacts retained, pending vs confirmed, no false pass, idempotency and existing data/security rules where affected. Account AUTOMATIC must independently verify supported submissions; no client pass trust. No raw learner SQL/code/HTTP forwarded to BE. See [Evaluation](practice-evaluation-standard.md) and [Sandbox](practice-sandbox-standard.md) for applicable runtime isolation, resource/recovery, storage and no external access constraints. Do not add a new test framework, backend or schema solely for PP.

## Browser and visual acceptance

Actual candidate browser operation and real screenshots required by PL, including applicable desktop/tablet/mobile, sidebar/container, light/dark, VI/EN/fallback, initial/editing/error/submission/result/reset/resume and loading/pending states, keyboard/focus, touch and accessibility. Verify workspace behavior, layout, hierarchy, no overflow, no duplicated controls and useful feedback. Follow approved PL viewport/acceptance standards, not a new duplicate visual system. Automated screenshot diff optional; existing tests/CI mandatory. No fake device/hosted evidence. If capability missing, record NOT_RUN and keep gate pending.

## Handoff

Run actual scoped checks and existing CI on exact integrated candidate; record SHA, environments, commands/results, screenshots, limitations, findings and corrections/retests. AR-08 reviews actual candidate and evidence independently of author; Mít verifies integration and hands off for PO/Architect acceptance. Existing delivery/publication gates remain, no self-merge, no hosted writes or release from PP. Do not change historical versions or existing exercises automatically.
