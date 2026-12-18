import {
  bankPublicationQuestionSchema,
  createPublicationPlan,
  fingerprint,
  publicationSnapshotSchema,
  verifyPublicationManifest,
} from "./publication-plan.ts";

export const MANAGED_DEV_TARGET = "hosted-dev:chqshdbntttxzrahlcma";

export function managedPublicationConnection(target: string) {
  if (target === MANAGED_DEV_TARGET)
    return {
      host: "db.chqshdbntttxzrahlcma.supabase.co",
      port: 5432,
      tls: true,
    };
  const match = /^local:([1-9][0-9]{0,4})\/postgres$/u.exec(target);
  const port = Number(match?.[1]);
  if (!match || port > 65535) throw new Error("PUBLICATION_TARGET_NOT_ALLOWED");
  return { host: "127.0.0.1", port, tls: false };
}

export function managedInitialization(
  target: string,
  sourceRevision: string,
  manifestInput: unknown,
  snapshotInput: unknown,
) {
  managedPublicationConnection(target);
  const manifest = verifyPublicationManifest(manifestInput);
  const current = publicationSnapshotSchema.parse(snapshotInput);
  // This one-time cutover handoff cannot publish fixture or curriculum data.
  if (
    manifest.domains.length ||
    manifest.modules.length ||
    manifest.lessons.length ||
    manifest.assessments.length ||
    manifest.practices.length
  )
    throw new Error("PUBLICATION_NORMAL_MANIFEST_NOT_EMPTY");
  const plan = createPublicationPlan({
    target,
    sourceRevision,
    manifest,
    current,
    questions: [],
    initialize: true,
  });
  if (
    plan.review.kind !== "INITIALIZE" ||
    plan.review.expected !== null ||
    plan.review.rows.length ||
    plan.review.after.questionBankRevision !== "0"
  )
    throw new Error("PUBLICATION_INITIALIZATION_ONLY");
  return plan;
}

const n02Module = "newbie-n02";

export function managedN02Publication(
  target: string,
  sourceRevision: string,
  manifestInput: unknown,
  snapshotInput: unknown,
  authoredQuestions: unknown[],
) {
  managedPublicationConnection(target);
  const manifest = verifyPublicationManifest(manifestInput);
  const current = publicationSnapshotSchema.parse(snapshotInput);
  const module = manifest.modules.find(({ id }) => id === n02Module);
  const lessons = new Set(
    manifest.lessons
      .filter(
        ({ moduleId, status }) =>
          moduleId === n02Module && status === "published",
      )
      .map(({ id }) => id),
  );
  const scoped = authoredQuestions
    .map((row) => bankPublicationQuestionSchema.parse(row))
    .filter(({ lessonId }) => lessons.has(lessonId));
  if (
    module?.status !== "published" ||
    lessons.size !== 4 ||
    scoped.length !== 44 ||
    scoped.some(({ status }) => status !== "published")
  )
    throw new Error("PUBLICATION_N02_SOURCE_SCOPE");

  const ids = new Set(scoped.map(({ id }) => id));
  if (
    current.questions.some(
      ({ lessonId, id }) => lessons.has(lessonId) && !ids.has(id),
    )
  )
    throw new Error("PUBLICATION_N02_UNEXPECTED_DELTA");

  const plan = createPublicationPlan({
    target,
    sourceRevision,
    manifest,
    current,
    questions: scoped.map((question) => ({
      question,
      reviewedPresentation: false,
    })),
    initialize: false,
  });
  const counts = {
    domain: 0,
    module: 0,
    lesson: 0,
    assessment: 0,
    practice: 0,
    question: 0,
  };
  for (const { family, id, action } of plan.review.rows) {
    const allowed =
      family === "module"
        ? id === n02Module
        : family === "lesson"
          ? lessons.has(id)
          : family === "assessment"
            ? id === "MODULE_QUIZ:" + n02Module ||
              (id.startsWith("LESSON_QUIZ:") &&
                lessons.has(id.slice("LESSON_QUIZ:".length)))
            : family === "question" && ids.has(id);
    if (action !== "INSERT" || !allowed)
      throw new Error("PUBLICATION_N02_UNEXPECTED_DELTA");
    counts[family]++;
  }
  if (plan.review.kind === "CODE_ONLY" && !plan.review.rows.length) return plan;
  if (
    plan.review.kind !== "COORDINATED" ||
    counts.module !== 1 ||
    counts.lesson !== 4 ||
    counts.assessment !== 5 ||
    counts.question !== 44
  )
    throw new Error("PUBLICATION_N02_INCOMPLETE_DELTA");
  return plan;
}

