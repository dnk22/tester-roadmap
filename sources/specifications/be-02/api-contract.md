# BE-02 Detailed API Contract — v1.2

Normative V1. Supabase SDK .schema("api").from(view)/.rpc(name,args), SQL snake_case p_ params, TS camelCase. RPC JSONB returns camelCase DTO; view columns snake_case mapped by repository. No extra HTTP client, no universal REST wrapper. Auth UID derived from verified request, never user_id supplied. All UUIDs canonical strings; timestamp ISO 8601 UTC; map to epoch ms in IndexedDB. Required fields unless explicitly optional/nullable. Limits and status sets in database-schema.md/database-security.md.

## DTOs
```ts
type LessonStatus = "IN_PROGRESS" | "COMPLETED";
type PracticeStatus = LessonStatus;
type AssessmentResult = "PASSED" | "FAILED" | "SELF_ASSESSED" | "NOT_ASSESSED";
type QuizScopeType = "LESSON" | "PHASE" | "LEVEL" | "GLOBAL";
type QuizMode = "ALL" | "RANDOM" | "INCORRECT" | "UNANSWERED" | "BOOKMARKED";
type TargetType = "LESSON" | "QUESTION" | "PRACTICE";
type ArtifactType = "TEST_CASE" | "BUG_REPORT" | "NOTE";
type JsonValue = null | boolean | number | string | JsonValue[] | JsonObject;
type JsonObject = { [key: string]: JsonValue };
type ISODateTime = string;
type Page<T> = { items: T[]; nextCursor: string | null };
type PageInput = { cursor?: string; limit?: number };
type Scope = { scopeType: QuizScopeType; scopeId: string };
type LessonProgress = {
  lessonId: string; status: LessonStatus; startedAt: ISODateTime;
  completedAt: ISODateTime | null; lastAccessedAt: ISODateTime; updatedAt: ISODateTime;
};
type LessonStatusMap = Record<string, LessonStatus>;
type QuestionProgress = {
  questionId: string; lastQuestionVersion: string; lastResult: "CORRECT" | "INCORRECT";
  attemptCount: number; correctCount: number; incorrectCount: number;
  firstAnsweredAt: ISODateTime; lastAnsweredAt: ISODateTime; updatedAt: ISODateTime;
};
type QuizAttemptSummary = Scope & {
  id: string; quizMode: QuizMode; assessmentVersion: string;
  totalQuestions: number; correctAnswers: number; incorrectAnswers: number;
  startedAt: ISODateTime; submittedAt: ISODateTime;
};
type QuizAttemptAnswer = {
  questionId: string; questionVersion: string; selectedAnswerIds: string[]; isCorrect: boolean;
};
type QuizAttemptDetail = QuizAttemptSummary & { answers: QuizAttemptAnswer[] };
type PracticeProgress = {
  practiceId: string; completionStatus: PracticeStatus; latestAssessmentResult: AssessmentResult;
  attemptCount: number; passedCount: number; failedCount: number; startedAt: ISODateTime;
  completedAt: ISODateTime | null; lastAttemptedAt: ISODateTime | null; updatedAt: ISODateTime;
};
type PracticeAttemptSummary = {
  id: string; practiceId: string; practiceVersion: string; completionStatus: PracticeStatus;
  assessmentResult: AssessmentResult; score: number | null;
  startedAt: ISODateTime; submittedAt: ISODateTime;
};
type PracticeAttemptDetail = PracticeAttemptSummary & { resultSummary: JsonObject };
type ArtifactSummary = {
  id: string; practiceId: string; artifactType: ArtifactType; title: string;
  schemaVersion: number; createdAt: ISODateTime; updatedAt: ISODateTime;
};
type PracticeArtifact = ArtifactSummary & { content: JsonObject };
type Bookmark = { targetType: TargetType; targetId: string; createdAt: ISODateTime };
type DailyActivity = {
  activityDate: string; lessonsCompleted: number; quizSubmissions: number;
  questionsAnswered: number; practiceSubmissions: number;
};
type BootstrapSummary = {
  completedLessons: number; answeredQuestions: number; completedPractices: number;
  correctAnswers: number; totalAnswers: number;
};
type BootstrapData = {
  lessonStatusMap: LessonStatusMap; summary: BootstrapSummary;
  lastAccessedLessonId: string | null; updatedAt: ISODateTime;
};
type ProgressSummary = BootstrapSummary & {
  publishedLessons: number; publishedQuestions: number; publishedPractices: number;
  latestCorrectQuestions: number; quizSubmissions: number; practiceSubmissions: number;
  learnPercentage: number | null; reviewCoveragePercentage: number | null;
  practicePercentage: number | null; currentAccuracyPercentage: number | null;
  attemptAccuracyPercentage: number | null;
};
type ActivityItem = {
  type: "LESSON_COMPLETED" | "QUIZ_SUBMITTED" | "PRACTICE_SUBMITTED" | "BOOKMARK_SAVED" | "ARTIFACT_SAVED";
  id: string; contentId: string; occurredAt: ISODateTime;
  summary: JsonObject;
};
type OpenLessonRequest = { lessonId: string; operationId: string };
type OpenPracticeRequest = { practiceId: string; operationId: string };
type SubmitQuizRequest = Scope & {
  attemptId: string; quizMode: QuizMode; assessmentVersion: string;
  startedAt: ISODateTime; answers: { questionId: string; selectedAnswerIds: string[] }[];
};
type QuizSubmissionResult = {
  attemptId: string; totalQuestions: number; correctAnswers: number; incorrectAnswers: number;
  score: number; passed: boolean | null; submittedAt: ISODateTime;
  questionResults: { questionId: string; isCorrect: boolean }[];
  lessonProgress: LessonProgress | null;
};
type SubmitPracticeRequest = {
  attemptId: string; practiceId: string; practiceVersion: string;
  startedAt: ISODateTime; submission: JsonObject;
};
type PracticeSubmissionResult = {
  attemptId: string; practiceId: string; completionStatus: PracticeStatus;
  assessmentResult: AssessmentResult; score: number | null; resultSummary: JsonObject;
  submittedAt: ISODateTime; practiceProgress: PracticeProgress;
};
type SaveArtifactRequest = {
  operationId: string; artifactId: string; practiceId: string;
  artifactType: ArtifactType; title: string; content: JsonObject; schemaVersion: number;
};
type DeleteArtifactRequest = { operationId: string; artifactId: string };
type DeleteArtifactResult = { artifactId: string; deleted: boolean };
type SetBookmarkRequest = {
  operationId: string; targetType: TargetType; targetId: string; bookmarked: boolean;
};
type SetBookmarkResult = {
  targetType: TargetType; targetId: string; bookmarked: boolean; createdAt: ISODateTime | null;
};
type AlreadyProcessed = {
  status: "ALREADY_PROCESSED"; operationId: string; processedAt: ISODateTime; resultReference: string | null;
};
type MutationResult<T> = T | AlreadyProcessed;
type GuestImportRequest = {
  importId: string; registrationProof: string; schemaVersion: 1;
  data: {
    lessonProgress: LessonProgress[]; questionProgress: QuestionProgress[];
    quizAttempts: QuizAttemptDetail[]; practiceProgress: PracticeProgress[];
    practiceAttempts: PracticeAttemptDetail[]; bookmarks: Bookmark[];
    artifacts: PracticeArtifact[]; dailyActivity: DailyActivity[];
  };
};
type GuestImportResult =
  | { status: "IMPORTED"; importId: string; importedAt: ISODateTime }
  | { status: "FAILED"; importId: string; errorCode: string };
```
Scope GLOBAL uses scopeId "global"; scope IDs from registry. LESSON+ALL full lesson assessment only. Unsupported demo mode rejected, not implemented via invented official content. Actual lesson quiz exact nonempty set, equal weights, all answered, 2*correct>=total. Score percentage derived without pre-rounding threshold. Review passed and lessonProgress null. Account server authoritative; Guest local same DTO and rules. Server timestamps authoritative, client startedAt validated <= server accepted time, reject invalid/future rather than fabricate, account ordering by accepted server operations. Replay returns AlreadyProcessed or safe stored original outcome, never overwrites newer cache; invalidate/refresh instead.

