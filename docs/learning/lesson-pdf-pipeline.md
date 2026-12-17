# Lesson PDF Pipeline v2.1 — approved architecture and implementation scope

<!-- docs-graph -->
```json
{
  "id": "LESSON-PDF-PIPELINE",
  "kind": "standard"
}
```
<!-- /docs-graph -->

PO decision: 2026-12-14 ICT. Supersedes v1.0 Python generator, staged/public PDF storage, binary manifest and PDF-file CI validation. Work on chore/lesson-pdf-only / PR #31. PDF-01–05 revised design approved, renderer PoC and implementation/acceptance pending. PDF-06 and PDF-07 deferred to the later refactor phase. No new scheduler, task claim, merge or release authority.

## PDF-01 — Content workflow
- PO and architect (ChatGPT) approve lesson knowledge, objectives and examples. Architect creates exactly one Markdown Summary under website/src/content/summaries/ and separate implementation specs under docs/, commits both to dev, then hands off explicitly approved work.
- Mít/developer branches from approved dev, reads both inputs, implements detailed MDX under website/src/content/docs/learn/, validates source and submits Lesson PR for PO review. Summary is approved canonical knowledge; web MDX may elaborate within scope but not independently change approved knowledge.
- No mandatory PDF generation/commit by Mít. Optional local CLI output for review; actual download is generated on demand on user device. No tracked or deployed PDF files. Keep existing separate Lesson, Quiz, Practice PRs, non-blocking dependency-driven execution and publication/merge rules.
- Only lesson knowledge summaries, no internal specifications, aggregates, quiz answers or practice solutions. Preserve internal Markdown and history. Existing N01 exempt from mandatory Summary completeness until PDF-07 and acceptance. Summary-only approval before MDX is valid.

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

## PO amendment — PDF-CORE-01 execution approval (2026-12-14 ICT)

This latest amendment supersedes conflicting PoC approval/deferred UI/mobile acceptance wording above. PO approves implementation of PDF-POC-01 through PDF-05 and the bounded interim LL-09 integration (PDF-06.1) as one task. Mít is the implementation owner; continue existing branch chore/lesson-pdf-only and PR #31 into dev. Do not create a replacement branch/PR or merge independently. Reconcile latest dev safely and retain other agents' work. No further routine checkpoint approval between successful PoC and PDF-03–05; record actual PoC evidence and continue. Material renderer incompatibility or architecture changes are blockers to escalate, not permission to switch to a server or Python implementation.

### Approved renderer and scope

- pdfmake 0.3.x, remark-parse + remark-gfm, functional-first TypeScript AST-to-document-definition mapping. Verify compatible exact versions from package registry, pin them and update pnpm lockfile; avoid unrelated dependency upgrades. Reuse existing frontmatter parser if suitable. No HTML-to-PDF intermediate, no raw HTML or MDX evaluation.
- One framework-independent core, one shared document model/template and local licensed fonts (Be Vietnam Pro, JetBrains Mono, test static TTF embedding and Vietnamese coverage). Node/browser adapters only differ in resource and output handling. Support headings, paragraphs, emphasis, nested lists, GFM tables, code, blockquote, links, PNG/JPEG/SVG; WebP conversion only if needed; Mermaid via approved SVG, no direct Mermaid/LaTeX. Validate local asset paths and safe links. Avoid silently dropping unsupported constructs; actionable validation errors. Record license and font versions.
- Source of truth: website/src/content/summaries/<domain>/<module>/<slug>.<locale>.md with metadata above. Build-derived per-lesson static resource (e.g. JSON), not tracked duplicate source. No generated PDFs on Git, public or dist, no API/DB/storage, no build-time or production CI export. Summary content is not confidential; maintain normal learning visibility and exclude internal specs/fixtures/private data. Validate existing Summary files and canonical metadata; source-only approvals before MDX are valid. Missing Summary is allowed for existing lessons, including N01; do not enable completeness gate in this task.
- Keep pnpm pdf:generate (selected lesson/module/all explicit local ignored output) and pnpm pdf:validate (read-only source validation). Use same renderer in Node and browser. Build normal static site, no renderer in initial lesson page dependency graph; do not fetch Summary or PDF fonts until download. Only fetch selected lesson/locale and required assets. Cache normal modules/assets via browser; release Blob URLs, guard concurrent clicks and repeated use. No Web Worker initially; add only if benchmark demonstrates material UI blocking, with evidence and bounded implementation. Warm 3–5 page document target below 2 seconds on documented reference device; measure cold/warm separately, treat as target not fabricated result.

### PDF-06.1 — bounded interim UI (approved now)

