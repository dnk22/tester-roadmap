# Overview Layout Architecture v1.0 — OL-01–OL-12

PO-approved design, 2026-12-15 ICT. Standing design standard for Domain Overview (Tổng quan chủ đề / Topic Overview) and Module Overview (Tổng quan chương / Chapter Overview), all domains/phases. Reference: current Newbie and N01 on dev, LearningOverview.astro, learningPage.ts, ModuleLessonList.astro, ContentTitle.astro and existing Learning/Practice shared UI. Complements Lesson Content Design System v1.3, Practice UI Design System v1.1, System Color Foundation v1.0, CA-02.3/02.4, product terminology and current publication contracts.

**Execution admission (2026-12-15 ICT):** PO explicitly assigns LEARN-OVERVIEW-01 to Mít following source integration of Practice PR #34 at `5866be22b4d3359eecc00aba8d83999a0642dffa`. Both previous HOLD conditions are satisfied; Implementation Status is the authoritative claim gate. OL-01–OL-12 design remains unchanged. Use latest origin/dev and a separate scoped PR; reconcile actual shared components and existing claims before writing. Follow MA-01–MA-05. This authorizes source work only, not Hosted DEV migration/publication/activation or PROD.

## Purpose and baseline

Domain overview orients the learner and lists chapters; module overview summarizes knowledge and lists lessons in curriculum order, then links to existing Chapter Quiz. Neither is a lesson, progress event, new assessment, or separate catalog. Current renderer applies learning-content only to modules, uses older domain grid cards, basic module ordered list and plain chapter quiz link; current H1 lives in ContentTitle. Existing module manuscript already uses Scenario, Objectives and Figure. Preserve all approved content, published routes, locale behavior and data semantics; no rewrite or new knowledge required.

## OL-01 — Shared Content Header

One H1, metadata row (12/16px), subtle divider, H1 30/40px weight 700, description 15/24px muted. Gaps metadata/divider 8px, divider/title 8px, title/description 4px, header/body 24px; rem-equivalent, wrap naturally. Domain metadata: localized topic type and real published chapter count; optional existing subtitle. Module metadata: actual difficulty if available and published lesson count. No fake duration, progress, PDF, bookmark or reserved action column. Explicit language fallback, correct lang. Reuse presentation from merged PR #34 where suitable; share narrow title/metadata/status/action layout across four page kinds without moving feature runtime ownership, changing accepted Lesson/Practice appearance or importing entire LessonHeader. Suppress redundant Starlight title only when new owner renders one H1 with stable _top anchor.

## OL-02 — Content Foundation

Both overview article kinds use learning-content design foundation; 55rem/880px maximum, existing shell desktop spacing, 16px mobile outer padding without duplication, 16/28 prose, H2 24/32, H3 20/28 and v1.2 spacing retained in v1.3. Semantic color tokens, neutral-first, Light/Dark parity. Native Markdown and existing Scenario/Objectives/Definition/ConceptGrid/Figure etc. as meaningful, no duplicate domain/module CSS foundation. No blanket retrofit of unrelated content.

## OL-03 — Domain Introduction

Header then concise existing authored orientation prose; optional localized introduction heading and restrained shared callout for where to start only when helpful. Preserve actual manuscript meaning, not mandatory cards or decorative headings. Audience, prerequisites, objectives and skills optional only if already approved content provides them; omit empty sections. Newbie reference remains the current two paragraphs, not a new syllabus.

## OL-04 — Ordered Chapter List

One registry-derived semantic ordered list, single column on all viewports; replace auto-fit grid. Localized heading (Các chương trong chủ đề / Chapters in this topic), leading human-readable ordinal tile, title, full description, optional real lesson count/difficulty, trailing arrow. One accessible full-row anchor when actual published href exists; noninteractive representation or omit per existing visibility policy when not available, no dead anchor. Preserve registry order, locale fallback and Pagefind behavior; no internal IDs, duplicated authored list, fake progress or planned items in published counts. Use OL-10 shared card.

## OL-05 — Module Knowledge Overview

Preserve authored N01 content and reading sequence: Scenario, why testers need this, objectives, knowledge map/explanation, cross-cutting observation method. Reuse actual LearningCallout, LearningBlock, Figure and Markdown. Future modules choose meaningful sections rather than mandatory identical structure. Check lc-flow container threshold 38rem with sidebar/TOC open and closed; horizontal/vertical layout must preserve actual directional meaning, readable labels and caption, no page overflow. No new diagram engine or manuscript rewrite. Layout-generated lesson list follows authored article.

## OL-06 — Ordered Lesson List

Refine existing ModuleLessonList into single registry-derived ordered list with shared OL-10 presentation: localized heading (Các bài học trong chương / Lessons in this chapter), ordinal, title, complete description, optional actual duration and difficulty, trailing navigation. One column, natural item height, no line clamp, full-row link, no duplicate curriculum list. Preserve six N01 items, canonical links and order. Extend typed LearningItem presentation projection only as needed using existing metadata/registry; no frontmatter schema/DB/manifest changes. Omit missing metadata, never infer numbers from fixture text.

## OL-07 — Optional Learning Progress Presentation

Design allows optional actual per-lesson status, chapter lesson-completion count/progress, and corresponding domain presentation where current owner-scoped confirmed Data Core already provides applicable data. No new API/store/persistence, no new progress calculation rules or access gate; no 0% placeholder for unknown state, no extra expensive/global question-bank reads just for decoration. Distinguish completed lessons from chapter completion including current-version Chapter Quiz requirement. Respect Guest/Account identity fencing, freshness, cache labeling, draft no-write and loading/error/unavailable states. If binding needs material runtime expansion, omit in this layout task and report separately for PO approval; do not block layout acceptance on optional progress. Illustrative status/counts are not actual learner data.