## Read views
All views SECURITY INVOKER, exact column allowlist, read only. Owner derived from RLS; view may expose own user_id for ownership only, repository strips it. View columns:
- api.lesson_progress: all columns listed for platform.lesson_progress.
- api.question_progress: all listed question progress columns.
- api.quiz_history: quiz_attempts columns, no answers.
- api.quiz_attempt_answers: attempt_id,question_id,question_version,selected_answer_ids,is_correct, ownership through parent.
- api.practice_progress: all listed practice progress columns.
- api.practice_history: practice_attempts summary columns excluding result_summary; detail retrieved via explicit own-attempt query/function if needed (demo result detail available through submit; get_practice_attempt_detail RPC as supporting read operation).
- api.practice_artifacts: id,user_id,practice_id,artifact_type,title,schema_version,created_at,updated_at, no content.
- api.bookmarks: user_id,target_type,target_id,created_at.
- api.daily_activity: user_id,activity_date,lessons_completed,quiz_submissions,questions_answered,practice_submissions.

## Read operations
| TS service | Transport | Input | Output |
|---|---|---|---|
| getBootstrap | RPC get_bootstrap() | none | BootstrapData |
| getLessonStatusMap | lesson_progress view, select lesson_id,status | optional lessonIds | LessonStatusMap |
| getQuestionProgress | question_progress view | questionIds required | QuestionProgress[] |
| getQuizHistory | quiz_history view | optional scope + PageInput | Page<QuizAttemptSummary> |
| getQuizAttemptDetail | RPC get_quiz_attempt_detail(p_attempt_id UUID) | attemptId | QuizAttemptDetail |
| getPracticeProgress | practice_progress view | practiceIds required | PracticeProgress[] |
| getPracticeHistory | practice_history view | optional practiceId + PageInput | Page<PracticeAttemptSummary> |
| getPracticeAttemptDetail | RPC get_practice_attempt_detail(p_attempt_id UUID) | attemptId | PracticeAttemptDetail |
| getArtifacts | practice_artifacts view | optional practiceId,artifactType + PageInput | Page<ArtifactSummary> |
| getArtifactDetail | RPC get_artifact_detail(p_artifact_id UUID) | artifactId | PracticeArtifact |
| getBookmarks | bookmarks view | optional targetType + PageInput | Page<Bookmark> |
| getProgressSummary | RPC get_progress_summary(p_scope_type TEXT DEFAULT 'GLOBAL',p_scope_id TEXT DEFAULT 'global') | optional Scope | ProgressSummary |
| getDailyActivity | daily_activity view | from/to UTC date inclusive | DailyActivity[] |
| getRecentActivity | RPC get_recent_activity(p_limit INTEGER DEFAULT 100) | limit 1..100 | ActivityItem[] |

