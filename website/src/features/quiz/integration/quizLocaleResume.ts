import { z } from "astro/zod";
import {
  operationIdSchema,
  quizPurposeSchema,
} from "../../data-core/review/quizContractsV2.ts";
import { quizModeSchema, quizScopeSchema } from "../core/quizSchemas.ts";

const key = "testerlab.quiz-locale-resume";
const maxAge = 5 * 60 * 1000;
const schema = z.strictObject({
  target: z.string().max(1000),
  generation: operationIdSchema,
  attemptId: operationIdSchema,
  identity: z.strictObject({
    purpose: quizPurposeSchema,
    scope: quizScopeSchema,
    mode: quizModeSchema,
  }),
  expires: z.number().int().positive(),
});
type Viewer = Omit<z.infer<typeof schema>, "expires" | "target">;

/** A navigation hint, not a saved answer, data owner or permission. */
export function stageQuizLocaleResume(target: URL, viewer: Viewer) {
  const value = schema.safeParse({
    ...viewer,
    target: target.pathname + target.search,
    expires: Date.now() + maxAge,
  });
  if (!value.success) return;
  try {
    sessionStorage.setItem(key, JSON.stringify(value.data));
  } catch {
    /* Saved drafts remain available through explicit Resume. */
  }
}

export function takeQuizLocaleResume(generation: string) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return undefined;
    sessionStorage.removeItem(key);
    const value = schema.safeParse(JSON.parse(raw));
    if (
      !value.success ||
      value.data.generation !== generation ||
      value.data.expires < Date.now() ||
      value.data.target !== location.pathname + location.search
    )
      return undefined;
    return value.data;
  } catch {
    return undefined;
  }
}
