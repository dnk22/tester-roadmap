# QA-PATROL v2.0 — Continuous Product Quality & Improvement

PO approved 2026-12-17 ICT. One patrol team, one existing QA schedule revised to every six hours, one Mít orchestrator. Find actual Bugs and propose useful product CRs. No separate UX-PATROL, AT suite, corrective-development authority, product edits, code-quality optimization or duplicate-code audit. The scope is open-ended user-facing quality, not a mandatory checklist.

## Read by assignment
| Role/stage | Required reading |
| --- | --- |
| Mít / all | [Workflow](quality-patrol-workflow.md), [Rules](quality-patrol-rules.md), [Daily operation](daily-operation-standard.md), [Findings](finding-management-standard.md), [Coverage](coverage-tracking-standard.md) |
| AR-07 / exploration | [Exploratory testing](exploratory-testing-standard.md), [Evidence](finding-evidence-standard.md), relevant approved product contract |
| AR-04 / UX, any role proposing CR | [Quality assessment](quality-assessment-standard.md), [Product improvement](product-improvement-standard.md), [Evidence](finding-evidence-standard.md) |
| Any assigned child | [Competency profiles](agent-competency-profiles.md), applicable standards and bounded assignment |
| AR-08 / verification | [Evidence](finding-evidence-standard.md), [Findings](finding-management-standard.md), actual observation/contract |

Shared authority: [MA](../agents/multi-agent-execution-protocol.md), [AR](../agents/role-framework.md), [assignment](../agents/task-assignment-contract.md), [KG](../agents/knowledge-gap-protocol.md), [UI feedback](../ui/ui-feedback-stability.md), existing shared and feature-specific specs. Read only applicable documents. Current approved v2.0 supersedes v1.3 bug-only limits, old daily/two-hour cadence and conflicting patrol-specific role restrictions; safety/model/cost/one-writer rules remain. Immutable historical prompt/evidence retain their original versions.

Operational records on qa/patrol only: docs/qa/patrol-coverage.md and docs/qa/patrol-findings.md. Do not merge QA records into dev/main. Legacy bug-register path is retired; its original evidence remains in immutable Git history. Existing architecture review-findings.md on dev is separate and unchanged. Coverage and findings are not execution authority; separate [CD v1.0](../cd/README.md) governs idle-only corrective implementation. Runtime schedule configuration is separate from Git policy; revise the existing QA schedule only, verify actual cadence, never create a duplicate.

Apply [QA-R34 — Retest First](coverage-tracking-standard.md) for eligible deployed retests before changed-area checks or new exploration. Retest does not grant CD authority.
