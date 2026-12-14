# Lesson PDF Pipeline v2.0 — approved architecture

PO decision: 2026-12-14 ICT. Supersedes v1.0 Python generator, staged/public PDF storage, binary manifest and PDF-file CI validation. Work on chore/lesson-pdf-only / PR #31. PDF-01–05 revised design approved, renderer PoC and implementation/acceptance pending. PDF-06 and PDF-07 deferred to the later refactor phase. No new scheduler, task claim, merge or release authority.

## PDF-01 — Content workflow
- PO and architect (ChatGPT) approve lesson knowledge, objectives and examples. Architect creates exactly one Markdown Summary under website/src/content/summaries/ and separate implementation specs under sources/specifications/, commits both to dev, then hands off explicitly approved work.
- Mít/developer branches from approved dev, reads both inputs, implements detailed MDX under website/src/content/docs/learn/, validates source and submits Lesson PR for PO review. Summary is approved canonical knowledge; web MDX may elaborate within scope but not independently change approved knowledge.
- No mandatory PDF generation/commit by Mít. Optional local CLI output for review; actual download is generated on demand on user device. No tracked or deployed PDF files. Keep existing separate Lesson, Quiz, Practice PRs, non-blocking dependency-driven execution and publication/merge rules.
- Only lesson knowledge summaries, no internal specifications, aggregates, quiz answers or practice solutions. Preserve internal Markdown and history. Existing N01 exempt from mandatory Summary completeness until PDF-07 and acceptance. Summary-only approval before MDX is valid.

## PDF-02 — Markdown standard and identity
Single source: `website/src/content/summaries/<domain>/<module>/<slug>.<locale>.md`.
Example: `website/src/content/summaries/newbie/n01/cpu-ram-storage.vi.md`.
Keep specs in sources/specifications/ and engineering/. No duplicate Summary in sources/learning/ or public/. Outside Starlight docs/ to avoid extra pages/sidebar/search results. Canonical domain/module/lesson IDs and shared slugs; newbie-n01 maps to newbie/n01. VI canonical, optional EN at approved matching version.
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

## PDF-POC-01 — JavaScript renderer evaluation
Evaluate pdfmake as initial candidate (not a final dependency selection) and safe Markdown parser mapping to typed document model. Verify actual compatibility with pinned Node/pnpm/Astro, licensing, Vietnamese font embedding, browser lazy loading, headings, lists, multi-page tables, images/SVG, code wrapping, links, pagination, selectable/extractable text and equivalent Node/browser content/layout. Synthetic fixture at website/tests/fixtures/lesson-pdf/, no official N01. Check Linux/macOS CLI and desktop browsers, Safari iOS, Chrome Android download behavior, performance/memory and initial bundle impact. Record actual evidence and blockers; PO reviews representative PDF. If required capabilities fail, seek PO decision, not automatic Python/server fallback. No renderer or dependency approved by mere architecture decision.

## PDF-04 — Shared TypeScript PDF generator
Target website/src/features/pdf/core/, templates/, adapters/node/, adapters/browser/. Shared Markdown parser/document model, renderer, template and fonts; environment-specific resource loading and output adapters only. Node CLI produces ignored local review output; browser adapter produces Blob/download on demand, lazy loaded. No Node-only APIs in browser graph. No Python/Pandoc/WeasyPrint, server runtime, backend, storage service or CI/build-time production PDF generation. Safe Markdown and approved local assets only, no executable/raw HTML or arbitrary remote fetching. No Git writes.
Retain package command families pnpm pdf:generate (lesson/module/all explicit local review) and pnpm pdf:validate (Summary metadata/path/identity/locale/version and safe source checks) when implemented. Do not output to public. No staged/public PDF, per-PDF manifest/hash lifecycle. No byte-identical promise across platforms.

## PDF-05 — Static inputs, lazy loading and CI
Astro builds static Summary inputs/resources from website/src/content/summaries/, no copied source in public/, no PDF in Git or dist. Build-derived resource lookup if required; exact method verified in PoC. Load only selected lesson Summary, required font/assets and generator when user requests download (PDF-06); avoid initial bundle cost or loading every Summary. Existing static Vercel build; no API/DB/auth or hosted config changes. Summary is not confidential: no dedicated PDF draft/public lifecycle. Preserve existing web route visibility and exclude internal specs, fixtures, question-bank internals and secrets from deployed artifacts.
Use current lesson ID/actual content locale, CA-06 semantic integer version, explicitly labeled VI fallback if EN absent/stale; no stale download. Coordinate semantic changes in Summary and MDX; no separate PDF version or UI/template/typo/equivalent translation version bump.
CI validates source and tests shared generator, resource mapping, route/search exclusion, lazy chunk isolation, no committed/deployed PDFs. Isolated synthetic PDF tests may produce temporary output, never tracked/public output. No CI export, automatic commits or pushes. Require Summary completeness only after explicit activation for new published lesson scope; no retroactive N01 block.

## Acceptance and rollout
| ID | Scope | Status |
| --- | --- | --- |
| PDF-01 | Approved Summary and specs on dev; Mít implements MDX | Revised design approved |
| PDF-02 | Summary in website/src/content/summaries/ | Revised design approved |
| PDF-POC-01 | Node/browser renderer and Markdown parser evaluation | Pending |
| PDF-03 | Shared print template | Revised design approved; implementation pending PoC |
| PDF-04 | TypeScript shared generator + local CLI/browser adapters | Revised design approved; implementation pending PoC |
| PDF-05 | Summary validation, static inputs and lazy loading | Revised design approved; implementation pending PoC |
| PDF-06 | LL-09 UI after fix-UI-Component refactor and accepted pipeline | Deferred |
| PDF-07 | Six N01 approved Summaries after content review/acceptance | Deferred |

Previous Python implementation at 77af4b0f4556e0d76d95ab2305a1aa6c04df2ba9 is superseded and removed from active PR (Git history retained). Preserve synthetic fixtures only. No official Summary/PDF exists to migrate at this revision. No implementation or test success claimed for the new renderer. Keep PR open; no UI, N01, Quiz/Practice, DB or hosting changes.
