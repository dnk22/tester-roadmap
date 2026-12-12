# WEB-03.1 — Content Foundation checkpoint

Approved scope: [ENG-01 / WEB-03.1 v1.0](../sources/specifications/web-03-learning-engine.md), source blob 99de8ee8782b75c806e2f6cf672b26aaf460917a. This checkpoint is independently mergeable as a pure foundation, not a taxonomy cutover.

## Included

- The pure API is createContentRegistry(sources) in website/src/features/content/contentRegistry.ts. A source is a file identifier and unknown metadata selected by the caller. The registry never reads the filesystem, loads Astro collections, or imports a Data Core, quiz or practice feature.
- Domain, module and lesson frontmatter uses a discriminated schema. Vietnamese is canonical. English variants share stable identity, parent, slug, order, status and semantic fields; only presentation differs. For English lessons version is the shared current semantic version, while translatedFromVersion marks what the translation covers. Missing or stale English resolves to a whole Vietnamese source and reports the requested/effective locale and fallback. The English URL still uses the shared slugs. Domain/module overviews do not acquire business versions.
- Groups use the CA-01 categories as stable kebab-case values: foundational-knowledge, core-testing-skills, technical-testing, specialist-testing and professional-testing. They are metadata, not learner-facing labels.
- Fatal validation errors identify file, content ID and field. Validation checks duplicate IDs per kind/locale, sibling order/slugs, reserved lesson path quiz, missing/invalid parents, publication ancestry, locale drift, and missing/cyclic prerequisite IDs. Prerequisites are advisory; they are not access gates. The existing reference schema is reused unchanged. No new external link requests, arbitrary code execution, or audit of external URL availability.
- Registry lookups and sorted children are published-only. Pure views produce VI/EN area and content paths, previous/next within the chapter, the final lesson's chapter quiz path, and relationship-checked /quizzes/ and /practice/ filters. A generated chapter quiz path does not assert that a published quiz exists. Practice accepts topic/chapter filters only. Query normalization and invalid-filter presentation in the existing UI are unchanged.

## Do not cut over in this checkpoint

- The production Starlight collections, siteContent loader, current Level/Phase runtime, routes, homepage and sidebar are unchanged. The only shared edit extracts the exact existing reference validator; it does not change legacy behavior. The foundations are used by tests only.
- WEB-03.2: coordinate replacement of siteContent, which currently loads question/practice fixtures with lesson data; progressCatalog consumes Level/Phase and Demo metadata. Do not treat the new registry as an additional runtime. Audit existing links, indexing, homepage/progress cards and route consumers before removing old paths.
- WEB-03.6: decide actual Starlight file/locale discovery, generic docs and fallback HTML/search metadata. The new metadata schema is not wired into collection definitions here.
- WEB-04/05/06: actual quiz availability/Question Bank coverage, practice and user-data integration, database contracts, content publication and production acceptance are not part of this checkpoint. No official N01 content, DB/hosted changes or releases.

## Validation

Run from website/: pnpm install --frozen-lockfile, pnpm check, pnpm format:check, pnpm validate:content, pnpm test and pnpm build. Browser regression uses the existing Playwright production-preview smoke; the new test fixtures are in tests/content-foundation.test.ts and are not published. Record actual results on the scoped PR.
