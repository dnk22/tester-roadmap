import assert from "node:assert/strict";
import { test } from "node:test";
import { guestCaptureV2Schema } from "../src/features/data-core/identity/guestImportV2.ts";
import {
  blankObservationReport,
  editObservationReport,
  formatObservationNote,
  observationDecimal,
  observationReportDraft,
  observationReportSubmission,
  validateObservationFields,
  type ObservationReportDraft,
} from "../src/features/practice/exercises/editors/system-observation/report.ts";
import { observationDraftV2 } from "../src/features/practice/core/practiceDraftModelV2.ts";
import {
  assessObservationV2,
  practiceResultSummarySchema,
} from "../src/features/practice/core/practiceAssessmentV2.ts";

const config = { topics: ["os", "cpu", "ram", "storage"], offerNotes: true };
function report(): ObservationReportDraft {
  return {
    ...blankObservationReport(),
    confirmed: true,
    report: {
      os: "  Windows 11\u2003",
      cpuPercent: "0",
      cpuContext: "Lúc mở tệp",
      ramUsed: "0",
      ramTotal: "8,25",
      ramUnit: "GB",
      storageFree: "0",
      storageUnit: "MB",
      action: "Mở tệp mẫu",
      expected: "Hiển thị ảnh",
      actual: "Ảnh xuất hiện sau ba giây",
      hypothesis: "Chưa đủ bằng chứng",
      evidenceNeeded: "Lặp lại với cùng tệp mẫu",
    },
  };
}

test("draft allows incomplete typing, but only complete explicit reports submit", () => {
  const blank = blankObservationReport();
  assert.equal(validateObservationFields(blank).complete, 0);
  assert.equal(observationDraftV2.submission(blank), undefined);
  const complete = report();
  assert.equal(validateObservationFields(complete).complete, 9);
  const editing = editObservationReport(complete, "ramTotal", "8,");
  assert.equal(editing.confirmed, false);
  assert.deepEqual(observationDraftV2.normalize(config, editing), editing);
  assert.equal(validateObservationFields(editing).complete, 8);
  assert.equal(observationDraftV2.submission(editing), undefined);
  assert.equal(blankObservationReport("device").source, "device");
});

test("parsing normalizes VI decimals and rejects exponents, overflow and room for unsafe content", () => {
  const { submission } = validateObservationFields(report());
  assert.ok(submission);
  assert.equal(submission.report.os, "Windows 11");
  assert.equal(submission.report.ramTotal, 8.25);
  assert.equal(submission.report.storageUnit, "MB");
  assert.equal(submission.report.storageFree, 0);
  assert.equal(observationDecimal("1e2"), undefined);
  assert.equal(observationDecimal("2,345"), undefined);
  assert.equal(observationDecimal("100,00"), 100);
  for (const change of [
    { cpuPercent: 101 },
    { cpuPercent: 0.001 },
    { cpuPercent: Infinity },
    { ramUsed: 9 },
    { ramTotal: 0 },
    { ramUnit: "TB" },
    { storageFree: 1_000_001 },
    { os: "😀".repeat(41) },
    { os: "  " },
    { action: "Authorization: Bearer Forbidden" },
    { actual: "data:image/png;base64,AAAA" },
    { evidenceNeeded: "x".repeat(241) },
    { actual: "a\u0000" },
    { unexpected: true },
  ]) {
    assert.equal(
      observationReportSubmission.safeParse({
        ...submission,
        report: { ...submission.report, ...change },
      }).success,
      false,
      JSON.stringify(change),
    );
  }
});

test("confirmed assessment returns only compact evidence, preserving v1 history schema", () => {
  const submission = validateObservationFields(report()).submission;
  assert.ok(submission);
  const result = assessObservationV2(config, submission);
  assert.deepEqual(result?.resultSummary, {
    componentKey: "system-observation",
    engineVersion: 2,
    source: "sample",
    completedFields: 9,
  });
  assert.deepEqual(result?.outcome, {
    assessmentMethod: "UNASSESSED",
    assessmentResult: "NOT_ASSESSED",
    completed: true,
  });
  assert.equal(
    assessObservationV2(config, { ...submission, confirmed: false }),
    undefined,
  );
  assert.equal(
    practiceResultSummarySchema.safeParse({
      componentKey: "system-observation",
      engineVersion: 1,
      observed: ["os"],
    }).success,
    true,
  );
  assert.equal(
    practiceResultSummarySchema.safeParse({
      ...result?.resultSummary,
      report: submission.report,
    }).success,
    false,
  );
  const note = formatObservationNote(submission, "vi");
  assert.equal(note?.artifactType, "NOTE");
  assert.match(String(note?.content.text), /dữ liệu giả định/);
  assert.match(String(note?.content.text), /RAM: 0\/8.25 GB/);
  assert.match(String(note?.content.text), /Chưa đủ bằng chứng/);
});

test("Guest import permits v2 compact evidence and denies mixed version or report text", () => {
  const attempt = {
    id: "00000000-0000-4000-8000-000000000014",
    practiceId: "n01-system-observation",
    practiceVersion: 2,
    engineVersion: 2,
    completionStatus: "COMPLETED",
    assessmentResult: "NOT_ASSESSED",
    score: null,
    startedAt: 1,
    submittedAt: 2,
    resultSummary: {
      componentKey: "system-observation",
      engineVersion: 2,
      source: "device",
      completedFields: 9,
    },
  };
  const check = (row: unknown) =>
    guestCaptureV2Schema.shape.practiceAttempts.safeParse([row]).success;
  assert.equal(check(attempt), true);
  assert.equal(check({ ...attempt, practiceVersion: 1 }), false);
  assert.equal(
    check({
      ...attempt,
      resultSummary: { ...attempt.resultSummary, report: { os: "private" } },
    }),
    false,
  );
  assert.equal(
    check({
      ...attempt,
      engineVersion: 1,
      practiceVersion: 1,
      resultSummary: {
        componentKey: "system-observation",
        engineVersion: 1,
        observed: ["cpu"],
      },
    }),
    true,
  );
});

test("pending note plan blocks submit and only reproduces the exact saved report", () => {
  const draft = report(),
    submission = validateObservationFields(draft).submission;
  assert.ok(submission);
  const note = formatObservationNote(submission, "vi");
  assert.ok(note);
  const request = {
    ...note,
    practiceId: "n01-system-observation",
    schemaVersion: 1,
    artifactId: "00000000-0000-4000-8000-000000000025",
    operationId: "00000000-0000-4000-8000-000000000026",
  };
  const pending = { ...draft, note: { state: "pending", request } };
  assert.deepEqual(observationDraftV2.normalize(config, pending), pending);
  assert.equal(observationDraftV2.submission(pending), undefined);
  const saved = { ...pending, note: { ...pending.note, state: "saved" } };
  assert.ok(observationDraftV2.submission(saved));
  assert.equal(
    observationDraftV2.normalize(config, {
      ...pending,
      report: { ...draft.report, actual: "different observation" },
    }),
    undefined,
  );
  const parsed = observationReportDraft.parse(saved);
  assert.equal(
    editObservationReport(parsed, "actual", "different observation").note,
    undefined,
  );
});
