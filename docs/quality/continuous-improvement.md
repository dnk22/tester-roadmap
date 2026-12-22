# Continuous improvement

<!-- docs-graph -->
```json
{"id":"QUALITY-IMPROVEMENT","kind":"standard","related":["QA-FINDING-MANAGEMENT","QA-QUALITY-ASSESSMENT","VERIFICATION-LOOP"]}
```
<!-- /docs-graph -->

A verified correction resolves a finding; it does not automatically improve the production process. At meaningful closure, distinguish isolated defects from recurring/systemic causes. Where a reusable prevention is justified, record evidence and cause, proposed prevention, affected rule/check owner, measurable acceptance and trade-offs. Prefer an existing deterministic CI guard or test, then shared component/architecture correction, then clarification of an existing rule; add a new rule only when necessary. Avoid a new guard duplicating an existing one or agent review of reliably machine-checkable assertions.

Loop: observation → verified cause (or qualified hypothesis) → bounded correction and retest → prevention proposal → PO/Architect discussion and PO-authorized knowledge change → apply in subsequent relevant tasks → assess effectiveness from actual evidence. No quota or automatic standards change. Store the proposal and evidence in existing task/finding management records, not graph nodes. Mít coordinates and proposes; cannot amend the Knowledge Docs, approve scope, waive gates or expand QA-PATROL/CD authority. No new scheduler or audit suite. Current [Governance](../governance/README.md), [Engineering](../engineering/README.md) and [Content Production](../content-production/README.md) own their respective rules.
