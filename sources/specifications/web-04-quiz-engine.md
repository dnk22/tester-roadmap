# WEB-04 — ENG-02 Quiz Engine v1.4

Date: 2026-12-12. PO agreed ENG-02 design with explicit amendment: the full question list belongs on the LEFT of the Quiz Workspace, not the right. Web Core First; use representative isolated fixtures before official curriculum authoring. PO subsequently approved QE-A01–QE-A10, the logical repository/DTO contracts and eight-checkpoint plan, including the clarified Local/Remote Quiz Repository responsibilities. ENG-02 is DESIGN COMPLETE. PO additionally approved bounded WEB-04.1 and WEB-04.4 implementation on 2026-12-12, queued after WEB-03.3–.5 integration. PO amendment 2026-12-13 ICT: Guest and Account both use server grading; Guest retains local sampling/assignment/progress, no offline grading or server Guest identity/storage. INT-04 agreed; see ENG-04 v0.3. Existing .1 INTEGRATED and .4 active execution remain bound to immutable v1.2, no new checkpoint admission. Follow CA-03, CA-05, CA-06, CA-07, CA-08, Product Terminology and ENG-01 shared content contracts. No separate Backend Server, official authoring, hosted DB changes or PROD release.

## 1. Architecture and scope

One reusable Quiz Engine for Knowledge Check (LESSON), Chapter Quiz (MODULE), and flexible Quizzes (GLOBAL/DOMAIN/MODULE/LESSON). Supabase canonical Question Bank, canonical question lessonId and derived parent relationships from shared Content Registry, no duplicated bank. Assessment Definition, Quiz Assignment, Quiz Attempt are distinct. Git-authored assessment definition and generated manifest/registry per CA-07. Reuse Astro/Starlight shell, React workspace/island, existing UI primitives, typed i18n and shared features/content registry; no new renderer, router, independent taxonomy, quiz-specific global framework or speculative exam subsystem. Keep quiz feature code separate from Learning and Practice consumers; depend on shared content contracts and BE-02 Data Core. Feature-first organization, logical QuizRepository/DTOs and checkpoint plan are agreed below. Physical PostgreSQL/RPC/IndexedDB contracts remain ENG-04 and bounded implementation work.

## 2. Quiz Workspace — PO amendment

Use a shared workspace with the question body, question navigation, progress and submission actions; a compact variant for the embedded end-of-lesson Knowledge Check and wider variants for Chapter/Custom Quiz, reusing the same business components and state.

- **Desktop: question list / Question Navigator full panel on the LEFT, active question and answer choices in the main content on the RIGHT.** No full question-list Right Panel. This amends only the list position from the immediately preceding proposal; retain the existing product shell and responsive conventions.
- For 1–10 questions, show all question positions in the Carousel. For >10 questions, use compact Carousel navigation and the full list in the Left Panel. Keep the active question visible and navigable; do not conflate the workspace question navigator with the global curriculum sidebar.
- When the panel is collapsed or on mobile, use a compact panel/popover for the full list rather than horizontal page overflow. Keyboard/focus, active/answered/unanswered states and legible light/dark UI; status must not rely on color alone.
- Selecting an answer saves the draft locally; moving between questions preserves answers. Refresh restores the same Assignment and draft. Switching language keeps identity, question/option IDs, ordering and answers, using the assigned version's available translation or explicit VI fallback.
- Bookmark the stable Question ID. Do not allow final submission until all assigned questions answered. Submit the whole Assignment, grade once, show results with per-question explanation and relevant lesson/reference links. Retry creates a new Assignment; never silently resample a draft.
- Lesson/Chapter feedback after complete submission; Custom Quiz may show per-question feedback per CA-03; explicit final submission records results once. Exact per-question answer locking and other UI details pending bounded implementation.

## 3. Question Bank, sampling and grading

CA-03 QB01–QB21 remain binding. Single Choice and Multiple Choice; true/false as Single Choice. Safe limited Markdown, stable option IDs, explanation and optional shared references. Default configurable Lesson Quiz count 5; Chapter Quiz default 10 with effective count max(configured count, published lesson count) and at least one question from every published lesson, then random remainder without duplicates. Validate sufficient published bank and published ancestors. Custom Quiz cascading scope and RANDOM/ALL/UNANSWERED/INCORRECT/BOOKMARKED; choose 5/10/20/30/50 or All, maximum 200 questions per assignment; All above cap uses bounded batches/attempts (exact ordering and batching UX pending). No automatic selection from draft/archive. No time limit or product retry limit.

