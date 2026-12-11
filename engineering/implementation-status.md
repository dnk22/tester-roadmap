# TesterLab — Implementation Status

This file on origin/dev is the authoritative execution queue. It is not a substitute for approved specifications. Read AGENTS.md and engineering/prompts/mit-scheduled-execution.md before taking work.

## Status vocabulary

| Status | Execution rule |
| --- | --- |
| DRAFT | Discussion only; no implementation. |
| APPROVED | Eligible only for the explicitly approved revision, with integrated dependencies and no existing active claim. |
| IN_PROGRESS | Resume the recorded branch/checkpoint; never start again from scratch. |
| BLOCKED | Wait for a documented resolution/PO decision; do not repeat the same failed action or question. |
| IN_REVIEW | Inspect the existing PR, review and CI; fix scoped feedback on the same branch; do not open a duplicate PR. |
| INTEGRATED | Merged into dev or already present in its verified baseline. Do not reimplement. |
| RELEASED | Included in a verified production release. Do not reimplement. |

Approval belongs to the PO; ChatGPT records approved scope/revision. Mít can change execution status and evidence, not approve its own work. Explicit approval and spec revision are required even if a task name appears in architecture or roadmap. If a task is already integrated/released, register a new follow-up task ID rather than resetting the old task.

## Queue

| ID | Status | Spec / revision | Depends on | Evidence / next action |
| --- | --- | --- | --- | --- |
| WEB-01 | RELEASED | sources/web-01-implementation-spec.md v1.0 | — | PR #1 merged main 2026-12-11; inherited by WEB-02 release. No further implementation. |
| WEB-02 | RELEASED | sources/web-02-implementation-spec.md v1.0 including amendments 14–15 | WEB-01 | PR #2 merged main 2026-12-11; main 935e9043fb019fd15f1a71603e64ad1abecf4549; CI 48786947733; Vercel success. Includes WEB-02.12 and WEB-02.13. |
| WEB-02.11 | INTEGRATED | engineering/development-workflow.md v1.0 (superseded by v1.1 policy) | WEB-02 | dev 2203fb4cd05df8d8bc89124152216e27a714281b; CI 48787485249; Vercel success. No repeat setup. |
| BE-01 | IN_REVIEW | sources/specifications/be-01-auth-foundation.md v1.0; blob 08a34a303fb60e7081fb72283bc31a5b6f63273f | WEB-02.11 | PO approved 2026-12-11: Supabase foundation, normal email/password registration/login, no SMTP; auth first, user data later. Architect security/auth review and PO preview acceptance required; no standing merge authorization recorded. Branch feat/be-01-auth-foundation. |
| BE-02 | DRAFT | User Data & Guest Migration — detailed spec pending | BE-01 | IndexedDB/Dexie, local/remote repositories, user progress, quiz/practice history, registration-only import, TanStack Query and bounded retry; do not implement yet. |
| WEB-03 | DRAFT | Pending approved Master Specification and milestone spec | TBD in Master Specification | No implementation. |
| WEB-04 | DRAFT | Pending approved Master Specification and milestone spec | TBD in Master Specification | No implementation. |
| WEB-05 | DRAFT | Pending approved Master Specification and milestone spec | TBD in Master Specification | No implementation. |
| WEB-06 | DRAFT | Pending approved Master Specification and milestone spec | TBD in Master Specification | No implementation. |

Future milestone names and dependency order are provisional until approved. No official curriculum tasks are authorized. WEB-02.12 and WEB-02.13 are part of the released WEB-02 baseline, not separate eligible tasks.

## Active execution records

### BE-01 — v1.0

- Approved spec: `sources/specifications/be-01-auth-foundation.md`, blob `08a34a303fb60e7081fb72283bc31a5b6f63273f`.
- Dependency: WEB-02.11 INTEGRATED at `2203fb4cd05df8d8bc89124152216e27a714281b`, ancestor of base dev; CI #48787485249 passed.
- Owner: Mít. Branch: `feat/be-01-auth-foundation`. Base dev before claim: `a891ac3185ec3809e9191f4e1364a81b2b870eed`.
- Status: IN_REVIEW. Candidate `a0f9a0a1f37f26fd1691953af077717d11075c33`; static Astro auth, guest-isolation guards, scoped logout and setup guide implemented.
- Review: [PR #3](https://github.com/dnk22/tester-roadmap/pull/3) to `dev`, open and unmerged; [Website CI #48803277314](https://github.com/dnk22/tester-roadmap/actions/runs/48803277314) passed; [Vercel deployment](https://vercel.com/nguyn-khnh-duys-projects/tester-lab/H5un7YbPSXPBqTuHN516zuNagt8p) Ready; [branch Preview](https://tester-lab-git-feat-be-01-auth-e50545-nguyn-khnh-duys-projects.vercel.app).
- Evidence: frozen install, Astro check, format, content validation, 25/25 tests, 14-page static build, no-config desktop/mobile/no-JS smoke and SDK browser smoke with intercepted transport passed. See `engineering/be-01-implementation-report.md` on the feature branch.
- Remaining gates: live Supabase DEV signup/login/logout/refresh and Preview DEV project linkage not verified. The isolated local stack could not download the database artifact; hosted access and Preview environment configuration still need verification. No DEV/PROD hosted data or settings were changed.
- Next: architect auth/security review and Product Owner Preview acceptance after live validation. No merge authority recorded; do not merge or release.

## Approval template (architect/PO only)

- ID: unique stable task ID
- Status: APPROVED
- Spec: repository-relative path, explicit revision, approved source blob/commit SHA
- Approval evidence: PO decision reference/date
- Dependencies: task IDs (each INTEGRATED or RELEASED before execution)
- Scope / acceptance: reference to approved spec sections
- Required review: self-review or architect/PO gate
- Merge authorization: explicit standing or task-specific authority, otherwise request approval

Changing a spec without recording an approved revision does not authorize execution. A new revision during active work requires impact review and reconciliation; never reset completed substeps or discard work automatically. An integrated/released task cannot be re-opened merely by changing its spec. Create a separately approved follow-up ID.

## Baseline evidence

- [WEB-01 PR #1](https://github.com/dnk22/tester-roadmap/pull/1)
- [WEB-02 PR #2](https://github.com/dnk22/tester-roadmap/pull/2)
- [Production CI](https://github.com/dnk22/tester-roadmap/actions/runs/48786947733)
- [Production deployment](https://vercel.com/nguyn-khnh-duys-projects/tester-lab/5oBFBG9Hpq6AC4qxXxjJKjNGS48r)
- [DEV setup CI](https://github.com/dnk22/tester-roadmap/actions/runs/48787485249)
- [DEV setup deployment](https://vercel.com/nguyn-khnh-duys-projects/tester-lab/A6zFKxVXo8JQZ6rUqSQpBoQBPadn)

A later main-only PDF export is documentation maintenance, not a new task.
