# Feature map

<!-- docs-graph -->
```json
{"id":"FEATURE-MAP","kind":"specification"}
```
<!-- /docs-graph -->

Optional navigation aid for implementation and troubleshooting, not another authority or acceptance checklist. Paths below are relative to `website/`; consult the [engineering index](README.md) for the actual contracts. Start from the relevant row rather than scanning the entire app.

| Surface | Source entry points | Existing checks | Watch for |
| --- | --- | --- | --- |
| Learn route / locale | `src/pages/learn/[...canonical].astro`, `src/pages/en/[...path].astro`, `src/features/learning/CanonicalLearningPage.astro`, `src/features/learning/LessonLayout.astro` | `smoke:canonical`, `smoke:routed-locale`, `lesson:quality` | Draft/Published and locale fallback; reading without JS; visible heading, links and stable anchors. |
| Lesson interactions | `src/features/learning/interactive/interactiveRegistry.ts`, `src/features/learning/interactive/` | `lesson:quality`; scoped proof scripts in `scripts/content/lesson-quality/` | Correct/wrong/reset, independent instances, label wrapping, keyboard/focus, narrow view and static alternative. |
| Lesson assets, tables, print/PDF | `src/features/learning/LessonLayout.astro`, `src/features/pdf/DownloadLessonPdf.astro`, `scripts/pdf/cli.mjs` | `lesson:quality`, `pdf:validate` | Local table scroll rather than page overflow; print all relevant columns, no sticky chrome, readable light/dark/background-off paper. See [CD-0005 verified record](https://github.com/dnk22/tester-roadmap/blob/46623deb8ee5dafce48017d8167399d120db1787/execution/tasks/active/CD-0005.md). |
| Quiz catalog / workspace | `src/pages/quizzes.astro`, `src/pages/quizzes/workspace.astro`, `src/features/quiz/catalog/QuizCatalog.tsx`, `src/features/quiz/integration/QuizRoute.tsx` | `smoke:quiz-catalog`, `smoke:quiz-integration` | Correct assignment/locale, taking→result→review, option/feedback and bottom bar on narrow screens. |
| Practice catalog / workspace | `src/pages/practice/[...slug].astro`, `src/features/practice/catalog/PracticeCatalog.tsx`, `src/features/practice/integration/PracticeRoute.tsx` | `smoke:practice-catalog`, `smoke:practice-integration` | Reset, saved drafts, grading/feedback and narrow-screen action reachability. |
| Auth and storage | `src/pages/login.astro`, `src/features/auth/authRuntime.ts`, `src/features/data-core/` | `smoke:routed-auth`, storage/identity scripts in `scripts/` | Guest/account separation, locale return route, no cross-user state. |
| Registry / shared shell / UI | `src/features/content/contentRegistry.ts`, `src/features/content/contentRoutes.ts`, `src/components/layout/ShellFrame.astro`, `src/components/ui/` | `smoke:canonical`, `smoke:routed-locale`; affected feature smoke | Route visibility, theme/focus, shared button alignment; inspect impact across consumers. |

Commands are existing package scripts (run from `website/`); their individual prerequisites still apply. This map is neither a second registry nor proof that any check has passed. Update an entry only when the feature path, diagnostic entrypoint or significant confirmed gotcha changes.