## OL-08 — Chapter Quiz Card

After lesson list, display a clearly separate navigation card with localized title, concise explanation, existing actual canonical chapterQuizHref and primary CTA (Bắt đầu kiểm tra / Start chapter quiz). Render only when legitimate route available; no dummy action or new assessment. Count, time and results only when verified data already available. No prerequisite/access lock, changes to grading or quiz UI/engine. Use shared navigation presentation where suitable, with one accessible actionable link and no nested controls.

## OL-09 — Breadcrumb, TOC & Footer

Keep shared adaptive breadcrumb, toolbar, sidebar/drawer behavior and canonical hrefs; reuse PR #34 shared breadcrumb if extracted. Short domain overview needs no TOC; long domain/module can show existing Starlight TOC where meaningful. Audit native.getHeadings versus actual rendered component headings; when useful, merge static layout/component heading descriptors into existing Starlight heading list in actual DOM order, unique stable anchors, no empty entries/duplicate headings or parallel TOC engine. Preserve authored heading IDs and focus/scroll behavior; Lesson/Practice TOC policy unchanged. Domain footer links back to existing Lessons catalog. Module footer links back to actual topic and first published lesson (Bắt đầu học), omit if missing. No fake prev/next or new routes.

## OL-10 — Shared Content Navigation Card

Audit merged PL-08 resource-card presentation first; reuse/refine one shared link-card contract across Chapter/Lesson list, Related Practice/Related Lessons and Chapter Quiz visual pattern as appropriate. Leading ordinal OR meaningful icon, title, optional actual description/metadata/status, trailing arrow, semantic token surface/hover/focus, min-inline-size:0, natural wrap and accessible link. Use neutral/subtle accent tile, no strong colored body. Do not use teaching ConceptCard as interactive navigation. No nested link/button, no registry lookup, progress fetching, assessment resolution or business rules in card. Existing external resource behavior retained. Shared changes must preserve accepted Lesson/Practice appearance and behavior; avoid second parallel implementation.

## OL-11 — Layout ownership

Keep CanonicalLearningPage route/registry/locale resolution and LearningOverview composition with narrow typed domain/module variation. Single owner for header, authored body, child list, quiz CTA and footer. Astro-first SSR, Markdown/MDX authored knowledge only; no hardcoded children, metadata, assessment paths in manuscripts. One registry projection and one H1. No new client island for static layout, no duplicate business state, no unnecessary component family. Keep all published visibility, ordering, canonical routes, language fallback, search, draft rules and existing runtime behavior. Coordinate shared ownership after PR #34 integration, no work on PR #34 under this task.

## OL-12 — Gallery & Visual Acceptance

Extend existing isolated Learning Component Gallery with actual shared overview header/cards, one/many/zero chapters, varied lesson lengths, optional metadata, available/unavailable quiz, empty state, long VI/EN and honest fallback; keep out of published routes, search, manifest and production output. Browser actual candidate and gallery, full Domain and Module screenshots, representative unchanged Lesson and Practice if shared components touched, widths 320/390/768/1024/1440px and actual container breakpoints, sidebar/TOC open/closed, both themes, keyboard/focus, no overflow, single H1, heading anchors/TOC, correct count/order/links, no unavailable CTA or fake progress. Verify locale/draft/visibility, unchanged Lesson PDF and runtime, Practice layout and interactions where shared changes affect them. Existing frozen install, check, format, unit, content/PDF validation, build, artifact verification, relevant smoke and exact Website/Database CI; actual browser screenshots mandatory, automated screenshot diff optional. Report exact SHA/environment/viewport/theme/locale, actual results and limitations. Mít follows MA-01–MA-05 and actual permitted delegation; no claimed agent/test evidence without execution.

## Execution boundary (LEARN-OVERVIEW-01)

PO implementation assignment is now explicit; #34 is merged. Pin latest dev and this approved revision; pick single owner per resource, reuse or minimally extend rather than duplicate. New independently scoped PR to dev, no modifications to #34. Scope layout/presentation and minimal typed projection/heading plumbing only; no substantive content, Summary/PDF/version/manifest, curriculum/assessment, route semantics, persistence, database/API, dependency or business logic changes. Optional OL-07 may be deferred as above. No self-merge, hosted mutation/publication or main/PROD; stop IN_REVIEW after actual evidence. Gallery implementation belongs to this authorized task after the normal expected-head claim; this documentation update itself changes no application source. Do not extend into Quiz/Practice catalog CL work.

### Integrated shared-component baseline (PR #34)

Verified on dev after source integration: `website/src/features/learning/ContentHeader.astro` and `contentHeader.css` (Lesson/Practice header presentation; add typed optional topic/chapter/lesson-count metadata without a second header); `LearningBreadcrumbs.astro` (adaptive shared breadcrumb, preserve current behavior); `ResourceLinks.astro` (actual Lesson/Practice link-card presentation, extend/extract only where required for ordered chapter/lesson lists); `website/src/components/layout/ContentFooterNav.astro` (existing shared return and next/previous presentation; reuse for OL-09). Existing LearningOverview still uses old domain grid and plain module quiz link. Audit these actual contracts first, preserve accepted Lesson and Practice UI, no duplicate component family. Do not change PR #34 branch, existing Practice exercise/records or Quiz Workspace. Hosted DEV publication remains a separate approval, not a prerequisite for local/source-only OL implementation. CL-01–CL-14 catalog proposals are not admitted by this task.
