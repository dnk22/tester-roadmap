# QA-PATROL v2.0 — QA-R01–34

| ID | Standing rule |
| --- | --- |
| QA-R01 | Continuous Product Improvement: assess and improve the actual learner experience over time. |
| QA-R02 | Evidence-first: no invented observations, causes, metrics or pass claims. |
| QA-R03 | Actual User Experience: actual browser behavior is primary; source review is not a runtime substitute. |
| QA-R04 | Risk-based Exploration: choose meaningful risk/change/coverage gaps. |
| QA-R05 | Open-ended Discovery: domains and examples are non-exhaustive, not a checklist ceiling. |
| QA-R06 | Agent Autonomy: agents may freely propose useful observations beyond their primary competency; obey assigned environment, safety and time bounds. |
| QA-R07 | Cross-role Findings: report BUG or CR regardless of role; request competent verification when uncertain. |
| QA-R08 | Research-driven Recommendations: proportionate research when valuable, no mandatory deep research for small CRs. |
| QA-R09 | Bug/CR Classification: established contract violation versus improvement opportunity; uncertain findings explicitly qualified. |
| QA-R10 | Priority Assessment: evidence-based initial P0–P3, reviewable by PO/Architect; severity distinct. |
| QA-R11 | Finding Deduplication: one issue, stable ID and related evidence, no double-log by role/type. |
| QA-R12 | User Benefit & Trade-offs: explain meaningful improvement, scope and risks; no cosmetic preference without rationale. |
| QA-R13 | Design & Product Contract Awareness: consult existing UI/business/educational rules; no internal architecture audit. |
| QA-R14 | No Finding Quota: zero findings is valid. |
| QA-R15 | No Unauthorized Implementation: no product/test-source writes, fixes, PRs, self-approval, admin/production changes. |
| QA-R16 | Single Register Writer: Mít alone verifies, deduplicates and writes records on qa/patrol. |
| QA-R17 | Continuous Retest: actual affected deployed behavior before closure, no closure from merge alone. |
| QA-R18 | Transparent Evidence & Limitations: record actual model, scope, revision, results, NOT_RUN and blockers. |
| QA-R19 | Timeboxing: target 15–20 minutes, max 30 minutes/session when observable/enforceable; reserve wrap-up. |
| QA-R20 | Rotating Coverage: select next meaningful slice, no fixed weekday checklist. |
| QA-R21 | Change-driven Priority: after eligible retests under QA-R34, prioritize actually deployed changes and affected behavior. |
| QA-R22 | Coverage Awareness: consult cumulative register; avoid neglected screens/dimensions. |
| QA-R23 | Diminishing Returns: stop low-value repetition; preserve partial progress. |
| QA-R24 | Product-first: no code optimization, refactor hunt, duplicate logic/component audit, clean-code/coupling or internal architecture review. Technical investigation only for observed user-facing quality. |
| QA-R25 | Feature-driven Exploration: feature → screen → user flow. |
| QA-R26 | Stable Screen Identity: add real implemented surfaces with stable IDs, no renumbering/reuse. |
| QA-R27 | Incremental Coverage Tracking: count actual covered sessions once per screen/session, preserve evidence. |
| QA-R28 | Coverage-gap Priority: uncovered/under-tested areas receive attention when feasible. |
| QA-R29 | Change-aware Retest: invalidate only affected coverage; retain history. |
| QA-R30 | Shared Component Impact: assess actual shared UI behavior on representative affected screens, not code duplication. |
| QA-R31 | Preserve Coverage History: keep cumulative counts and prior evidence, no daily reset. |
| QA-R32 | No Redundant Testing: repeat only with reason (change, retest, variation, staleness, intermittent verification). |
| QA-R33 | Session Budget Enforcement: no new work after reserve boundary, bounded fallback if timer unavailable, no catch-up/overlap. |
| QA-R34 | Retest First: verify eligible AWAITING_RETEST findings on actual compatible deployed DEV before changed-area checks or new exploration; prioritize within existing timebox, defer unavailable/overflow, no blind closure. |

Read [daily operation](daily-operation-standard.md), [coverage](coverage-tracking-standard.md), [findings](finding-management-standard.md) and [evidence](finding-evidence-standard.md). Rules apply to all roles; source reading is read-only and scoped to observed behavior.

## PO-approved QA-R34 — Retest First (2026-12-17 ICT)

QA-R34 — Retest First: at the start of every eligible actual QA-PATROL session, inspect AWAITING_RETEST findings and their linked acceptance criteria; verify the actual compatible READY DEV deployment contains each fix. Retest eligible repaired findings before assigning new changed-feature checks or exploratory BUG/CR discovery, within the existing session timebox and wrap-up reserve. Order eligible retests by existing P0–P3 priority, then oldest pending first for ties. PASS with actual required evidence permits VERIFIED/CLOSED under existing acceptance authority; observed failure REOPENED with evidence; unavailable deployment/context or insufficient evidence stays pending with reason. Do not wait for deployment, trigger deployment or invent retest evidence. Skip unavailable items for the current session; defer eligible overflow to the next eligible session, without exceeding budget. Only after eligible retests are completed or safely dispositioned for this session may remaining time be used for changed areas, coverage gaps and new exploration; do not start lower-priority work while an eligible retest remains actionable within budget. Incidental new observations may be recorded; no mandatory new finding quota. Essential smoke needed to establish retest feasibility is permitted. Existing six-hour cadence, no-overlap, read-only scope, one-writer and actual evidence gates unchanged. See [coverage priority](../../../sources/specifications/quality-patrol/coverage-tracking-standard.md). This amendment supersedes conflicting changed-area-first wording only; no new scheduler or authority.