export function verifyManagedN02DryRun(
  dryRun: unknown,
  plan: ReturnType<typeof managedN02Publication>,
  reviewedFingerprint: string,
) {
  if (
    plan.review.kind !== "COORDINATED" ||
    reviewedFingerprint !== fingerprint(plan.review)
  )
    throw new Error("PUBLICATION_REVIEW_FINGERPRINT_MISMATCH");

  const { reviewFingerprint, validation } = (dryRun ?? {}) as {
    reviewFingerprint?: unknown;
    validation?: Record<string, unknown>;
  };
  const positiveBytes = (value: unknown) =>
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 1024 &&
    value <= 2_097_152;
  if (
    reviewFingerprint !== reviewedFingerprint ||
    !validation ||
    validation.checkedQuestions !== plan.effective.questions.length ||
    validation.publishedLessons !==
      plan.effective.manifest.lessons.filter(
        ({ status }) => status === "published",
      ).length ||
    validation.publishedModules !==
      plan.effective.manifest.modules.filter(
        ({ status }) => status === "published",
      ).length ||
    !positiveBytes(validation.maxLessonBytes) ||
    !positiveBytes(validation.maxModuleBytes)
  )
    throw new Error("PUBLICATION_DRY_RUN_MISMATCH");
}

const emptyCoverage = {
  checkedQuestions: 0,
  publishedLessons: 0,
  publishedModules: 0,
  maxLessonBytes: 1024,
  maxModuleBytes: 1024,
};
type Initialization = ReturnType<typeof managedInitialization>;

export function verifyManagedDryRun(
  dryRun: unknown,
  initialization: Initialization,
  reviewedFingerprint: string,
) {
  if (reviewedFingerprint !== fingerprint(initialization.review))
    throw new Error("PUBLICATION_REVIEW_FINGERPRINT_MISMATCH");
  if (
    fingerprint(dryRun) !==
    fingerprint({
      reviewFingerprint: reviewedFingerprint,
      validation: emptyCoverage,
    })
  )
    throw new Error("PUBLICATION_DRY_RUN_MISMATCH");
}

function typedSqlArg(value: unknown, kind: "text" | "jsonb") {
  const data = kind === "text" ? String(value) : JSON.stringify(value);
  return `pg_catalog.convert_from(pg_catalog.decode('${Buffer.from(data, "utf8").toString("hex")}','hex'),'UTF8')::${kind}`;
}

function restrictedTransaction(
  target: string,
  readOnly: boolean,
  query: string,
) {
  const { host, port, tls } = managedPublicationConnection(target);
  return `\\set ON_ERROR_STOP on
\\set QUIET on
begin isolation level read committed ${readOnly ? "read only" : "read write"};
set local statement_timeout = '20s';
set local lock_timeout = '3s';
select
  :'HOST' = '${host}' and :'PORT' = '${port}'
  and pg_catalog.current_database() = 'postgres'
  and session_user = 'postgres' and current_user = 'postgres'
  and exists (select 1 from pg_catalog.pg_roles where rolname = current_user
    and not rolsuper and rolcreaterole and rolbypassrls)
  and pg_catalog.inet_server_addr() is not null
  and pg_catalog.inet_server_port() = ${port}
  and ${tls ? "coalesce((select ssl from pg_catalog.pg_stat_ssl where pid = pg_catalog.pg_backend_pid()), false)" : "pg_catalog.inet_server_addr() = '127.0.0.1'::inet"}
as publication_connection_ok \\gset
\\if :publication_connection_ok
${query}
\\else
do $target$ begin raise exception 'PUBLICATION_TARGET_MISMATCH'; end $target$;
\\endif
commit;
`;
}

export function managedSnapshotSql(target: string) {
  return restrictedTransaction(
    target,
    true,
    "select private.publication_snapshot_v2();",
  );
}

export function managedPublicationSql(
  operation: "dry-run" | "apply",
  initialization: ReturnType<typeof createPublicationPlan>,
) {
  const { review, effective, changeSet } = initialization;
  const args = [
    typedSqlArg(review.beforeFingerprint, "text"),
    ...[review.expected, review.after, effective, changeSet].map((arg) =>
      typedSqlArg(arg, "jsonb"),
    ),
  ].join(", ");
  const dryRun = operation === "dry-run";
  const functionName = dryRun
    ? "publication_dry_run_v2"
    : "publication_apply_v2";
  const invocation = `private.${functionName}(${args})`;
  const reviewed = typedSqlArg(fingerprint(review), "text");
  const fields = dryRun
    ? `'reviewFingerprint', ${reviewed}, 'validation', ${invocation}`
    : `'reviewFingerprint', ${reviewed}, 'result', ${invocation}`;
  return restrictedTransaction(
    review.target,
    dryRun,
    `select pg_catalog.jsonb_build_object(${fields});`,
  );
}

// Preserve the original empty-initialization API and its callers.
export const managedInitializationSql = managedPublicationSql;