Fixed Assignment snapshot: ordered question IDs, semantic versions and option IDs/order. Account server snapshot includes necessary presentation/feedback/grading data; Guest local snapshot includes presentation/version only, no pre-submit grading keys or explanation. Assignment expires after 7 days; expired/unavailable/revoked assignment explicitly requires restart, never substitute current answers. Expiry is assignment validity, not a timed exam. Server owns Account assignment validity; Guest local validity 7 days. Guest grade_quiz reads current eligible versions only: if stale, archived, unavailable or incompatible, reject entire grading and offer explicit new attempt; never silently substitute. Guest may continue cached draft offline, but both modes require server response before marking results confirmed. Account validity uses server acceptance time; storage sizing and pending lifecycle INT-05. Equal-weight exact-set grading, no partial credit/negative marks, complete assigned set required, score 100*correct/total, pass iff 2*correct>=total with nonzero total. Self-study only, no secure exam or certification claims.

## 4. Data and integration boundaries

Keep shared domain operations behind a typed QuizRepository with Guest local-persistence and Account remote implementations (no per-component auth mode branching); reuse BE-02 identity, QueryClient, cache, pending operations and idempotency. Guest downloads published presentation-only questions, samples and creates assignment locally, submits full local assigned set with question IDs/versions/selected answers to public read-only grade_quiz RPC; server grades current eligible versions, returns feedback, then Guest atomically persists result/progress/history/pass in IndexedDB. No local grading fallback, anonymous Auth, Guest server assignment or User Data writes. Account uses Supabase authenticated RPC for authoritative UID-bound assignment and grading against fixed snapshot; submit attempt ID and complete answers, not score/completion/owner chosen by client. Public content access never implies public User Data API access; RLS, grants, private schema, transactional writes and explicit admin authorization remain mandatory.

Target scopes DOMAIN/MODULE/LESSON/GLOBAL; purpose distinguishes designated Knowledge Check/Chapter Quiz and Custom Quiz. Only designated lesson quiz pass completes its lesson; Chapter Quiz pass persists separately from bounded attempt history and is applicable to current assessment version. Module completion derived from nonempty current published lesson set all completed AND applicable pass; no practice gate or prerequisite access lock. Custom Quiz records question progress/history only, never grants lesson/chapter completion. Preserve current BE-02 history/retention, monotonic lesson progress and identity isolation; CA-06 question needs-review and module reassessment policy binding. One-shot guest import remains self-reported; module-pass import validation, version applicability, read models and exact assignment/API/DB/IndexedDB contracts must be reviewed before implementation. No branch-dependent runtime or legacy compatibility layer. Applied SQL migrations immutable.

## 5. Logical QuizRepository contract (AGREED)

Functional-first, one reusable typed repository contract, two implementations. Reuse existing BE-02 Data Core identity resolution and dependency composition. No separate factory, Singleton Class requirement, BaseRepository, DI framework, global data store or second Quiz Engine. The shared Quiz Workspace calls hooks/services and the resolved repository, not per-component Guest/Account branches.

| Responsibility | Local Quiz Repository (Guest) | Remote Quiz Repository (Account) |
|---|---|---|
| Question source | Shared published content provider (Supabase) | Same canonical bank; server-authorized assignment |
| Sampling and assignment | TypeScript local sampling; IndexedDB authoritative | Supabase RPC sampling; server assignment authoritative |
| Grading and progress/history | Public read-only grade_quiz RPC, then IndexedDB transaction; no pre-submit answer keys or offline grading | Server grades and persists transactionally via RPC |
| Draft answers | IndexedDB, scoped to current guest identity | IndexedDB, UID-scoped; server assignment remains authoritative |
| Offline | Continue downloaded assignment/draft; grading requires internet, retain answers and retry explicitly when connected | Continue cached valid assignment; submit through existing pending-operation lifecycle, subject to expiry/identity validation |
| Result sync | Local only | Confirmed remote results authoritative and accessible across devices; no cross-device draft-sync requirement |

Shared DTOs/business rules; shared private server grading function for both RPCs, contract tests ensure parity. Pure TS grading model from .1 stays as test/reference model and fixture support, not production Guest grading authority. Account does not create a local authoritative assignment or grade and write its own completion on network failure. Retain existing BE-02 fences, cleanup, cache, error handling and pending-operation semantics.

