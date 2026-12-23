# Quality & Corrective Development

<!-- docs-graph -->
```json
{"id":"QUALITY","kind":"router","related":["QA-QUALITY-ASSESSMENT","QA-INDEX","QA-FINDING-MANAGEMENT","CD-INDEX","QUALITY-IMPROVEMENT"]}
```
<!-- /docs-graph -->

| Scope | Canonical entry |
| --- | --- |
| Product quality and validation | [Quality standards](quality-standards.md) |
| Read-only deployed exploration and retest | [Quality Patrol](patrol/README.md) |
| Classification, evidence and lifecycle | [Findings standard](findings-standard.md) |
| Finding-driven authorized correction | [Corrective Development](corrective/README.md) |
| Shift-left prevention | [Continuous improvement](continuous-improvement.md) |

Use the QA or CD graph route for the actual assignment; the index is not execution permission. Reuse [Governance roles and harness](../governance/README.md), [Product Engineering](../engineering/README.md) and [Content Production](../content-production/README.md); do not duplicate their rules. QA-PATROL does not implement fixes; CD does not replace feature delivery or deployed retest. Mít orchestrates only.

Management evidence: [review findings on dev](../../execution/findings/review-findings.md), and branch-only `docs/qa/patrol-findings.md` and `docs/qa/patrol-coverage.md` on `qa/patrol`. These records, task state/evidence and prior execution reports are not graph nodes or standing rules. Consult relevant evidence separately. Patrol records remain on their operational branch; no QA→dev/main merge.
