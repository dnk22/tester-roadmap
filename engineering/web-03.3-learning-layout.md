# WEB-03.3 — Learning Layout & Renderer

Scope: [Learning Engine v1.1](../sources/specifications/web-03-learning-engine.md#web-033-bounded-implementation-approved-in-v11), approved blob `f7f147d4f26a7c7223d4e7b589569afc4378e1aa`. WEB-03.1 is already integrated. This checkpoint adds reusable components, not a public route or taxonomy change.

## Composition

- `getLearningPage(registry, kind, id, locale, resolveHref)` selects a published view from the WEB-03.1 registry. Topic/chapter lists use the registry's order. Non-published or unknown items never become pages.
- The route assembly supplies `resolveHref` as the mapping from canonical routes to routes actually served. Unmounted items remain readable without a link. Lesson navigation does not skip ahead, generate a fake link, or imply a chapter quiz exists merely because the registry can derive its canonical URL.
- Reuse the Starlight shell for the page title, layout and theme. `LearningOverview.astro` renders breadcrumb, metadata and children or an empty state; its default slot accepts optional overview prose. `LessonLayout.astro` renders the selected summary, available metadata and optional navigation. Pass the native Astro-rendered Markdown/MDX component into the body slot, with its headings to the Starlight shell. No custom renderer or hydration of the article.
- Optional named lesson slots: `bookmark`, `progress`, `references`, `related-practice`, `knowledge-check`, and `navigation` (overrides default registry navigation). Supply only supported controls and results. References remain structured metadata until a consumer renders them; no persistence, attempt submission or demo actions are invented.
- UI labels follow the requested locale; localized entries, links and body carry their effective content language and missing/stale English gets a clear notice. A future Starlight locale integration owns document language, title, canonical/SEO, sidebar and Pagefind. The test harness intentionally reuses the existing Vietnamese shell; it tests the content region, not English route registration.

## Validation and isolation

Run website gates from `website/`: `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm format:check`, `pnpm validate:content`, `pnpm test`, `pnpm build`. Run existing `pnpm smoke` against `pnpm preview` with Chromium available. The regular build must not contain `dist/__fixtures/`.

To exercise the new components without shipping a public fixture:

```sh
pnpm exec astro build --config tests/fixtures/learning/astro.config.mjs
pnpm exec astro preview --config tests/fixtures/learning/astro.config.mjs --host 127.0.0.1 --port 4384
# In another shell, with Playwright Chromium installed or SMOKE_CHROMIUM set:
node tests/fixtures/learning/smoke.mjs
```

Only the explicit fixture config injects the routes, written to ignored `test-results/learning-dist/`. Fixture pages are noindex and excluded from Pagefind as additional safeguards, not as the isolation mechanism. The browser suite checks layout at 1440, 390 and 320px, two themes, optional content/empty states, hidden draft/archive, link and keyboard behavior, Markdown/MDX, locale fallback and no-JS reading.

## Later checkpoints and dependencies

- WEB-03.2 will replace actual route consumers in coordination with ENG-04. At that point the shell should emit one title and one visual summary (existing Learn shell already renders the frontmatter description); the registry remains the only taxonomy.
- WEB-03.4 can compose references and related-practice presentation into existing slots. WEB-03.5 can use the unchanged native body slot for validated MDX islands. Neither starts before its independently integrated prerequisite.
- WEB-03.6 owns Starlight locale discovery and actual localized URLs/search; WEB-04/05 and ENG-04 own actual quiz/practice relationships and user-data wiring. No legacy Demo changes, official content, hosted settings, migrations or release.
