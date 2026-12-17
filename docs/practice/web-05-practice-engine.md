# WEB-05 — ENG-03 Practice Engine v1.1

<!-- docs-graph -->
```json
{
  "id": "WEB-05-PRACTICE-ENGINE",
  "kind": "specification"
}
```
<!-- /docs-graph -->

Date: 2026-12-12. PO approves PE01–PE24, including three reusable real practice features aligned with agreed Newbie/Foundation module coverage rather than disposable demo components. ENG-03 DESIGN COMPLETE. PO additionally approves WC01–26 and sequential Stage A execution of WEB-05.1–.4 (2026-12-13 ICT); bounded sections below. WEB-05.5–.8 remain DRAFT. No official curriculum publication before WEB-06 acceptance, no hosted DB mutation or PROD release. Follow CA-04 PRA01–35, CA-05/06/07/08, Product Terminology, ENG-01/02 and BE-02.

## 1. Architecture and product boundaries

Component-driven Practice Engine: canonical Git JSON Practice Definition + developer-authored React/TypeScript feature + minimal registry + shared lifecycle/workspace/persistence. Astro/Starlight owns route/shell, one coherent React workspace when controls share state, native shared UI and typed VI/EN messages. Practice optional; never gates lesson/chapter completion. One primary module, zero or more related lessons from that module initially; derive domain from shared Content Foundation; validate relationships rather than infer from ID. Published definitions with published ancestry only in official catalog, sidebar, related links and counts; references/external resources when no internal practice. No completion from visiting links. Four families: SIMULATOR, TESTING_SANDBOX, DOCUMENTATION_EDITOR, PROJECT_LAB (logical names). No universal interpreter, new renderer/router, CMS Practice Builder, arbitrary dynamic executable import, new global store or real server sandbox/AI grading.

## 2. Logical definition and registry

Use Git JSON definitions under website/src/content/practices/; Zod validation reuses shared IDs, metadata, references and locale conventions. Proposed logical TS shape approved; exact physical field encoding, required/optional refinement and integration in ENG-04/checkpoints:

```ts
interface PracticeDefinition {
  id: string;
  slug: string;
  moduleId: string;
  lessonIds: string[];
  title: string;
  description: string;
  type: PracticeType;
  difficulty?: Difficulty;
  estimatedMinutes?: number;
  objectives: string[];
  context: string;
  tasks: PracticeTask[];
  componentKey: string;
  engineVersion: number;
  config: unknown;
  assessmentMethod: "AUTOMATIC" | "SELF_ASSESSMENT" | "UNASSESSED";
  version: number;
  status: ContentStatus;
  references?: Reference[];
}
```

PracticeTask has stable ID and description, optional supported hints/rubric as actual feature requires. Validate stable IDs/slug uniqueness in canonical route scope, references and parent visibility, nonempty appropriate objectives/tasks, positive semantic versions, supported config/assessment and relationships. Preserve one canonical identity, slug, semantics/config and grading across locales; VI canonical, EN optional and whole-definition applicable translation or explicit VI fallback; physical locale variant shape follows CA-06. No second editable catalog or duplicated metadata. Optional sections do not render empty placeholders.

Use componentKey consistently for Practice; engineVersion identifies compatible component/config/submission contract. Explicit statically analyzable allowlist keyed by componentKey with supported engineVersion, typed config validator and lazy component loader when appropriate. No import path constructed from content input; build-time schema validation should not require loading browser UI. Registry maps, does not contain all exercises' business logic. Example boundary-value component can use different validated min/max configs without new UI code. Extend config only when a real exercise needs it. Feature owns local model, task requirements, typed submission validation and deterministic assessment as applicable.

## 3. Source organization

website/src/features/practice/{core,registry,shared,hooks,catalog,exercises}/, with exercises/{simulators,sandboxes,editors,projects}/ grouped by actual feature, not curriculum IDs. Create only needed files/folders. Each feature colocates React entry, model/types/config/validation, feature components/hooks/tests as useful; shared modules must not import particular exercises except explicit registry mapping. Reuse pure inline-interaction models when useful, not tracked lifecycle. No feature-specific imports in generic workspace. Canonical definitions under content/practices, Astro pages/practice routes/shell; no duplicate definition.ts catalog or empty scaffolding. New variant: use supported existing component/config; new behavior: code feature, register, add definition, validate/test/review/publish.