Add a small reusable download component next to metadata in existing website/src/features/learning/LessonLayout.astro (compose via CanonicalLearningPage.astro if appropriate). Preserve existing metadata, progress, bookmark, breadcrumb, navigation, responsive layout and normal lesson behavior; button must exist even when metadata or Summary is absent. Use existing shared Button/Icon/Toast primitives when present; no new UI framework or unrelated redesign. Labels VI Tải PDF / EN Download PDF, accessible explanation when unavailable. Prefer native disabled for missing or version-incompatible Summary; no fake URL, network or render on disabled state. For current Summary: enable; on click lazy load and generate; pending/loading prevents duplicate action, success initiates actual download, failure displays localized toast or existing accessible error feedback and permits retry. Use current lesson ID/version and actual content locale; explicit VI fallback label when EN unavailable/stale and current VI exists. No stale resource, no permanent hidden button. N01 buttons expected disabled until PDF-07. Test mobile layout/wrapping and keyboard/accessibility. All visible ordinary lesson routes only, no module/quiz/practice download control. Final UI design/placement (PDF-06.2) remains deferred to fix-UI-Component phase; do not edit PR #30 or merge it. Report any overlapping LessonLayout changes and ensure later UI refactor can reuse the download component.

### Validation and handoff

Use retained synthetic fixture, add coverage for required Markdown, long multi-page tables, local image/SVG, code wrapping, Vietnamese fonts/text extraction, page numbering, links and invalid inputs. Generate Node and browser fixture PDFs from shared model, compare content/layout and record file size, page count, timing, bundle/network evidence. Keep temporary outputs out of tracked/deployed assets; CI can run isolated synthetic tests only. Verify normal pnpm check, format:check, validate:content, test, build, verify:artifact and applicable smoke; add tests for source validation, absent Summary, wrong version/locale, fallback, disabled/loading/error behavior, no early PDF renderer/font/Summary requests, static resource resolution and no fixture routes/search leakage. Mít performs actual Linux/Node and available desktop/headless browser checks and responsive smoke; PO explicitly owns real-device Safari/iOS and Chrome/Android checks, so these and developer macOS checks may be recorded pending PO/device access and do not block PR handoff. Do not claim unrun platform tests PASS. If a real supported platform failure is known, record and fix/escalate rather than waive it. Hand off PR #31 IN_REVIEW with SHA, CI, fixture PDF access or reproducible commands and limitations; PO reviews sample and device evidence and controls merge. No N01 Summary backfill, final Stitch UI, changes to quiz/practice, Supabase, hosted settings, main/PROD, new scheduler or automatic merge.

Status: PDF-CORE-01 APPROVED (PDF-POC-01, PDF-03, PDF-04, PDF-05, PDF-06.1); PDF-06.2 and PDF-07 DEFERRED. PDF-01 and PDF-02 design unchanged. This amendment is approval, not evidence of implementation or completed testing.

## PO amendment — scoped Summary-first N01 batch (2026-12-16 ICT)

[Content Production Workflow v1.0](../curriculum/newbie/n01/n01-lesson-standardization.md) LS-03 expressly delegates candidate Summary authoring to Mít for N01 Lesson 02–06 only. Overrides PDF-01 sequencing for this task: no separate Architect commit on dev before MDX; Mít verifies each canonical Summary candidate then creates its detailed MDX on the same single feature PR; formal approval of both and all five lessons occurs together at PO/Architect review. Lesson 01 existing Summary v2 unchanged. Preserve PDF-02 metadata/path/current version, VI-first locale/fallback, PDF-CORE-01 generator/validation/lazy download, no binary export or additional renderer/06.2 work. This bounded backfill admits the five remaining N01 Summaries under PDF-07 intent, not unrelated implementation or global completeness enforcement. Report substantive knowledge/version/assessment or publication compatibility concerns; no hosted operations or automatic new authoring authorization.

## PO amendment — standalone Summary depth and flexible narrative (2026-12-16 ICT)

Follow [CP v2.0](../workflows/cp/legacy-entrypoint.md) CP-R01–12 and CP-04/08/09. PDF-02 recommended flexible body is coverage guidance, not fixed headings or page quota. Canonical Summary independently teaches core knowledge, mechanisms, relationships, context, examples and limitations where relevant; no arbitrary two-page target or padding to match L01. Preserve safe Markdown, metadata, locale/version, shared PDF template, generator/validation/download. N01 #42 candidate Summary exception continues under LS v1.1; all five refined together, actual PDF content and rendering review. No renderer modification, binary commit, automatic completeness admission or changed knowledge/version authority.

## PO amendment — concise recall Summary (2026-12-16 ICT)

CP v2.1 SUM-01 and REF-01–04 supersede prior learner-facing Summary depth wording. Canonical Summary is a compact memory aid distilled from verified research, independently intelligible for quick revision, not a second textbook. Keep essential concepts, relationships, conditions and representative examples; put extended teaching in detailed MDX. Prefer 2–3 end references, maximum 5 distinct URLs, language-matched credible overview sources; sparse optional inline links for difficult or non-obvious content. No fixed page count. Preserve canonical knowledge approval, safe Markdown, metadata, version/locale, renderer and download contract. N01 #42 LS v1.2 scoped candidate exception continues; accepted Lesson 01 untouched. Actual PDFs may be delivered to PO privately; no mandatory PR attachment or tracked binary.