Core repository operations (logical TypeScript signatures; import/reuse shared data-core types when implementing):

```ts
interface QuizRepository {
  createAssignment(request: CreateQuizRequest): Promise<QuizAssignment>;
  submitQuiz(request: SubmitQuizRequest): Promise<MutationResult<QuizResult>>;
}
```

The submission signature retains BE-02 MutationResult/replay semantics as clarified in the Local/Remote Repository discussion. Do not mark a queued/unconfirmed Account submission as synced; resolve replay from authoritative read models as appropriate.

Supporting read operations (logical capability list, not a mandate to duplicate existing repositories or expose all reads on a single interface):

| Operation | Responsibility |
|---|---|
| getQuestionBankSummary() | Eligible bank counts by canonical scope |
| getPublishedQuestions() | Shared published content provider; bounded fetching |
| getQuestionProgress() | Reuse/adapt existing BE-02 progress read |
| getQuizAssignment() | Restore fixed owner-scoped assignment |
| getQuizHistory() | Reuse/adapt paginated BE-02 history |
| getQuizAttemptDetail() | Reuse/adapt existing attempt detail |
| getModuleQuizPass() | Applicable durable module pass read model |

Together with createAssignment and submitQuiz these are nine operations. Reuse existing bookmark operations separately. Exact read parameters, error contracts, pagination and ownership composition follow ENG-04 and applicable checkpoint; no duplicate content provider.

## 6. Logical DTOs (AGREED)

```ts
type QuizScopeType = "GLOBAL" | "DOMAIN" | "MODULE" | "LESSON";
type QuizScope = { scopeType: QuizScopeType; scopeId: string };
type QuizPurpose = "LESSON_QUIZ" | "MODULE_QUIZ" | "CUSTOM_QUIZ";
type QuizMode = "RANDOM" | "ALL" | "UNANSWERED" | "INCORRECT" | "BOOKMARKED";

type CreateQuizRequest =
  | { attemptId: string; purpose: "LESSON_QUIZ"; lessonId: string }
  | { attemptId: string; purpose: "MODULE_QUIZ"; moduleId: string }
  | {
      attemptId: string;
      purpose: "CUSTOM_QUIZ";
      scope: QuizScope;
      mode: QuizMode;
      count: number | "ALL";
    };

interface QuizAssignment {
  attemptId: string;
  purpose: QuizPurpose;
  scope: QuizScope;
  mode: QuizMode;
  assessmentVersion: number | null;
  questions: AssignedQuestion[];
  createdAt: string;
  expiresAt: string;
}

interface AssignedQuestion {
  questionId: string;
  questionVersion: number;
  type: QuestionType;
  content: string;
  options: QuestionOption[];
}

interface SubmitQuizRequest {
  attemptId: string;
  answers: QuizAnswer[];
}

interface QuizAnswer {
  questionId: string;
  selectedAnswerIds: string[];
}

interface QuizResult {
  attemptId: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  score: number;
  passed: boolean | null;
  submittedAt: string;
  questionResults: QuestionResult[];
}

interface QuestionResult {
  questionId: string;
  questionVersion: number;
  selectedAnswerIds: string[];
  correctAnswerIds: string[];
  isCorrect: boolean;
  explanation: string;
}
```

These are logical workspace DTOs, not complete physical persisted snapshots. QuestionType/QuestionOption follow CA-03 with stable option IDs. QuizScope reuses the BE-02 Scope shape with target taxonomy, GLOBAL scopeId "global"; avoid independent duplicate shared types. Question versions and designated assessment versions are positive integers per CA-06; custom assessmentVersion may be null. Locale presentation/references, authoritative snapshot fields, result/read-model integration and exact physical encodings follow ENG-04. Preserve needed feedback/lesson/reference links. A custom quiz has passed=null and no designated completion side effect. UI refreshes authoritative affected progress via Data Core; do not infer completion from local score in Account mode.

