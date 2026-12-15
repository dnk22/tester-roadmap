# Catalog UI Design System v1.2 — CL-01–CL-18

PO approved 2026-12-15 ICT. Standing standard for Quizzes and Practice catalog routes and future authorized changes. Complements Navigation & Routing, System Color Foundation, Lesson Design System v1.3, Practice UI Design System v1.1 and Quiz Setup v1.0. PO scope correction 2026-12-15 ICT: only QUIZ-SETUP-01 (default Quiz Workspace Filter at /quizzes/) admitted now, including its route-specific CL shell/filter requirements. Practice catalog designs remain approved for a later phase but execution deferred. CATALOG-LAYOUT-01 admission withdrawn; PR #39 rejected/closed unmerged. Authoritative queue controls claim. CL-16–18 shared workspace policy is recorded below; active-question UI redesign is a separately reviewed QW task, not authorized here.

## CL-01 — Page shell
Catalog roots /quizzes/ and /practice/ and localized equivalents have no curriculum sidebar or TOC on any viewport. Custom quiz attempt/result inside /quizzes/ retains this shell. No CSS-only hiding of an otherwise interactive desktop sidebar. Preserve global header, search, account, locale, theme and existing Starlight shell. Lessons, topic/chapter overview, Chapter Quiz route and Practice Detail keep their approved shell/layout; Practice card opens unchanged existing PL detail/exercise component. Question Navigator is not site sidebar.

## CL-02 — Responsive navigation
Desktop: no ContentToolbar or breadcrumb, no reserved height/column, sticky offsets correct. Mobile: retain existing shared ContentToolbar and breadcrumb with existing drawer toggle at the same position, global navigation drawer (no curriculum tree on catalog roots), current area context, accessibility/focus/escape, backdrop, scroll lock, theme/account/language controls. Do not add a second menu toggle to global header. Use existing responsive shell breakpoint, not arbitrary viewport divergence; audit starlightRoute, ShellFrame, ContentToolbar, SiteHeader, shellClient, ContentColumns and foundation offsets. Drawer remains usable in custom quiz setup/attempt/result. Preserve desktop global navigation and learning/practice detail tree.

## CL-03 — Foundation
Centered max 1200px, desktop/tablet/mobile outer padding 32/24/16px; section gap 32px, card gap 16px unless QS specifies 24px. H1 30/40 weight 700, H2 24/32, card title 16/24 weight 600, description 15/24; shared typography/tokens, radius and 44px controls. Responsive natural heights, no overflow or duplicate outer padding.

## CL-04 — Catalog header
Simple single H1 and muted description, no mandatory icon tile, metadata, divider or bookmark. Reuse compatible shared header presentation without affecting Lesson/Practice/Overview. Custom quiz configuration header specified in QS; hide setup header when attempt replaces catalog.

## CL-05 — Remove topic discovery
Remove Khám phá theo chủ đề / topic cards entirely from both catalogs, including visual topic selectors inside setup. Do not create CatalogTopicCard or topic-card fixtures. Learn topic discovery unchanged. Remove UI-only aggregate count dependencies where safe; preserve core availability contracts, no extra bank requests for decorative statistics.

## CL-06 — Shared filters
Reuse CatalogScopeFields, catalogFilters, useCatalogURLFilters and existing validation/resolver. Use shared Select for newly admitted/redesigned scope controls per [Shared Dropdown & Select Architecture v1.0](../shared-dropdown-select-architecture.md) DS-01–12. For QUIZ-SETUP-01 v1.2, opt in only Quiz; retain current native selects and behavior in Practice until its separately admitted phase. Optional cascading Topic/Chapter/Lesson, all/global values, reset child on parent change; use existing taxonomy and locale labels. Draft selection separate from applied selection/URL. Explicit submit; no URL writes or practice result changes while editing. URL unread is not Global; invalid filter remains invalid, not silently normalized to all. Shared filter surface/header/reset presentation; desktop responsive fields, mobile one column. Quiz may read confirmed availability for draft config before submit; fence stale results and no session creation or URL apply until explicit start/resume. Preserve existing request/identity contracts; only narrowly scoped UI state changes.

## CL-07 — Quiz catalog
Configuration form per Quiz Setup v1.0 (QS-01–10). Valid explicit Start/Resume opens existing QuizAttemptView directly in same route; no intermediate page/new route. Hide setup form/header/action bar while active attempt or result; return to setup with applied scope. Existing draft guard, focus and locale resume remain intact.

## CL-08 — Quiz options
Keep existing five modes RANDOM/ALL/UNANSWERED/INCORRECT/BOOKMARKED and counts 5/10/20/30/50/ALL. Dynamic visible count choices, default/fallback, disabled CTA reason and resume presentation per QS. Keep engine/server cap, eligibility, assignment and validation unchanged. No new mode, question selection/grading rules, or estimated duration.

## CL-09 — Practice catalog
Root without query shows all published relevant exercises immediately after valid URL read. Valid deep link applies immediately; draft filter changes do not alter results until Lọc bài thực hành submit, which updates applied selection and URL. Đặt lại clears filter and immediately shows all; preserve browser back/forward, refresh, return from Practice Detail and locale. Display actual result count and grouped Topic/Chapter where useful; avoid repeated headings when scoped. No fixed action footer. Click actual exercise URL, use unchanged PL detail and exercise component/behavior.

## CL-10 — Practice card
Single accessible full-card link, icon tile, actual title/description, optional existing difficulty/duration/related lesson count/assessment label if meaningful, verified status only if already available, trailing Mở bài thực hành affordance. No nested interactive CTA, fake metadata/progress, thumbnails or new API. Extend presentation projection from existing registry only; no schema/version/content changes. Grid max three columns when space allows, two tablet, one mobile; natural height, equal rows, footer aligned.

