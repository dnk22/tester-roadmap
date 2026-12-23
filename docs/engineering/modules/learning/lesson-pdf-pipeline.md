# Lesson PDF pipeline

<!-- docs-graph -->
```json
{
  "id": "LESSON-PDF-PIPELINE",
  "kind": "standard"
}
```
<!-- /docs-graph -->

## PDF-02 — Markdown standard and identity
Single source: `website/src/content/summaries/<domain>/<module>/<slug>.<locale>.md`.
Example: `website/src/content/summaries/newbie/n01/cpu-ram-storage.vi.md`.
Keep internal specs in root docs/ and each Summary only in the canonical path above, outside website/src/content/docs/ and public/ to avoid extra pages/sidebar/search results or duplicate sources. Canonical domain/module/lesson IDs and shared slugs; newbie-n01 maps to newbie/n01. VI canonical, optional EN at approved matching version.
Required YAML frontmatter example (illustrative, not approved N01 knowledge):

~~~yaml
---
lessonId: newbie-n01-cpu-ram-storage
domainId: newbie
moduleId: newbie-n01
slug: cpu-ram-storage
title: CPU, RAM và bộ nhớ lưu trữ
locale: vi
version: 1
---
~~~

Use CA-06 integer semantic version, stable lessonId and consistent locale. Validate uniqueness and canonical metadata when the corresponding MDX exists; allow approved source before MDX exists without requiring PDF output. No second PDF business ID/version or database change.

Recommended flexible body: Overview; Objectives; Core knowledge (definitions, explanations and relationships); Examples/tables/diagrams as relevant; Limitations/common misconceptions; Key takeaways; Verified references. No fixed page count, no forced uniform sections, no quiz answers, practice solutions, implementation instructions or runtime interactive components. Explain English technical terms in Vietnamese where appropriate. Use safe standalone Markdown, local approved assets and references; no network fetch during generation, executable content or unreviewed proprietary material.

## PDF-03 — Shared print template
A4 portrait, white, 18 mm margins, no separate cover. TesterLab branding: primary #9B2F00, text #111827, secondary #4B5563, border #E5E7EB. Be Vietnam Pro body and JetBrains Mono code, embedded with Vietnamese glyph coverage; use pinned redistributable font resources and document setup. Title 24pt/700, H2 16pt/700, H3 13pt/600, body 11pt with 1.5 line height, table 10pt, footer 8pt. Header/metadata include lesson title, hierarchy, locale and semantic version; footer current/total page count. Support headings H1–H6, text emphasis, nested ordered/unordered lists, tables, images/SVG, code, blockquotes and clickable links. Preserve selectable/searchable text and offline readability. Keep headings with following content, repeat table headers when spanning pages where feasible, wrap long URLs/code safely, size images inside page and avoid clipped text/rows. Readable in grayscale. Final visual acceptance by PO on sample PDFs before N01 backfill.
Shared typed document model/template, not screenshots or separate Node/browser templates. Exact implementation follows PoC.

## PDF-04 — Shared TypeScript PDF generator
Target website/src/features/pdf/core/, templates/, adapters/node/, adapters/browser/. Shared Markdown parser/document model, renderer, template and fonts; environment-specific resource loading and output adapters only. Node CLI produces ignored local review output; browser adapter produces Blob/download on demand, lazy loaded. No Node-only APIs in browser graph. No Python/Pandoc/WeasyPrint, server runtime, backend, storage service or CI/build-time production PDF generation. Safe Markdown and approved local assets only, no executable/raw HTML or arbitrary remote fetching. No Git writes.
Retain package command families pnpm pdf:generate (lesson/module/all explicit local review) and pnpm pdf:validate (Summary metadata/path/identity/locale/version and safe source checks) when implemented. Do not output to public. No staged/public PDF, per-PDF manifest/hash lifecycle. No byte-identical promise across platforms.

## PDF-05 — Static inputs, lazy loading and CI
Astro builds static Summary inputs/resources from website/src/content/summaries/, no copied source in public/, no PDF in Git or dist. Build-derived resource lookup if required; exact method verified in PoC. Load only selected lesson Summary, required font/assets and generator when user requests download (PDF-06); avoid initial bundle cost or loading every Summary. Existing static Vercel build; no API/DB/auth or hosted config changes. Summary is not confidential: no dedicated PDF draft/public lifecycle. Preserve existing web route visibility and exclude internal specs, fixtures, question-bank internals and secrets from deployed artifacts.
Use current lesson ID/actual content locale, CA-06 semantic integer version, explicitly labeled VI fallback if EN absent/stale; no stale download. Coordinate semantic changes in Summary and MDX; no separate PDF version or UI/template/typo/equivalent translation version bump.
CI validates source and tests shared generator, resource mapping, route/search exclusion, lazy chunk isolation, no committed/deployed PDFs. Isolated synthetic PDF tests may produce temporary output, never tracked/public output. No CI export, automatic commits or pushes. Apply Summary completeness and actual PDF evidence to the approved affected scope under the [CP gates](../../../content-production/lesson/workflow.md#binding-gates-cp-qg0110); do not reopen unchanged historical lessons.

## Renderer and learner download
Use installed pdfmake and existing shared TypeScript pipeline, local CLI review and lazy browser download; no generated PDF committed/deployed. Summary source is canonical and standalone, follow CP for approved knowledge. Preserve needed examples, relationships and references; avoid sparse tails where possible. Inspect every affected PDF page for clipping, readability and standalone comprehension. Existing PDF validation/build/download tests apply.