Purpose, scope and mode are independent: designated LESSON_QUIZ / LESSON / RANDOM and MODULE_QUIZ / MODULE / RANDOM use server/local authoritative assessment definition for count, scope and rules; client cannot override them. CUSTOM_QUIZ can use a valid scope and mode, never completes a lesson/module merely because its scope is LESSON/MODULE. Count and mode compatibility validated, existing approved presets/cap apply. Attempt ID is client-generated UUID before create; replay of same ID and same request returns the same assignment, never resamples; conflicting payload rejected. Workspace submits only attemptId and full answer set. Account adapter forwards attemptId and answers; server derives owner, scope, purpose, version and grading from authoritative assignment. Guest adapter validates local assigned set and maps to grade_quiz transport with questionId/questionVersion/selectedAnswerIds only; server resolves current eligible questions and returns grading/feedback without owner, purpose, completion or user writes. Local adapter derives purpose/pass/completion from local assignment plus returned result, commits once per attemptId; replays cannot increment local counters twice. Guest data remains self-reported, not server-validated assignment evidence. Preserve fixed version and order through refresh, retry and language switching; a deliberate new attempt has a new ID. Existing BE-02 receipt and owner-fencing rules remain binding.

## 7. Feature organization (AGREED)

Feature-first under website/src/features/quiz/: core/ (contracts, sampling, grading, validation), repositories/ (local and remote adapters), services/ (assignment/submission/draft lifecycle), hooks/ (workspace/navigation), components/ (workspace, carousel, left navigator, renderers), catalog/ (filters and quiz discovery), results/ (feedback/history). Directional structure, not mandatory empty folders; create only needed modules. Reuse features/content shared registry and route helpers, existing data-core contracts/identity/query/sync and shared UI. No duplicate taxonomy, global state or speculative abstractions. Keep pure core testable independently of Astro/React/DB.

## 8. Checkpoint plan (AGREED; .1 and .4 APPROVED in v1.2)

| ID | Scope | Dependencies |
|---|---|---|
| WEB-04.1 | Quiz Core: pure TS contracts, random sampling, module coverage, exact-match grading, validation and unit tests | BE-02.10 and WEB-03.1 INTEGRATED; execute after WEB-03.3/.4/.5 INTEGRATED per PO queue order |
| WEB-04.2 | Question Bank: physical schema, translations/references/publication, Content Provider, published queries/RLS and fixture data | WEB-03.1 integrated; WEB-06.1/.2 prepared under approved group |
| WEB-04.3 | Assessment & Assignment: definition, fixed snapshot, server sampling, seven-day expiry, create idempotency, shared grader and public read-only grade_quiz plus authenticated submit validation | .1 integrated, .2 and WEB-06.1/.2 prepared |
| WEB-04.4 | Quiz Workspace: renderer, single/multiple choice, carousel, LEFT full navigator, draft interaction, responsive, feedback/results | WEB-04.1 INTEGRATED; isolated fixtures, no DB dependency |
| WEB-04.5 | Quiz Persistence: Guest/Account repository adapters, IndexedDB, RPC integration (Guest grade_quiz then atomic local commit, Account submit_quiz), online-only grading, draft restore, history/progress/sync and identity | .2/.3 and WEB-06.2 prepared, .4 and BE-02.10 integrated |
| WEB-04.6 | Quiz Catalog: domain cards, cascading scope filters, five modes, count and start quiz | .2–.5 and WEB-06.3/WEB-03.2 preparation |
| WEB-04.7 | Quiz Integration: embedded Knowledge Check, Chapter Quiz, bookmarks, completion/current-version pass and progress | WEB-03.2 prepared slots, .3–.6 and WEB-06.3 preparation |
| WEB-04.8 | Quiz Acceptance: regression, security, Guest/Account parity, CI, browser and DEV acceptance | .1–.7 and WEB-06.4 INTEGRATED |

WEB-04.1 and WEB-04.4 are explicitly approved for bounded sequential implementation under v1.2, after WEB-03.3/.4/.5 are INTEGRATED. Remaining six checkpoints stay DRAFT. Use the existing BE-02 and integrated Content Foundation; no competing taxonomy. Claim one eligible task at a time from latest dev; use feature branch feat/web-04-quiz-engine, synchronize safely after each merge (recreate from dev if deleted). Independently mergeable scoped PR per checkpoint, architect review, green CI and explicit PO merge authorization. Physical schema, RPC/IndexedDB types, manifest/registry and cross-engine integration remain ENG-04 work. No parallel worker or runtime cutover authorized.

### WEB-04.1 — Quiz Core bounded implementation (APPROVED)

