import { areaPath } from "../features/content/contentRoutes.ts";
import type { MessageKey } from "../i18n/messages.ts";

export const canonicalSections = {
  learn: { href: areaPath("learn"), label: "learningArea" },
  quizzes: { href: areaPath("quizzes"), label: "canonicalQuizzes" },
  practice: { href: areaPath("practice"), label: "canonicalPractice" },
} satisfies Record<string, { href: string; label: MessageKey }>;