## 4. Workspace

Standard layout for simple simulators/guided tasks: breadcrumb/header, useful difficulty/duration/bookmark, objective/context/tasks, feature workspace, relevant guidance/references, reset/submission/feedback. Split layout for complex sandbox/editor/project: task list/requirements LEFT, feature interaction RIGHT, mobile stacked or collapsible panel, no horizontal page overflow. Feature may compose appropriate tabs/request-response/editor panels within workspace, no generic Layout Builder. Use one accessible shell, keyboard/focus and responsive light/dark UI; no forced empty sections. Practice catalog uses approved domain cards and scoped filters, detail route per CA-02.3; derive relationships/counts from published definitions, no manually duplicated navigation or pretend functional controls. Exact active routing integration waits for cutover contracts.

## 5. Assessment, completion and persistence

Three methods: AUTOMATIC -> PASSED/FAILED (deterministic feature-specific criterion); SELF_ASSESSMENT -> SELF_ASSESSED (explicit learner rubric acknowledgement, not objective quality certification); UNASSESSED -> NOT_ASSESSED (explicit completion confirmation). No generic quiz 50% threshold. Completion and latest assessment independent; existing BE-02 persisted IN_PROGRESS/COMPLETED, NOT_STARTED derived from absent progress. Opening alone not completion. Each feature specifies completion rule; a failed automatic result need not imply incomplete or erase prior completion. Stable-ID completion monotonic; latest assessment may change; reset never erases history or saved artifacts. Guest grades locally, Account automatic submission independently validated by server against supported definition/engine version; never trust client score/pass/completion/owner. No arbitrary server code/SQL/HTTP execution, no real credentials or sensitive evidence. Browser-only synthetic sandbox first.

Reuse existing BE-02 local/remote practice/artifact repositories and Data Core auth/identity/query/sync/idempotency/errors. No extra repository factory or parallel data runtime. Operations: openPractice, submitPractice, getPracticeProgress, getPracticeHistory, getPracticeAttemptDetail, saveArtifact, deleteArtifact, getArtifacts, getArtifactDetail; existing bookmark operations. Existing BE-02 MutationResult semantics and server-owned timestamps/owner/assessment; no false confirmed completion on queued writes. Target logical submit contract (revision to current string practiceVersion):

```ts
interface SubmitPracticeRequest {
  attemptId: string;
  practiceId: string;
  practiceVersion: number;
  engineVersion: number;
  startedAt: string;
  submission: JsonObject;
}
```

submission validated against feature-specific typed schema; derive authoritative assessment and progress on server, reject incompatible version, stable attempt ID for same immutable submission/replay. Server validates client startedAt only as context. Physical PostgreSQL/RPC/IndexedDB/version encodings, result summary and exact per-exercise completion/rubric/artifact schemas coordinated with ENG-04; do not change existing DB contracts unilaterally. Keep 50 recent attempts and lifetime aggregates independent of history; preserve result snapshots. Guest import remains self-reported per BE-02; no new sync framework.

Drafts local IndexedDB, scoped by identity/practice/compatible definition+engine version, local workspace state, no API each interaction. Refresh restores compatible draft; locale switch retains state. Reset returns initial state/removes draft only, not progress/attempts/saved artifacts. Incompatible draft explicit restart; no permanent old executable engines, no silent reassessment. Saved history/artifacts retain meaning. Account pending writes follow BE-02 identity fencing and immutable payload; cross-device sync confirmed results/artifacts only, no cross-device draft sync MVP. Reuse BE-02 logout/cleanup/quota policy.

Artifact independent of attempt: TEST_CASE, BUG_REPORT, NOTE; save/delete explicitly, existing bounded schemas extended only for actual exercise needs. No Document Management System, attachment upload, raw network logs, sensitive fields or AI quality claims. Structural validation not substantive quality grading. Reset/history pruning does not delete saved artifacts.