Implement pure TypeScript logical contracts, validation, sampling and grading under features/quiz/core/ following CA-03/06 and sections 3, 5–7. Reuse shared Content Foundation and BE-02 types/helpers where compatible without changing active data contracts. Keep pure inputs explicit and independently testable; do not invent a second Content Registry. Validate discriminated CreateQuizRequest, scope/purpose/mode/count, stable IDs and versions, question/option/answer integrity, nonempty complete assigned sets, duplicate/unknown answers and type-specific cardinality. Select eligible published questions from supplied validated inputs, without replacement, module coverage of each published lesson and effective count, configurable designated defaults 5/10; reject insufficient required pool. Five Custom Quiz modes using supplied progress/bookmark facts; enforce 200 cap and preserve approved presets. Exact ordering/batching for All above cap and version-sensitive mode semantics beyond CA-03/06 remain pending; do not invent new product rules. Use injectable randomness for deterministic tests where useful, no new dependency. Preserve fixed assignment order/version and logical seven-day validity in pure helpers where applicable, no real assignment storage, RPC or remote clock semantics. Exact-match grading with equal weights, no partial credit, integer threshold 2*correct>=total and custom passed=null. Do not produce completion side effects from custom attempts. Reuse existing compatible grading utilities rather than duplicate; do not replace existing active demo/runtime contract until authorized integration. No Account-side local authoritative grading or assignment fallback.

Acceptance: focused unit tests for valid/invalid request/answer shapes, question types, duplicate/unknown/missing answers, empty/insufficient pool, deterministic sampling without duplicates, module coverage/effective count, filter modes, count/cap, exact threshold including odd counts and custom noncompletion, fixed input version/order and expiry boundary where implemented. Existing pnpm check, format:check, validate:content, test and build pass; review diff. No UI, SQL, RPC, IndexedDB schema, hosted DB, public route changes, official curriculum, CMS, new dependencies or other checkpoints. Record actual evidence and known deferred contracts; independently mergeable scoped PR into dev.

### WEB-04.4 — Quiz Workspace bounded implementation (APPROVED)

After WEB-04.1 INTEGRATED, implement reusable React Quiz Workspace within existing Astro/Starlight architecture, using isolated fixture assignments and explicit injected callbacks/data inputs. Reuse approved shared UI, existing styles/tokens and typed VI/EN messages; compact Knowledge Check variant and wider Chapter/Custom Quiz variant share question renderer, state and controls. Full question list LEFT (never right); 1–10 positions visible in Carousel, >10 compact Carousel with full left panel, compact panel/popover on narrow viewports. Active/answered/unanswered indicators distinguishable without color alone. Single/multiple choice selection and navigation preserve draft answers in workspace state. Provide controlled draft restore and locale/fallback inputs so fixture tests demonstrate fixed assignment and preserved answers; no actual IndexedDB, auth or remote persistence until .5. Full-set submit disabled until all questions answered, one in-flight submit, render loading/error/result and retry via callbacks. Results show correct/incorrect choices, explanations and relevant references when supplied. Lesson/Chapter feedback only after submit; Custom per-question feedback optional under CA-03, exact answer-lock behavior remains pending; do not add unapproved policy. Bookmark presentation/callback only when supplied; no fake successful persistence, progress, live grading or real remote submit. Validate safe question Markdown presentation using existing supported mechanisms, no arbitrary executable HTML/MDX or new parser dependency without approval. No fabricated public catalog or active route replacement. Use isolated fixture harness, excluded from official progress and production content. Fixture result is clearly test-only; no second active runtime.

Acceptance: unit/component tests and representative browser evidence for 1, 10, >10 and up-to-cap assignment navigation, single/multiple choice, preserved answers through navigation/controlled restore and locale change, disabled incomplete submit, in-flight guard/error/result/retry, feedback visibility, keyboard/focus, mobile/tablet/desktop, no overflow, light/dark, VI/EN and explicit fallback. Existing site regression and pnpm check, format:check, validate:content, test, build green. No DB/SQL/RPC, IndexedDB schema, real repository integration, content provider, public route cutover, CMS, official N01, other checkpoint or main release. Record actual checks, limitations, SHA and scoped PR. If safe rendering or independent integration is blocked by a missing contract/dependency, record blocker rather than introduce unapproved runtime or dependency.

## 9. Decision register