All RPC read return JSONB. Detail not found/pruned/other owner -> NOT_FOUND without revealing owner/existence. Quiz detail one consistent snapshot, no separate answer request race. Artifact and practice detail require restricted private read helper for content omitted from view; enforce ownership. Read-only helpers may use writer role with explicit SELECT only in function body, no writes. Do not allow direct arbitrary query. ID lists validated and batched <=200 per request; status map can be fetched paginated (<=100 per batch) and assembled; no per-item request. Date window max 366 days per request (engineering default); paginate/batch longer windows. Read views limit provider max rows to 1000; service page limit 20/max100, fetch limit+1 for cursor; select explicit columns, filters allowlisted and values escaped by SDK. Cursor opaque base64url of versioned JSON tuple + scope/filter fingerprint; validate types/ranges and matching filters, no auth trust. Sort descending submittedAt,id for attempts; updatedAt,id for artifacts; createdAt,targetType,targetId for bookmarks, strict lexicographic less-than; UTC timestamp string precision preserved for server cursor (do not round to ms before comparison). Not a stable historical snapshot under concurrent update/delete; UI refresh. No offset pagination. For ID lists beyond provider limit, chunk and merge; empty list returns empty. Current published registry excludes demo/draft/retired from formal summary; no content yet => denominators 0 and rates null; demo UI separate. Bootstrap map may include demo state; resume resolve visible IDs. Overall lifetime quiz/practice submissions from activity_daily; scoped lifetime quiz count not reconstructible after prune, do not fabricate: scoped summary exposes counts from appropriate persistent progress, lifetime submission fields only global (for non-global use null; TS adjust nullable for these two fields). Daily activity may include demo and labeled UTC/all activity; recent timeline derived not audit log.