## 6. Representative practices — reusable product features (PO amendment)

Build real, production-quality reusable component/model/validation and learner workflows during WEB-05.4, not throwaway demo implementations. Three agreed representative features map to existing coverage in CA-01A Foundational Knowledge v0.7 (module codes are discussion labels, not fixed IDs):

| Feature | Primary eventual module | Method/layout | Reuse and exercise scope |
|---|---|---|---|
| System Observation | Newbie N01 Computer & Operating Systems | UNASSESSED / Standard | Guided manual observation of CPU, RAM, storage and OS; optional NOTE, explicit completion. No automatic hardware fingerprint, privileged/device access, sensitive machine identifiers or uploads. |
| Boundary Value Simulator | Foundation F04 Test Analysis & Design Fundamentals | AUTOMATIC / Standard | Integer inclusive-range exercise, e.g. age 18–60; state clearly whether 2-value or 3-value BVA is requested (initial example 3-value: 17/18/19/59/60/61). Validated bounds/config, deterministic model, selected values, explain result, reset; same component can support other legitimate range variants after validation. Do not conflate techniques. |
| Registration Sandbox + Bug Report | Foundation F05 Managing Test Activities | SELF_ASSESSMENT / Split | Synthetic form requirements, deliberate reproducible defects, observe expected/actual, write and save BUG_REPORT, explicit rubric acknowledgement. May reuse sandbox/model in F04 case design and F07 practical workflow later; one primary module per canonical definition. No real registration/credentials/network endpoint, no guarantee every possible defect found. |

Implementation scope tests both layouts, all three assessment methods, typed config/submission, meaningful feedback, reset/draft compatibility and artifact integration. Pure and UI fixture tests first; real Account grading, draft/artifact persistence and history only at .5 after physical contracts. Exact detailed scenario/rubric/learning objectives and canonical lesson/module IDs refined against official content slice; no invention of final lesson tree. Use reusable feature code, keep technical validation definitions and synthetic test data isolated from official catalog, published counts/search/progress and PROD content. Only after WEB-06 acceptance and module-specific content approval, add/approve canonical production definitions against final module/lesson IDs and reuse feature implementations without rewriting; adapt only where actual requirements differ. N01 first official module; F04/F05 publication follows module release sequence. This is not authorization to publish those modules early. No large Project Lab in Web Core; defer until F07/actual approved need.

## 7. Implementation checkpoints — .1–.4 APPROVED; .5–.8 DRAFT

| ID | Scope | Dependencies |
|---|---|---|
| WEB-05.1 | Practice Core: logical definition/schema/contracts/validation and pure tests | WEB-03.1 integrated, BE-02 baseline; no active cutover |
| WEB-05.2 | Practice Registry: allowlist, config validation, shared content registry and derived lookup | .1; isolated fixture inputs, no DB manifest write |
| WEB-05.3 | Practice Workspace: standard/split, shared tasks/controls/feedback, responsive UI | .1/.2; isolated fixtures |
| WEB-05.4 | Representative Practices: three reusable features above, actual feature models/components and isolated test definitions | .2/.3; local fixture UI/logic, not live persistence |
| WEB-05.5 | Practice Persistence: reuse BE-02 local/remote, draft/submission/assessment/artifact/history | .4, WEB-06.1/.2, WEB-04.5 preparation, BE-02.10; approved integration scope |
| WEB-05.6 | Practice Catalog: domain cards/filters/detail routes/derived availability | .2/.3/.4/.5 preparation and WEB-06.3; coordinated WEB-03.2 route preparation |
| WEB-05.7 | Practice Integration: lesson relations, progress/bookmarks/history, actual published content integration points | .4–.6 preparation, WEB-03.2 prepared Learning slots, WEB-06.3 |
| WEB-05.8 | Practice Acceptance: unit/regression/security/browser/CI/DEV | .1–.7 and WEB-06.4 INTEGRATED |