## CL-11 — States
Shared loading/empty/error/invalid/stale/unavailable presentation with actual localized reasons and retry/reset where appropriate. Distinguish unknown/loading from confirmed zero; no fake default Global read, preserve owner fence, request cancellation and publication visibility. Quiz zero eligible and blocked CTA per QS. No raw errors or fake success.

## CL-12 — Shared architecture
Astro route/layout owns shell and H1 as appropriate; existing React catalog owns filter/feature runtime. Reuse shared UI, shared Select for approved custom value selection, appropriate native controls, existing ContentHeader/ResourceLinks contracts where appropriate; share CSS contracts across frameworks, no universal catalog business component, no duplicate state/store/requests. Reuse existing components before extracting. QUIZ-SETUP-01 owns Quiz-only shell/filter foundation and full Quiz setup UI in one PR from current dev. Shared changes must be opt-in/backward-compatible so Practice catalog behavior and appearance remain unchanged. Practice-specific work is deferred to a later explicitly admitted CATALOG-LAYOUT-01 revision. No simultaneous shared-component writers.

## CL-13 — Responsive layout
Practice: header, filter, results grid. Quiz: header, scope/mode/count, summary/action per QS. Desktop no toolbar; mobile shared toolbar/breadcrumb/drawer. Container-based layout, long VI/EN labels, no horizontal overflow, keyboard/focus/accessibility, both themes. Preserve shell of other routes.

## CL-14 — Acceptance
Existing isolated fixtures/gallery only; no production/public/search/manifest inclusion. Actual browser on exact candidate 320/390/768/1024/1440 widths and container breakpoints, Light/Dark, VI/EN/fallback, keyboard, no overflow, mobile drawer and desktop no toolbar/TOC/empty column. Test valid/invalid/global deep links, draft vs applied selection, reset, history/back/forward/locale, Practice card direct routes and unchanged PL details, regression Lesson/Overview/Chapter Quiz and custom quiz setup/attempt/resume/result. Retain existing frozen install, check/format/content/PDF/unit/build/artifact/smoke and exact Website/Database CI. Real screenshots + environment/SHA/state, disclose unavailable device/browser/host. MA-01–05, actual QA sub-agent where authorized/available, Mít verifies final evidence. No hosted writes.

## CL-15 — URL and cross-navigation
Preserve all current canonical route builders, stable IDs, /en/ localization, /quizzes/?domain=newbie, /quizzes/?domain=newbie&module=n01, /quizzes/?lesson=n01-l003 and valid existing practice filter combinations; use existing resolver for ancestry (do not invent module-only URL support). Practice direct /practice/:practiceSlug/ unchanged. Deep link from Lesson prepopulates Quiz setup but does not auto-start, Practice filtered list applies immediately, Related Practice opens actual detail. Refresh/back/forward restore applied scope; locale preserves identity/attempt safeguards. No new routes, redirects, or persistence contracts.

## CL-16 — Shared Quiz Workspace
All three purposes use existing QuizAttemptView and QuizWorkspace; no duplicate engine or workspace. Setup hands off through existing Start/Resume flow. Preserve Lesson completion, Chapter completion and Custom question-progress distinction; custom never marks lesson/chapter complete.

## CL-17 — Variants (future QW)
Compact Lesson remains as accepted; Standard Chapter/Custom remains working. Proposed explicit compact/standard presentation variant independent of purpose; implementation/refinement deferred to QUIZ-WORKSPACE-01 after separate QW review. Do not change inner attempt layout in CL/QS.

## CL-18 — Workspace visual consistency (future QW)
Future QW review may unify navigator state, question/answer/feedback/footer/result styling using existing components/tokens. No new workspace UI redesign authority today; CL/QS only preserve existing active attempt and result behavior, responsive shell compatibility and focus.

## Execution boundaries
Superseding PO decision: QUIZ-SETUP-01 alone authorized after OL/#38 integration and #39 closure without merge. No CL predecessor integration requirement. One fresh branch/PR from latest origin/dev; do not reopen or continue feat/catalog-layout, merge #39 or wholesale cherry-pick. Only selectively reimplement/reuse narrowly relevant ideas after reviewing against current dev and approved QS; no Practice catalog source changes or behavior regression. CL-09/10 and Practice-specific portions of other CL checkpoints are deferred, not executable until new explicit PO admission. CL-17/18 remain future QW. Preserve PanelLeft mobile toggle from c2acce9. Mít sole owner, expected-head claim, latest dev, stop IN_REVIEW; no self-merge. QW not admitted. No changes to approved content/PDF/manifest semantics/versions, engine, assessment, grading, question bank, draft persistence, database/API/dependencies, hosted migration/import/publication/activation or PROD. Minimal UI integration and filter state plumbing allowed. No blanket retrofit.

## PO-approved Select amendment — 2026-12-15 ICT
CL-06/12 now follow DS-01–12. Quiz-only execution on existing QUIZ-SETUP-01 / PR #40; no new branch/PR or Practice migration. QS v1.2 governs this amendment; earlier v1.1 approval and evidence are historical, other CL scope/constraints unchanged.

## QW amendment (2026-12-15 ICT)

[Quiz Workspace Design System v1.0](quiz-workspace-design-system.md), approved blob `eccaa2d1b5f4c13563a63ab804af335bdca15f68`, finalizes CL-16–18 presentation and QW-14 canonical static /quizzes/workspace/ route. Supersedes CL-07/15 same-route/no-new-route requirement only after QW integration. CL/QS historical admission unchanged, no new implementation in #40. QW-01–15 assigned to Mít after QS/#40 integrated; Practice CL-09/10 remains deferred, no Practice changes. Preserve existing quiz purposes, shared runtime and data contracts.
