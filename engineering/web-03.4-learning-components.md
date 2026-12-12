# WEB-03.4 — Shared learning components

Scope: [Learning Engine v1.1](../sources/specifications/web-03-learning-engine.md#web-034-bounded-implementation-approved-in-v11), approved blob `f7f147d4f26a7c7223d4e7b589569afc4378e1aa`. WEB-03.3 is integrated via PR #10. No change to the public route set, taxonomy, Demo, database, or progress.

## Shared Astro components

- Use `LessonList.astro` for objectives or key takeaways when a reusable, localized list is useful. It renders a heading and native list only when there are nonblank entries. Ordinary Markdown headings and lists remain appropriate.
- Use `Term.astro` for an English technical term in Vietnamese prose when a Vietnamese explanation is useful. The visible parenthetical explanation is real text with `lang="vi"`, at 0.875em and the surrounding text color. English prose shows the term without the gloss. Pass the effective language of the authored body, not the requested language of a fallback page.
- Compose `LessonReferences.astro` and `RelatedPractice.astro` into WEB-03.3's corresponding optional slots. The reference section consumes the selected lesson's existing reference records and reuses the existing reference list. Related practice takes already-related entries from the caller, not new practice IDs in MDX or a new relation catalog. Empty or entirely unavailable lists have no heading or link.
- Both sections accept the published route resolver. Internal links require a root-relative path and a valid root-relative resolver result. External links allow explicit HTTP(S) without embedded credentials. The reference schema is unchanged, and this check does not request or certify third-party URL availability. External practice is labeled and has no completion, persistence or quiz behavior.
- Keep the WEB-03.3 lesson header, breadcrumb and previous/next navigation. No duplicate components, quiz slots/IDs or new runtime. Actual practice relations and the public renderer cutover remain downstream.

## Verification

Use the [WEB-03.3 validation and isolation instructions](web-03.3-learning-layout.md#validation-and-isolation). The existing seven-route harness now exercises objective/takeaway sections, native Markdown and MDX, text gloss/font size/contrast in both themes, reference and related practice availability, English and fallback rendering, keyboard navigation, narrow viewports, and no-JavaScript output. Pure tests cover URL policy, schema reuse and filtering of unavailable and trailing blank entries. The normal build must continue to omit all fixture pages.