PO approves .1–.4 sequentially after WEB-04.4 INTEGRATED. Each task requires immutable approved revision, integrated dependencies, scoped PR and architect review/green CI/separate PO merge. Reuse feat/web-05-practice-engine after synchronizing to latest dev, recreate if deleted; no overlapping workers. Other checkpoints remain DRAFT, future preparation/atomic integration group rules in WEB-06 v1.0, not current execution authority. No new dependencies, official N01 authoring, live DB or main release inferred from this design.

## 8. Acceptance direction

Applicable CA-08 gates: schema/registry validation of malformed data, duplicate IDs, invalid parents and versions; correct deterministic assessment and no false quality claim, independent instances, both layouts keyboard/mobile/tablet/desktop, VI/EN/fallback, no overflow, useful empty states; explicit completion, no gate on learning, monotonic progress after failure, reset preserves history/artifacts, owner scoped drafts, valid/replayed/forged submissions and transactional Account grading; Guest/Account parity, bounded history/artifacts, pending sync and owner isolation. Test real representative feature reuse with supported config variants; official counts and search exclude isolated technical fixtures. Existing website checks and CI green, relevant browser/DB/DEV evidence per checkpoint, no PROD before PO approval.

## 9. Decision register

| ID | AGREED |
|---|---|
| PE01 | Component-driven engine |
| PE02 | Git JSON canonical definitions |
| PE03 | Zod definition/config validation |
| PE04 | componentKey + engineVersion |
| PE05 | Minimal explicit registry |
| PE06 | Lazy loading where appropriate |
| PE07 | Feature-first four families |
| PE08 | Standard Workspace |
| PE09 | Split Workspace, task list LEFT |
| PE10 | Feature-specific workspace composition |
| PE11 | Automatic / self / unassessed methods |
| PE12 | Feature-specific thresholds, not quiz 50% |
| PE13 | Independent assessment/completion |
| PE14 | Reuse BE-02 repositories |
| PE15 | Feature-specific typed submission |
| PE16 | Independent server Account automatic grading |
| PE17 | Identity-scoped IndexedDB draft |
| PE18 | No cross-device draft sync MVP |
| PE19 | Reset preserves persisted outcomes |
| PE20 | Artifact independent of attempt |
| PE21 | Three representative reusable real features aligned N01/F04/F05, isolated validation definitions until official publication |
| PE22 | Complex Project Lab deferred |
| PE23 | Eight WEB-05 checkpoints |
| PE24 | Physical integration contracts ENG-04 |

ENG-03 DESIGN COMPLETE; ENG-04 DESIGN COMPLETE. Only .1–.4 bounded execution approved in v1.1. No hosted mutation or release authority.

## 10. Stage A bounded execution (PO APPROVED, 2026-12-13 ICT)

Common boundaries: independent pure/fixture-only work on current dev, reuse existing UI tokens/components, typed VI/EN, shared Zod/content schema helpers; no new dependencies or second active registry/runtime, no active taxonomy/routes/navigation/catalog/persistence/DB/IndexedDB/RPC/Auth changes, no official content or PROD release. Isolated test definitions/harness excluded from official collections, search, published counts and PROD artifact (not merely noindex). Do not implement later checkpoint scope early. No real sensitive data, network sandbox, arbitrary execution or fake persisted success. Before each PR run frozen install, pnpm check, format:check, validate:content, test, build; representative browser checks where UI changes, record actual commands/results/limitations, scoped review and separate PO merge. Preview per approved deployment settings; no unnecessary manual deployment. Existing runtime must regress cleanly. Follow scheduled protocol and execution queue; record one active task, exact v1.1 immutable approval. Stop if contract/scope/new dependency decision required.

### WEB-05.1 — Practice Core
Dependencies: WEB-03.1, BE-02.10, WEB-04.4 INTEGRATED. Implement pure feature-first core schema/types, stable ID/slug, positive definition/engine versions, four types/three assessment methods, objectives/tasks, primary module and same-module related lesson checks, locale applicability, reusable logical config/submission/result validation boundaries, deterministic completion-vs-assessment contract helpers only as useful. Reuse shared content/reference primitives, no duplicate active dataContracts. Unsupported/malformed config/relationships, duplicate IDs, stale locale and incompatible method validation tests; completion independent of assessment, no 50% generic grading. No registry UI, actual feature implementation, live repository or schema change. Output reusable pure types/validators and test evidence.

