import { loadReturnRoutes } from "../features/auth/loadReturnRoutes.ts";
import type { Locale } from "./locales.ts";
import { pathForLocale, withoutLocale } from "./routing.ts";
import type { LocaleSwitchContext } from "./localeSwitch.ts";

export async function loadLocaleSwitch(
  currentPath: string,
  targetLocale: Locale,
) {
  const base = withoutLocale(currentPath);
  const path = pathForLocale(base, targetLocale);
  if (base === "/404.html" || base === "/404/")
    return {
      path: targetLocale === "en" ? "/en/404/" : "/404.html",
      context: { headings: ["_top"] },
    };
  const available = await loadReturnRoutes();
  const context: LocaleSwitchContext = {
    headings: available.headings[path] ?? ["_top"],
  };
  if (base === "/login/" || base === "/register/")
    return { path, context: { ...context, returns: available } };
  if (
    base === "/quizzes/workspace/" ||
    base === "/quizzes/" ||
    base === "/practice/"
  )
    context.taxonomy = available.taxonomy;
  if (!available.paths.includes(path))
    return {
      path: pathForLocale(
        base.startsWith("/learn/") ? "/learn/" : "/",
        targetLocale,
      ),
      context,
    };
  return { path, context };
}
