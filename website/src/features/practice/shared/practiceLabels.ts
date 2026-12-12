import type { Locale } from "../../../i18n/locales.ts";

const vi = {
  objectives: "Mục tiêu",
  tasks: "Nhiệm vụ",
  hint: "Gợi ý",
  workspace: "Khu vực thao tác",
  unavailable: "Hoạt động chưa sẵn sàng.",
  fallback: "Nội dung bài thực hành hiện có bằng tiếng Việt.",
  submit: "Nộp bài",
  pending: "Đang xử lý…",
  error: "Chưa xử lý được lượt này. Thử lại nhé.",
  result: "Kết quả thực hành",
  completed: "Đã hoàn thành lượt này.",
  incomplete: "Chưa hoàn thành lượt này.",
  PASSED: "Đạt yêu cầu",
  FAILED: "Chưa đạt yêu cầu",
  SELF_ASSESSED: "Đã tự đánh giá",
  NOT_ASSESSED: "Không chấm điểm",
};

const en: Record<keyof typeof vi, string> = {
  objectives: "Objectives",
  tasks: "Tasks",
  hint: "Hint",
  workspace: "Activity",
  unavailable: "This activity is unavailable.",
  fallback: "This practice is currently available in Vietnamese.",
  submit: "Submit practice",
  pending: "Working…",
  error: "This attempt could not be processed. Try again.",
  result: "Practice result",
  completed: "This attempt is complete.",
  incomplete: "This attempt is not complete.",
  PASSED: "Passed",
  FAILED: "Not passed",
  SELF_ASSESSED: "Self-assessed",
  NOT_ASSESSED: "Not assessed",
};

export const practiceLabels: Record<Locale, typeof vi> = { vi, en };
