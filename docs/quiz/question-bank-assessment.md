# CA-03 — Question Bank & Assessment v0.4

<!-- docs-graph -->
```json
{
  "id": "QUESTION-BANK-ASSESSMENT",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Date: 2026-12-12. PO approved QB01–QB21 and the logical architecture below. Design only; CONTENT-ARCH remains DRAFT for implementation. Applies to Newbie and Foundation first, then subsequent approved module slices. This supersedes earlier OPEN logical sampling/count/grading proposals in Learning Content Framework, Content Hierarchy, Content Metadata and Navigation & Routing; physical contracts, implementation and version/publication details remain OPEN.

## 1. Source and relationships

One centralized Supabase PostgreSQL Question Bank, maintained through CMS. One canonical question belongs to exactly one Lesson via lessonId; derive Module and Domain through explicit Content Registry parent relationships, not ID prefixes or redundant editable parent columns. Reuse questions across Lesson Quiz, Module Quiz and flexible Custom Quiz; future Mock Exams may reuse the bank but are outside MVP. Git lesson/overview metadata remains authoritative for curriculum; derived DB Content Registry links questions to it. No duplicate independently maintained JSON bank. No separate Backend Server required: Supabase Data API/RPC and database permissions enforce access.

## 2. Logical question contract

| Field | Requirement |
|---|---|
| id | Required stable semantic question ID, independent of slug/order/locale |
| lessonId | Required canonical lesson relation |
| type | Required SINGLE_CHOICE or MULTIPLE_CHOICE; true/false represented as SINGLE_CHOICE with two options |
| content | Required question stem |
| options | Required stable option IDs and display content |
| correctAnswers | Required exact set of correct option IDs |
| explanation | Required educational explanation |
| difficulty | Required beginner/intermediate/advanced |
| references | Optional shared CA-05 references |
| status | Required draft/published/archived |
| version | Required question revision |
| createdAt, updatedAt | Required audit timestamps |

Limited safe Markdown for content/explanation (code, tables, images as needed); no executable MDX or unsanitized arbitrary HTML from CMS. Clear selection instructions, unambiguous answers, meaningful distractors testing misconceptions. No partial credit, custom weights, exam-specific metadata, or additional question types until justified by actual content. CA-06 [Versioning & Internationalization](../architecture/content/versioning-i18n.md) agrees semantic integer versions, shared option IDs/answers and VI/EN content localization; JSONB preferred pending physical schema.

## 3. Assessment definitions and assignment

Question Bank stores reusable questions. Assessment Definition describes generation rules; Quiz Assignment fixes the ordered question IDs and versions for a single attempt; Quiz Attempt records submitted results. Lesson/Module assessment configuration may be declared with Git curriculum metadata and synchronized via Content Registry; no separate Assessment CMS required initially. Exact source/config format and manifest synchronization remain OPEN.

| Purpose | Scope | Count | Completion |
|---|---|---|---|
| Lesson Quiz / Knowledge Check | LESSON | Default 5, configurable | Full assigned set, >=50% completes lesson |
| Module Quiz / Chapter Quiz | MODULE | Default 10, configurable, at least one per published lesson | Full assigned set, >=50% records module quiz pass |
| Custom Quiz | GLOBAL/DOMAIN/MODULE/LESSON | User-selected 5/10/20/30/50 or All, within API cap | No lesson/module completion |
| Mock Exam | Future | Deferred | Deferred |

Lesson quiz samples randomly without replacement from eligible published questions of its lesson, with published ancestors. Authoring target 10–15 questions per lesson when quiz count is 5, not a mandatory fixed inventory. Module Quiz first selects at least one eligible question randomly from each published lesson, then fills remaining slots randomly without duplicates across the module. Effective count is max(configured count, number of published lessons). No publication if any required coverage or configured effective count cannot be satisfied. New attempts can resample and repeat previously seen questions; refresh must not silently resample a started attempt. No fixed time limit, no product limit on retries; operational abuse limits remain applicable. No artificial assessment blueprint framework. Zero eligible questions cannot form an assessment.

## 4. Custom Quiz, feedback and grading

Cascading optional domain/module/lesson filters use canonical relationships. Five modes: RANDOM, UNANSWERED (no recorded answer), INCORRECT (latest result incorrect), BOOKMARKED, ALL. Use existing question progress and bookmarks, not separate banks. All remains bounded by existing API limits; large banks are handled in appropriate batches/later attempts. Exact cap, batching, empty/insufficient pool UX and order to settle in bounded implementation. Custom Quiz is distinct from designated completion assessments. All quiz purposes update question progress/history upon submission under the existing retention and idempotency rules, not on draft changes.

Every submitted quiz answers the complete assigned set; single choice exactly one correct option, multiple choice exact correct option set. All questions equally weighted; no negative marking, no partial credit. Score = 100 * correct / total; completion pass iff 2*correct >= total, total > 0 (no pre-rounding). Lesson and Module Quiz show correct answers/explanations after full submission; Custom Quiz may show per-question feedback, but an explicit final submission records results/statistics once. References appear in explanation when relevant; provide lesson links. Exact answer locking during per-question feedback and history UI pending. Self-study assessment, not professional certification or secure exam.

## 5. Completion and persistence

Lesson progress stays monotonic under BE-02: passing its designated quiz completes it; later failure does not remove completion. Module Quiz accessible before completing lessons. Passing it does not mark individual lessons complete. Persist the designated Module Quiz pass independently of bounded quiz history, in both Guest and Account contracts. Derive Module Completion from all current published lessons completed AND applicable Module Quiz pass. No mandatory Practice gate, no arbitrary combined mastery score and no redundant persisted domain totals. Historical results are retained under existing policy; when lessons are added, current completeness may change without deleting past results. CA-06 requires current module assessment version pass; membership/scope change increments version, ordinary bank edits do not. Preserve old pass evidence and historical grades; archived excluded from current counts. No new completion schema approved here.

## 6. Guest, Account, security

Published Question Bank presentation-only via narrowly scoped public content API; exclude correct IDs, explanation and answer-bearing translations until grading. Guest samples/assigns locally, calls public read-only grade_quiz with full local assigned question IDs/versions/answers, receives server grading and feedback, persists local progress/history/pass atomically in IndexedDB only after success. No offline grading, anonymous Auth, Guest server assignment or User Data writes. Account uses authenticated create/restore and submit RPC with authoritative UID-bound fixed snapshot; exact assigned set/ownership/version validation, transactional grading and persistence. Both share private server grading; Guest stale/ineligible version rejects whole submission, restart explicitly, no silent substitution. Public grader permits repeated answer harvesting, not secure examination; Guest local assignment and import remain self-reported. Existing RLS/grants/private schemas/owner isolation and authorized admin tooling binding. See WEB-04 v1.3 and ENG-04 INT-04 v0.3. No additional implementation authority.

CA-06 agrees fixed Account authoritative assignment snapshots, Guest current-version-only server grading and explicit mismatch restart (PO amendment), old module assessment pass not applicable to newer scope, and explicit restart on unavailable/expired snapshot. Translation must match assigned version; no resampling on language switch. Exact storage, expiry/cleanup and read-model needs-review/mode semantics pending physical contracts.

## 7. CMS and first slice

Supabase is the canonical bank. First slice may use validated seed/import artifacts via authorized admin tooling, or a minimal Question Management CMS if useful; neither a permanent second editable bank nor a full CMS prerequisite. CMS target: create/edit, find/filter, review, publish/archive, select lessons from registry, explicit admin authorization. Saving does not automatically publish. Exact timing, workflow/roles, import conflict semantics, media handling and physical schema remain OPEN; no CMS implementation approved by this document.

CA-07 [Content Publication Pipeline](../publication/content-publication.md) agrees canonical DB bank and validated JSON import/dry run/conflict detection, no deletion by omission, validation of affected published assessment coverage on mutations, and compatible question-only publishing without FE deploy. Exact import transaction/API and safe FE/DB cutover pending implementation.

## 8. BE-02 impact and open contracts

Replace LEVEL/PHASE scopes with DOMAIN/MODULE; retain LESSON/GLOBAL. Revise LESSON+ALL exact full-set completion to exact assigned random set; add designated Module Quiz purpose/pass state, official registry/bank, typed Guest/Account assignment and history/progress contracts. Preserve security, transactional grading, retention, idempotency, auth and sync baseline; no reopening BE-02, no dual legacy implementation. Applied PostgreSQL migrations immutable; reviewed forward migrations if needed. Physical PostgreSQL/IndexedDB schemas, RPC/DTO changes, version/translation, publication ordering, manifest, validation, CMS timing, and slice implementation/authoring authorization remain OPEN for CA-06/07/08 and bounded specs. No application code, DB mutation or release.

## 9. Decision register

| ID | AGREED |
|---|---|
| QB01 | Central Supabase Question Bank |
| QB02 | One canonical lesson per question |
| QB03 | Single Choice and Multiple Choice MVP |
| QB04 | Limited safe Markdown content/explanation |
| QB05 | Stable question ID and version |
| QB06 | Separate Assessment Definition |
| QB07 | Lesson Quiz default 5 configurable |
| QB08 | Module Quiz default 10 configurable, coverage of all published lessons |
| QB09 | Random sampling without duplicates within attempt |
| QB10 | Fixed assigned set per attempt |
| QB11 | Block publication when eligible bank/coverage insufficient |
| QB12 | Five flexible Custom Quiz modes |
| QB13 | Lesson/Module feedback after full submission |
| QB14 | Custom Quiz may give per-question feedback |
| QB15 | Equal weight, exact match, no partial credit |
| QB16 | No time limit or product retry limit |
| QB17 | Guest and Account server-side grading; Guest local persistence, Account server persistence (PO amendment 2026-12-13) |
| QB18 | Account assignment authorized server-side |
| QB19 | Durable Module Quiz pass independent of history |
| QB20 | Validated import first or minimal CMS; no comprehensive CMS prerequisite |
| QB21 | Mock Exam out of MVP |

Revision v0.4 (2026-12-13 ICT): PO replaces Guest offline/local grading with online read-only server grading, presentation-only public bank, unchanged local persistence and Account authoritative submission. ABUSE-01 deferred system-wide design.
