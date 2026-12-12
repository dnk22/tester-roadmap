# WEB-04.4 — Quiz Workspace

Implements the [bounded v1.2 checkpoint](https://github.com/dnk22/tester-roadmap/blob/7e90cc6a86b5985056062d237a05d6e828508641/sources/specifications/web-04-quiz-engine.md#web-044--quiz-workspace-bounded-implementation-approved) (approved blob `5fc2998b3aef21ee5473c30fa96f6287d21fb121`). No public route or real consumer is connected in this checkpoint.

## Reusable interface

- One React workspace uses the pinned WEB-04.1 assignment, stable question/option IDs and a caller-owned draft. Invalid or foreign restored IDs are ignored. Workspace-only submit/retry/result state is keyed by the attempt ID. Knowledge Check is compact; Chapter Quiz and Quizzes use the same controls. The full grid is on the left when there is room, and a native disclosure replaces it on narrower containers. The carousel shows all positions for 1–10 questions and just previous/next above ten; the full navigator still reaches all 200.
- The caller supplies revision-tagged VI/EN presentations; incomplete or mismatching translations show the entire question in Vietnamese and an explicit notice. The existing Astro Markdown processor projects bounded elements and explicit attributes with raw HTML disabled. The island renders React elements and plain text, never unchecked HTML or executable MDX. Links accept local routes, simple fragments or credential-free HTTP(S); images are root-relative only. The fixture parser runs at build time, not in the client. No package or lockfile change.
- The injected submit callback is called once per in-flight request, and only for a full set of answers. Failure retains answers and permits resubmission of the same assignment. The workspace only displays results supplied by the callback, never grades itself. A separate optional retry callback asks the caller for a new assignment ID. Bookmark UI is controlled and optional. Internal result references require the caller's resolver. No invented persistence, Custom per-question locking or completion effects.
- The fixture harness restores a pre-seeded draft or remounts from a controlled in-memory draft. It uses Quiz Core for synthetic feedback and intentionally simulated errors; there is no reload persistence or equivalent real account test. Fixture assignments and keys sit only in the explicit fixture build. No indexed pages, deployment fixtures, schema, SQL, API, Content Provider, database or hosted data changes.

## Reproduce

From `website/`, use the pinned Node/pnpm versions and run `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm format:check`, `pnpm validate:content`, `pnpm test` and `pnpm build`. Use the normal production preview with `pnpm smoke` first; stop it before starting the isolated preview. Confirm that `dist/__fixtures/quiz/` is absent.

```sh
pnpm exec astro build --config tests/fixtures/quiz/astro.config.mjs
pnpm exec astro preview --config tests/fixtures/quiz/astro.config.mjs --host 127.0.0.1 --port 4385
# In a separate shell (Playwright Chromium installed, or set SMOKE_CHROMIUM):
QUIZ_SMOKE_URL=http://127.0.0.1:4385 node tests/fixtures/quiz/smoke.mjs
```

The isolated scenarios cover 1, 10, 11 and 200 questions, 1440/768/320px, light/dark, left/disclosure navigation, keyboard and focus, single/multiple answers, controlled restore, VI/EN fallback, Markdown/table/code/image/reference output, bookmark callbacks, complete-only submission, single in-flight, error/retry and result review. No Safari/physical-device result is claimed.