### WEB-05.2 — Practice Registry
Dependency .1 INTEGRATED. Implement minimal statically analyzable componentKey+engineVersion allowlist, config validation and derived published lookup (primary module, related lessons, domain via parent), explicit safe lazy loader interface where appropriate. Build validation must not load browser UI. Use isolated typed test entries, not fake production registered exercises; reject unsupported keys/versions, invalid config/method/ancestry, duplicates and unsafe dynamic imports; test stable lookup and locale fallback. No active catalog, second editable definitions or DB manifest sync. Real feature registrations in .4.

### WEB-05.3 — Practice Workspace
Dependency .2 INTEGRATED. Reusable Standard and Split (tasks LEFT, feature RIGHT) workspace with compositional inputs/slots, objective/context/tasks, controls, feedback, reset and relevant references; omit unsupported actions, controlled callbacks for feature state/submission/artifact integration (no fake persistence), responsive stacked/collapsible mobile, keyboard/focus, VI/EN, light/dark/system. Isolated fixture harness covering all methods, empty/error/disabled/pending/result/reset states, independent instances, no horizontal overflow at representative widths. No active route/catalog, live repository, artifact writes, official content or real feature implementation before .4.

### WEB-05.4 — Representative Practices
Dependency .3 INTEGRATED (also .2). Build exactly three reusable product features in section 6: System Observation (manual observation/explicit completion, optional NOTE integration point); Boundary Value Simulator (validated integer inclusive range, explicit 3-value BVA example, deterministic expected set/feedback, alternative legitimate configs); Registration Sandbox + Bug Report (synthetic form requirements, deliberate reproducible defects, expected/actual, local report editor/rubric, explicit save callback, no real network/credentials). Register actual components/validators through .2 allowlist, integrate .3 layouts; isolated technical fixture definitions, not canonical N01/F04/F05 content. Pure model/validation tests and representative browser flows for each feature: bounds/config variants, correct/wrong feedback, reset, independent instances, artifact callback/validation, self/unassessed completion, mobile/desktop keyboard/theme/locale. No production persistence, authoritative Account server grader, active routes or Project Lab; .5 owns real persistence and SQL parity. Do not claim saved artifact without actual storage. Preserve future reusable code and record integration points for .5.

## 11. PO operational amendment — standing dev merge delegation (2026-12-13 ICT)
The latest Development Workflow v1.8 and scheduled execution protocol v1.1 supersede the separate PO merge and independent per-PR architect-review requirement for approved Web Core checkpoints in sections 7/10. WEB-05.1–.4 remain approved against immutable v1.1 blob 7ab2610dfbe1efccb3b78d7225f2d7c5701b8953 and commit b978354, with unchanged feature scope and acceptance. Mít self-reviews, verifies all applicable mandatory checks green on exact candidate, creates/merges scoped PR into dev under standing delegation, verifies integration and proceeds sequentially. Independent detailed review after Web Core implementation before final acceptance; blocking defects cannot be waived. No bypass of branch protections or permission to admit later DRAFT work, hosted writes/cutover, official authoring or main release. This operational amendment does not replace immutable approved feature revision.

## PO-approved PP v1.0 authoring clarification — 2026-12-17 ICT

Follow [Practice Production index](../workflows/pp/README.md), [Evaluation](../workflows/pp/practice-evaluation-standard.md) and [Sandbox](../workflows/pp/practice-sandbox-standard.md) for separately admitted new/materially changed exercises. Client-local formative feedback may accompany UNASSESSED or SELF_ASSESSMENT; it is not a persisted formal AUTOMATIC/PASSED result. Existing Account AUTOMATIC independent server validation, Guest equivalent local rules, explicit completion and monotonic progress, drafts/history/artifacts and version/identity contracts are unchanged. No per-exercise BE or numeric score by default. Browser-local SQL engine (not IndexedDB itself) may use isolated IndexedDB persistence as justified; no learner SQL/code/HTTP on TesterLab database/server. Any new runtime/dependency/server verifier needs separate scope approval. No current implementation or retrofit authorization.