## Write RPC signatures (RETURNS JSONB)
| RPC | SQL parameters in order | TS result |
|---|---|---|
| open_lesson | p_lesson_id TEXT, p_operation_id UUID | MutationResult<LessonProgress> |
| submit_quiz | p_attempt_id UUID,p_scope_type TEXT,p_scope_id TEXT,p_quiz_mode TEXT,p_assessment_version TEXT,p_started_at TIMESTAMPTZ,p_answers JSONB | MutationResult<QuizSubmissionResult> |
| open_practice | p_practice_id TEXT,p_operation_id UUID | MutationResult<PracticeProgress> |
| submit_practice | p_attempt_id UUID,p_practice_id TEXT,p_practice_version TEXT,p_started_at TIMESTAMPTZ,p_submission JSONB | MutationResult<PracticeSubmissionResult> |
| save_artifact | p_operation_id UUID,p_artifact_id UUID,p_practice_id TEXT,p_artifact_type TEXT,p_title TEXT,p_content JSONB,p_schema_version INTEGER | MutationResult<PracticeArtifact> |
| delete_artifact | p_operation_id UUID,p_artifact_id UUID | MutationResult<DeleteArtifactResult> |
| set_bookmark | p_operation_id UUID,p_target_type TEXT,p_target_id TEXT,p_bookmarked BOOLEAN | MutationResult<SetBookmarkResult> |
| import_guest_data | p_import_id UUID,p_registration_proof TEXT,p_schema_version INTEGER,p_data JSONB | GuestImportResult |

No default args on mutations. Example supabase.schema("api").rpc("open_lesson",{p_lesson_id:lessonId,p_operation_id:operationId}). p_answers is array of camelCase answer objects; p_data object exactly GuestImportRequest.data. No user_id, no client score/status in normal submits. save_artifact create/update own id only, stable practice/type; delete no-op for absent/other owner (deleted false); replay never deletes a newly created row. Set desired state not toggle, retain createdAt on repeated add. Open operation actual page access not GET/prefetch; receipt same ID no second access timestamp change. Quiz/practice receipt check precedes current version validation on replay. Backend validates full payload/scope/version, computes score and updates all state in transaction, no client-side update status. Demo practice supports one automatic range validation and a self-assessment fixture; use only explicit validated demo payload; engine config contracts later. Practice result summary <=64 KiB. No partial write on invalid data. Cache targeted update only with current owner/generation; invalidate affected summary/map/history/question scope rather than refetch all data. Backend confirms success before marking synced. Guest import one-shot, never queue, never retry. See security doc for proof encoding/trigger/rollback.

## Errors and retries
DataError { code: DataErrorCode; retryable:boolean; messageKey:string }. Codes UNAUTHENTICATED, FORBIDDEN, VALIDATION_ERROR, CONTENT_NOT_FOUND, CONTENT_VERSION_MISMATCH, OPERATION_CONFLICT, IMPORT_NOT_ALLOWED, NOT_FOUND, STORAGE_ERROR, NETWORK_ERROR, RATE_LIMITED, INTERNAL_ERROR. Stable safe mapping from explicit SQL/application errors; SQLSTATE 42501/auth errors mapped without raw database details, unexpected errors generic. HTTP transport failure no false success. ALREADY_PROCESSED is successful receipt acknowledgement, not error; refresh affected queries. SDK owns refresh, no recursive custom refresh loop. Network/rate limit limited retry 2/5/15s; respect Retry-After; no validation/permission/internal auto retry by default. Import NEVER retries, even rate limit. No proof/payload/credentials in logs. Validate payload before DB transaction as possible; hard limits enforced server-side. No raw SQL/HTTP response logs from practice. Required server/client contract tests assert exact shapes, null handling, timestamp mapping, owner isolation, threshold, duplicate/replay, pagination, error mapping. No full official engines or CMS here.
