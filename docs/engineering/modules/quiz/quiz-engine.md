# Quiz engine

<!-- docs-graph -->
```json
{
  "id": "QUIZ-ENGINE",
  "kind": "specification"
}
```
<!-- /docs-graph -->

Published Quiz questions are Supabase-authoritative; Git is the authoring source. Quiz runtime never enforces global FE/DB digest or schema equality. See the published question runtime rules below.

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

Target scopes DOMAIN/MODULE/LESSON/GLOBAL; purpose distinguishes designated Knowledge Check/Chapter Quiz and Custom Quiz. Only designated lesson quiz pass completes its lesson; Chapter Quiz pass persists separately from bounded attempt history and is applicable to current assessment version. Module completion derived from nonempty current published lesson set all completed AND applicable pass; no practice gate or prerequisite access lock. Custom Quiz records question progress/history only, never grants lesson/chapter completion. Preserve current BE-02 history/retention, monotonic lesson progress and identity isolation; CA-06 question needs-review and module reassessment policy binding. One-shot guest import remains self-reported; module-pass import validation, version applicability, read models and exact assignment/API/DB/IndexedDB contracts follow the current Data architecture. No branch-dependent runtime or legacy compatibility layer. Applied SQL migrations immutable.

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

## Published question runtime
### Published bank and scope
- Quiz catalog, question provider, new Guest/Account assignment and grading must not compare FE build manifest with DB contentDigest/schemaVersion or require a successful get_content_registry_state preflight. Do not fetch DB digest just to echo it back as expected, bypass a guard with a constant, or fall back to Git/bundled bank.
- Quiz public RPC contracts have no manifest expectation arguments: get_question_bank_summary, get_published_questions, create_quiz_assignment, grade_quiz. Account submit/restore already use fixed assignment contracts; retain them. Preserve this contract in forward migrations, typed clients, fixtures and tests; shared content helpers may remain for non-Quiz consumers.
- Read published eligible DB questions and actual available counts. Existing static taxonomy may provide navigation/labels and scope selection, never a global mismatch veto. DB determines scope eligibility; do not reject an entire valid pool for unknown FE-only taxonomy IDs. Use meaningful fallback for missing display metadata without fabricating content. A new FE lesson absent in DB returns empty/unavailable only for that lesson. Existing unrelated scopes remain usable.
- Preserve designated Lesson/Module assessment and progress contracts. Use DB authoritative definitions/versions where needed; validate only the actual requested assessment and its progress eligibility, not unrelated content. Do not silently credit obsolete assessment/version or block Custom Quiz for such differences.

### Correctness controls
Keep existing per-question ID/version for Guest grading, fixed Account assignment snapshots, scope/published validation, access controls, answer-key confidentiality, server grading, owner boundaries, idempotency, limits, and history. Bank revision may remain DB-originated solely for pagination/selection consistency when a publication occurs mid-read; no Git comparison, no permanent admission gate. A revision change during pagination prompts bounded refresh; actual stale question at submit gets specific recovery, not silent regrading with changed answers. Preserve publication locks/transactions and existing user data.

### Availability and recovery
Start when the actual eligible DB pool supports selected scope/mode/count. Git 78 vs DB 72 -> review 72. No new publish -> existing questions remain available. If no eligible questions, display empty; if requested scope is absent, localize scope unavailable; network/API failures -> meaningful retryable errors. Never show a global synchronization error in Quiz; do not mask real RPC errors. Preserve current QS/QW UI, modes, sampling/counts, Guest IndexedDB/Account data and locale. No question authoring, ranking, new UI design, new engine, publication automation or unrelated performance refactor.
