# Lesson PDF Pipeline v1.0 — approved design

PO decision: 2026-12-14 ICT. PDF-01 through PDF-05 design APPROVED. Existing branch `chore/lesson-pdf-only`, PR #31 into dev. This document records the agreed design and implementation/acceptance contract, not executed tests or pipeline integration. PDF-06 and PDF-07 are deferred. No new execution-queue claim, self-merge delegation, hosted change or production release is authorized by this documentation update.

## PDF-01 — Content workflow

- PO and architect (ChatGPT) discuss and approve each lesson's knowledge, learning objectives and scope. Architect commits the approved learner-facing Markdown Summary and separate implementation specs to dev before handing off explicitly approved work.
- Mít/developer branches from the approved dev revision, reads both inputs, writes the detailed web MDX, runs the common PDF generator from the approved Markdown, validates, and commits the MDX/PDF and associated generated metadata in the same Lesson PR. The generator is safe to rerun and skips current outputs. Do not author a separate competing PDF narrative or silently modify approved knowledge. Material changes return to PO/architect for approval.
- Keep separate Lesson, Quiz and Practice work/PRs and existing non-blocking dependency-driven execution. PDF is part of Lesson work only. Existing exact-candidate CI, review, merge, content publication, DB and hosted rules remain intact. No new scheduler or change to quiz/practice/business logic.
- Developer-side generation only. GitHub Actions checks, never generates distributable PDFs, commits or pushes. No separate export workflow or bot token. Vercel builds existing static assets with its existing command/configuration.
- Approved Summary is the canonical knowledge input, not the implementation spec or a copy of the rendered lesson. The PDF is a standalone concise offline learning resource with sufficient explanation and core examples. Web MDX may elaborate examples and presentation within the approved scope.
- Only ordinary lessons have PDFs. Module/domain aggregates, quizzes/practice solutions, architecture and implementation PDFs are out of scope. Keep all internal Markdown and history.
- After pipeline acceptance, new approved lesson tasks require Summary and corresponding valid PDF by publication. Existing N01 is grandfathered until PDF-07 and the PO's acceptance/activation decision. A Summary-only spec commit or draft lesson is not a missing-PDF release failure. Guest/account use identical public files.

## PDF-02 — Markdown standard and identity

Source: `sources/learning/<domain>/<module>/<slug>.<locale>.md`.
Public output: `website/public/resources/pdf/learning/<domain>/<module>/<slug>.<locale>.pdf`.
Use stable canonical registry IDs and shared descriptive slugs. Folder mapping follows the approved domain/module convention (e.g. domain `newbie`, module `newbie-n01` -> `newbie/n01`); derive/validate it against the registry, not translated titles. Example `sources/learning/newbie/n01/cpu-ram-storage.vi.md`. No root docs/ duplicates. VI canonical, optional EN translation only after review at matching semantic version.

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

Use CA-06 integer semantic version, stable lessonId and consistent locale. Validate uniqueness and canonical metadata when the corresponding MDX exists; allow approved source before MDX exists without publishing its PDF. No second PDF business ID/version or database change.

Recommended flexible body: Overview; Objectives; Core knowledge (definitions, explanations and relationships); Examples/tables/diagrams as relevant; Limitations/common misconceptions; Key takeaways; Verified references. No fixed page count, no forced uniform sections, no quiz answers, practice solutions, implementation instructions or runtime interactive components. Explain English technical terms in Vietnamese where appropriate. Use safe standalone Markdown, local approved assets and references; no network fetch during generation, executable content or unreviewed proprietary material.

## PDF-03 — Shared print template

A4 portrait, white, 18 mm margins, no separate cover. TesterLab branding: primary #9B2F00, text #111827, secondary #4B5563, border #E5E7EB. Be Vietnam Pro body and JetBrains Mono code, embedded with Vietnamese glyph coverage; use pinned redistributable font resources and document setup. Title 24pt/700, H2 16pt/700, H3 13pt/600, body 11pt with 1.5 line height, table 10pt, footer 8pt. Header/metadata include lesson title, hierarchy, locale and semantic version; footer current/total page count. Support headings H1–H6, text emphasis, nested ordered/unordered lists, tables, images/SVG, code, blockquotes and clickable links. Preserve selectable/searchable text and offline readability. Keep headings with following content, repeat table headers when spanning pages where feasible, wrap long URLs/code safely, size images inside page and avoid clipped text/rows. Readable in grayscale. Final visual acceptance by PO on sample PDFs before N01 backfill.

## PDF-04 — Developer CLI

Use Pandoc (Markdown to HTML), WeasyPrint (HTML to PDF), shared HTML/CSS, Python orchestration. Pin/document renderer and font dependencies for Linux (Mít) and macOS; no runtime renderer or frontend service. Use `scripts/lesson-pdf/` with generator, validator, requirements, templates, docs and isolated test fixtures. Reuse existing tooling where useful; retire obsolete internal export style when no longer needed. Expose only two package command families in website/package.json:

~~~sh
pnpm pdf:generate --lesson newbie-n01-cpu-ram-storage
pnpm pdf:generate --module newbie-n01
pnpm pdf:generate --all
pnpm pdf:generate --lesson newbie-n01-cpu-ram-storage --force
pnpm pdf:validate
pnpm pdf:validate --lesson newbie-n01-cpu-ram-storage
~~~

Run from website/. Scope selection uses canonical IDs; generate eligible approved locale variants. Fail clearly for unknown requested lesson/source, duplicate metadata, unsupported input or render error. Incremental generation: missing, stale, invalid output or --force regenerates; unchanged current files skipped; template/generator/font/asset input changes invalidate affected outputs. Resolve paths safely within allowlisted roots, no traversal/symlink escape, no remote assets or arbitrary execution. Write successful outputs atomically and do not replace valid output on failed render. Support deletion/rename reconciliation and report orphan files; do not silently delete unrelated files. No network or Git writes from the CLI.

Draft/unpublished lesson PDFs must not enter the deployed public tree. Generate them in a non-public staging area during lesson implementation; commit the reviewed draft output alongside the lesson when needed, then move the exact validated PDF and metadata into public in the coordinated publication PR. Published candidates may generate directly into the public tree in the Lesson PR. Keep one authoritative tracked PDF per lesson/locale, never a public+staging duplicate. Exact staging layout and integration with existing visibility/catalog schema are implementation details to verify; keep temporary outputs and fixtures outside deployable assets.

## PDF-05 — Static delivery, manifest and CI validation

Use existing Git/Vercel static delivery, no API, DB table, signed URL, login, Supabase Storage or hosted mutation. URL example /resources/pdf/learning/newbie/n01/cpu-ram-storage.vi.pdf. Stable filename, previous revisions in Git. Do not alter lesson version for UI, typo, equivalent translation or PDF template changes; semantic changes increment content version per CA-06 and require coordinated updated MDX/Summary/PDF. Regenerate PDF for any changed source even when version unchanged. PDF-06 may use content fingerprint for cache busting.

Manifest: generated metadata per lesson/locale, including lessonId, locale, version, relative public URL or non-public staging status, sourceHash, pdfHash, and render-input fingerprint (template/generator/fonts/local assets/toolchain). Exact storage/layout should avoid unnecessary concurrent Lesson PR conflicts (e.g. per-lesson entries and deterministic aggregation); no DB and no hand-edited generated hashes. Verify hashes, actual file integrity and registry relationships; no claim that hashes alone prove semantic equivalence or visual correctness. Review source and generated PDF separately. Expose only public resource metadata in shipped artifact.

Use actual content locale: matching VI/EN PDF when current; EN fallback to VI explicitly labeled if a current VI PDF exists; no stale or missing file link. UI resolver/integration deferred to PDF-06. No new runtime locale/version logic now.

Integrate read-only `pnpm pdf:validate` into existing Website CI with content and artifact checks. Validator independently verifies identity, path, locale, version, input fingerprint, PDF hash/structural integrity, missing/stale/orphan output and publication visibility; keep it independent of Pandoc/WeasyPrint where practical. CI must never generate, edit, commit or push PDF assets. No mandatory renderer installation in normal Vercel build. Validate existing generated resources even before mandatory completeness is enabled. Check built public artifact excludes drafts/staged files/specifications/fixtures. Missing-PDF gate applies only to explicitly enabled new published lesson scope after acceptance; no retroactive blocking of existing N01, no blank exemption for malformed existing assets. Use deterministic allowlist/activation policy documented in implementation and tests.

## Acceptance and rollout

| ID | Scope / evidence required | Status |
| --- | --- | --- |
| PDF-01 | Updated approved authoring/agent workflow and scope | Design approved |
| PDF-02 | Summary schema/template and validated canonical path/locale/version mapping | Design approved |
| PDF-03 | Shared print template and reviewed fixture PDFs | Design approved |
| PDF-04 | CLI generate/validate, incremental/force/missing/invalid/rename behavior, documented reproducible Linux/macOS setup and actual execution evidence | Design approved |
| PDF-05 | Static build/artifact checks, manifest and read-only CI, draft/publication and activation policy | Design approved |
| PDF-06 | LL-09 Download UI after UI refactor on fix-UI-Component / PR #30 and integrated pipeline; use existing UI components | Deferred |
| PDF-07 | Official N01 backfill after PO review/acceptance; verify six summaries/versions/locale and reviewed generated PDFs | Deferred |

Technical acceptance uses synthetic fixtures, not official N01 summaries. Test Vietnamese accents/text extraction, nested lists/headings, multipage tables, local SVG/images, long code/URLs, links, pagination, incremental skips and rebuilds, invalid metadata, duplicate IDs/locale, missing/stale/orphan output, draft exclusion, publication gate and static delivery in built Astro. Confirm setup works on Mít Linux and developer macOS or record actual platform blocker/deferred evidence; do not claim unrun tests. PO reviews sample PDF visual quality on desktop/mobile. Keep PR #31 open for review; no merge or activation merely because specs are recorded. PDF-06 waits for refactored UI and integrated pipeline; PDF-07 waits for review and explicit acceptance. No new lesson, N01 rewrite, quiz/practice, database, Vercel config or main/PROD changes in this scope.
