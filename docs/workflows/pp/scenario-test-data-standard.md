# Scenario & Test Data Standard — PP-03

<!-- docs-graph -->
```json
{
  "id": "PP-SCENARIO-TEST-DATA",
  "kind": "standard"
}
```
<!-- /docs-graph -->

PO-approved 2026-12-17 ICT — PP v1.0 standing standard for separately admitted Practice work. Read [PP index](README.md) and the actual approved scope. No new task, dependency, schema, engine, hosted mutation or release authority.

## Scenario

Use a credible task context, explicit requirements/business rules, relevant starting state and actions. Distinguish expected behavior, actual behavior and assumptions; intentionally seeded defects must be isolated, reproducible and pedagogically relevant, with solution/evidence notes rather than leaking answers by default. Allow legitimate alternative approaches and unexpected valid defects with evidence; do not claim seeded list exhaustive. Match scope, terminology and prerequisites to CP; provide required information or route gaps upstream. No arbitrary realism, forced number of defects, or unrelated complexity.

## Data

Use synthetic non-sensitive data, bounded seed/config, repeatable initialization and reset, relevant normal/edge/invalid cases where applicable, clear units and relationships. For stateful tasks define initial state, what can change and restoration/replay conditions. Separate learner-visible requirements and hints from internal expected results/test fixtures where useful; browser delivery is not a secure exam boundary. Never use real credentials, personal records, production DB, real customer endpoints or raw sensitive logs. For user-entered observations use safe samples/non-sensitive information under existing data contracts.

SQL tasks specify schema, dialect, seed, task constraints and expected query result or resulting state. API mocks specify routes, methods, request/response, business rules and error behavior needed for learning; label simulation limitations. See [Sandbox](practice-sandbox-standard.md). No arbitrary server-side execution.

## Handoff

Provide scenario, requirements/tasks, dataset/seed or fixture reference, known behavior/defects, expected evidence/outcome and limitations. Reuse existing canonical definition/config and fixtures where applicable; no second source of truth, new mandatory file or speculative runtime.