| ID | AGREED |
|---|---|
| QE-A01 | Functional-first QuizRepository; local/remote adapters reuse BE-02 identity |
| QE-A02 | Separate Scope, Purpose and Mode |
| QE-A03 | Discriminated CreateQuizRequest; designated rules authoritative |
| QE-A04 | Fixed Assignment Snapshot and idempotent creation |
| QE-A05 | Submit only attemptId and answers; preserve MutationResult |
| QE-A06 | Reuse BE-02 Data Core, shared Content Provider and existing reads/bookmarks |
| QE-A07 | Feature-first organization without empty scaffolding |
| QE-A08 | Eight WEB-04 checkpoints and dependencies |
| QE-A09 | Pure WEB-04.1 may be admitted independently |
| QE-A10 | Physical DB/API/IndexedDB/manifest contracts coordinated in ENG-04 |

These are supplemental decision IDs approved by PO, not a reconstruction of unavailable earlier QE01–QE26 verbatim. Existing agreed UI/CA-03–08 decisions remain binding.

## 10. Implementation and acceptance boundary

WEB-04 parent is not executable; only WEB-04.1 and .4 are individually approved under v1.2 and eligible after their queue dependencies are integrated. WEB-03.1 is integrated; preserve the active ENG-01 checkpoint claims. Shared content foundation is the dependency for taxonomy/scope integration; coordinate DB/content registry/manifest, user-data contract changes and cross-engine integration with ENG-04. Logical QuizRepository/DTOs and checkpoint sequence are now agreed. Physical schema/RPC/IndexedDB and integration details remain pending ENG-04; only the bounded acceptance above is approved. Do not infer execution authorization from design approval.

Validate assigned-set integrity (server Account, local Guest), public presentation excludes answers/explanation, anonymous grading read-only and no user writes, Guest offline draft preserved without local grading fallback, stale Guest version rejects whole request, 7-day expiry/restart, exact grading, no duplicate answers/statistics, count/coverage/cap, filter modes, stale version handling, owner isolation and forged client values, Guest/Account parity, draft restore and locale switch, left-side navigator responsive behavior incl 1–10 and >10, no horizontal overflow, bookmark, feedback/results/retry, designated completion and current-version module pass, and applicable CI/DEV evidence. Use isolated fixtures, no official N01 content until WEB-06 accepted. Exact test scope per approved checkpoint; no additional implementation, hosted mutation or production authority.

## 10. PO amendment v1.3 — online server grading for both identities

Supersedes local Guest production grading in v1.2/CA-03; INT-04 API01–30 as amended. Public Content API never sends answer keys or explanations before grading. Public grade_quiz(p_questions JSONB) returns total/correct/incorrect, percent score and per-question version/selected/correct IDs/explanation and applicable presentation/reference feedback; 1..200 unique eligible current-version questions, full valid selection per question, all-or-nothing validation. It does not authorize Guest assignment membership or completion and never creates database user records, receipts, history or progress. Account submit_quiz remains authenticated only and uses fixed server snapshot. Same private grading implementation; no account fallback to grade_quiz for authoritative persistence. Guest local submit uses stable attempt ID, retains pending draft on network failure, commits only after valid full response and current identity check, no local fallback. Guest grading request can be replayed read-only; local result commit idempotent. Guest old version cannot be graded after bank changes; preserve draft on transport errors, explicit restart on content mismatch/expiry. Feedback is full submit for designated quizzes; optional custom per-question feedback remains deferred to bounded design, no extra public answer lookup endpoint. Public grading still permits answer harvesting by repeated calls; no secure-exam or anti-cheat claim. Separate future system-wide anti-spam/abuse phase (ABUSE-01 DRAFT) before public launch review; no new service/implementation now. Existing WEB-04.1/.4 v1.2 approvals/evidence remain immutable; .4 fixture-only callbacks remain suitable, do not expand active scope. Future .2/.3/.5–.8 use v1.3 on explicit admission. No official curriculum or hosted mutation approved.

## INT-08 dependency amendment (v1.4, 2026-12-13 ICT)
PO approves five-stage design in WEB-06 v1.0, target server grading from v1.3 unchanged. .2/.3/.5 Stage C preparation after shared foundation; .6/.7 Stage D after route slots; .8 after WEB-06.4 activation. All these tasks remain DRAFT. Preserve .1/.4 immutable v1.2 integrated evidence. Preparation branch exception requires later explicit approval; no new execution.
