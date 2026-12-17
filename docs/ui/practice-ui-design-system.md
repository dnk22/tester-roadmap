# Practice UI Design System v1.1

<!-- docs-graph -->
```json
{
  "id": "PRACTICE-UI-DESIGN-SYSTEM",
  "kind": "standard"
}
```
<!-- /docs-graph -->

PO-approved 2026-12-15 ICT. Standing UI/authoring/visual acceptance standard for new and materially changed Practice features; initial reference implementation is N01 System Observation. Complements [CA-04](../practice/practice-architecture.md), [ENG-03](../practice/web-05-practice-engine.md), [Lesson Content Design System](lesson-content-design-system.md), CA-06/07/08 and current implementation contracts. Standing design approval, not blanket refactor or hosted release authority. The PO separately admits the PL-01–PL-10 layout-only amendment to existing N01-SYSTEM-OBSERVATION-REFINEMENT / PR #34 on 2026-12-15 ICT. See Implementation Status for exact execution admission.

## 1. Design and reuse principles

Documentation + Workspace, learner-first, clear hierarchy, progressive instructions at the relevant action, accessible and responsive. Define the learning objective, scenario/requirement, actual learner task, expected artifact/outcome and assessment method before selecting layout or components. A task requiring a report must provide an appropriate editor; a checkbox alone is not a substitute for the required work. Practice remains optional and does not gate lesson/module completion.

Four layers: existing UI foundation (tokens, typography, spacing, semantic colors); existing shared UI primitives; Practice shared layout/interaction components; feature-specific exercise and pure model. Build at the feature layer first using existing primitives. Audit components/ui, styles/ui.css, styles/tokens.css, features/practice/shared and relevant existing Learning components/fixtures before writing UI. Reuse is mandatory where responsibility/contract fits; extend an existing variant before creating a duplicate. Astro and React use the same CSS contracts, tokens and semantic variants; never import an Astro component as a React component or copy its CSS. Use native semantic markup with shared classes or a thin typed React adapter only for actual need. Shared components must not import exercise code. No second design system, new UI library, Storybook, generic layout builder or universal exercise renderer. Document each reused/new component's responsibility, supported variants, usage and limitations; PR summary identifies reuse, extensions and justified new components.

## 2. Foundation and alignment

Follow [System Color Foundation v1.0](ui-color-foundation.md) and Lesson Content Design System v1.2. Use existing Be Vietnam Pro, JetBrains Mono where appropriate, Lucide, semantic theme tokens, shared Card/Button/Input/Alert/Badge/Dropdown/Progress CSS and accessible form controls. No per-exercise hardcoded light/dark colors or arbitrary overrides; fix real shared defects in the proper layer within scope. Spacing scale 4, 8, 12, 16, 24, 32, 40px (rem-equivalent targets); documented exceptions for existing primitives/technical needs, not pixel-by-pixel local tuning.

| Element | Approved target |
| --- | --- |
| Page title | Match Lesson Header/title hierarchy |
| Section title | 20/28px, semibold |
| Panel title | 16/24px, semibold |
| Instructions | 16/28px |
| Form label | 14/20px, medium |
| Input text | 16/24px (including iOS focus usability) |
| Helper/error | 13/20px |
| Main input/button/touch control | min-height 44px; use shared standard variant |
| Icons | generally 16–20px |
| Card | existing 16px radius, 24px desktop/16px mobile padding |
| Input radius | existing token |

Allow text zoom/wrapping. Align comparable cards in a grid row with consistent widths, stretched natural height, title/icon alignment and footer/action at bottom as appropriate. No fixed height that clips long VI/EN text, no equal-height mandate for unrelated panels. Grid owns sibling spacing; avoid inherited Markdown/Starlight margins causing offsets (regression observed in N01 ConceptGrid). Use min-inline-size:0, minmax(0,1fr), responsive wrapping and bounded local scrolling for inherently wide data/editors only. No page-level horizontal overflow, clipped action, overlapping focus or layout jump from error/hydration. Form field structure label → control → helper/error with connected IDs, appropriate native semantics and visible validation. Align controls across columns even with long labels/errors; switch to single column rather than squeeze. Default FormGrid max two columns, one below 36rem of actual available container width; documented feature-specific exceptions. Avoid decorative nested cards; use headings, whitespace and dividers within one workspace.

## 3. Shared page and workspace

- Single page title, description, difficulty/duration, actual status and bookmark if supported; reuse Lesson Header/metadata design where suitable. Do not render duplicate title/instructions/metadata in both Astro detail and React workspace. Preserve meaningful SSR/no-JS instructions and explicit unavailable/loading fallback; keep stable layout across hydration. One owner of each visible section and heading; maintain locale fallback, routes, breadcrumbs, sidebar and focus.
- Standard: max-width 880px centered in available shell content; header → scenario → objectives → task/workspace with inline guidance → actions/feedback → history/artifacts → references → related lessons → catalog return link as applicable. No redundant task list or empty sections. Mobile 16px outer padding aligned with shell.
- Split: complex sandbox/editor/project, task/requirements left and workspace right, top aligned; roughly 1:2 columns with adequate minimum sizes, existing shell width as available. Stack below 48rem of actual workspace container width, not global viewport. Preserve sensible reading/tab order and access to instructions. No forced identical heights or horizontal page scroll. Local overflow only where needed.
- Reuse existing PracticeWorkspace and PracticeTaskPanel; refine placement/ownership. Reuse existing PracticeRecordsView and artifact flow. Shared PracticeHeader, PracticeFormSection, FormGrid, PracticeActionBar and PracticeFeedback may be extracted/refined as actual needs justify; shared Hint uses native disclosure or existing accessible primitive. No mandatory arbitrary file count. Objectives/Context may share compatible Lesson visual patterns without duplicating business logic or framework-incompatible imports.
- Task guidance appears near the relevant action; concise context and measurable objectives, expandable hint when useful. Meaningful data and units, no decorative charts or fake telemetry. No unneeded card wrapping. Existing standard/split variants are sufficient.

## 4. Interaction and result rules

Action bar: reset left, secondary actions such as Save, main Submit/Complete right; mobile wrap/stack in sensible reading order, retain readable labels and touch targets. Explain unmet required fields/disabled submission; validation accessible and adjacent to fields. Reset clears only current draft, with confirmation for meaningful unsaved input where appropriate; never delete historical progress, attempts or saved artifacts.

Shared feedback covers initial/editing/validation error/submitting/confirmed result/failed/pending sync/unavailable and recovery. Pending is not successful completion. Differentiate network failure, unconfirmed receipt and confirmed outcome. Do not promise preserved input if local persistence failed; expose real recovery status. Use semantic color + text/icons, keyboard focus, status/live region and reduced-motion support. Automatic uses validated deterministic rules; self-assessment uses learner rubric acknowledgement; unassessed uses explicit completion, never fake score or AI assessment. Retain existing engine, identity fencing, draft and artifact APIs. Completion, assessment and saved artifact are independent; explicitly explain any draft clearance at completion. Do not silently lose learner-created work.

## 5. Internal Practice Component Gallery

Extend existing isolated Workspace fixture approach with actual shared components, Standard/Split, form/section/grid, actions, states, records/artifact examples, short/long VI/EN text, light/dark and narrow/wide cases. Synthetic data only. Developer reference and manual browser review, not a new learner feature. Keep out of official routes, search, catalogs, manifest, production/static output and user-data writes. No Storybook or additional dependency required. Use gallery before inventing components; exercise-specific UIs still require real candidate review. Build gallery as part of separately approved reference implementation, not a separate speculative platform.

## 6. Browser-based Visual Acceptance (mandatory)

Mít directly operates a browser on the actual exact candidate (local/isolated/approved preview; hosted DEV only when safely available) before PR handoff. Inspect representative Desktop/Tablet/Mobile, widths 320/390/768/1024/1440px, actual container thresholds (including sidebar open/closed), light/dark, VI/EN or honest fallback, long labels and narrow form controls. Exercise initial/editing/validation/submit/result/reset/resume, relevant error/loading/pending states and keyboard/focus. Inspect real visual hierarchy, alignment, spacing, typography, contrast, duplicate headings/instructions, clipped/overlapping text, horizontal overflow, accessible controls, meaningful feedback. Compare to approved design and previously accepted screenshots; fix in-scope UI defects and retest. Validate draft refresh, guest/account, history/artifacts and isolation where affected; use disposable authorized data. Report environment, candidate SHA, viewport/theme/locale/state, what actually tested, limitations and real screenshots of important views/states. Screenshot examples are not runtime evidence; do not claim unsupported real-device or browser coverage. PO/Architect independently review visual evidence and scope before merge.

Automated screenshot diff/visual regression and new Playwright layout assertions are OPTIONAL, not a routine requirement for each Practice. Direct browser operation + actual screenshot evidence + manual visual review is the required visual acceptance method. Existing Playwright smoke/regression tests, business-logic/data/security checks, CI and existing required gates stay intact; add targeted automated coverage where important logic/regression risk justifies it, not solely to prove visual attractiveness or alignment. No removal/weakening of current tests. No new browser framework, screenshot comparison service or baseline infrastructure required. This specific screenshot rule supersedes older generic no-screenshot wording for Practice acceptance only. If browser capability is unavailable, report limitation and leave visual acceptance pending; CI alone is not evidence of visual quality.

## 7. Repeatable handoff

Objective → scenario/requirement → artifact/outcome → assessment → choose approved shared layout/controls → implement scoped feature/model only as needed → existing validation/CI + actual browser visual and interaction acceptance → independent PO/Architect review. N01 is reference implementation after actual acceptance, not an automatic claim of completeness. Later practices reuse accepted patterns; no repeated broad UI design discussion or unrelated retrofits required. Preserve approved content publication and execution rules.

## 8. Practice Layout Architecture — PL-01–PL-10 (PO-approved v1.1)

The PO approved all ten layout checkpoints on 2026-12-15 ICT following review of PR #34 at e1b2414ac48f81e22078c831b9e327ba08a9f92f. These rules supersede conflicting v1.0 page/heading/ownership/placement rules, not form, interaction, engine or data contracts. The Practice component is a black box for this amendment; only its shared outer layout integration may change. The rules apply to all domains/phases for new or materially changed Practice layout work; no blanket content retrofit.

### PL-01 — Practice Header

Match the accepted Lesson Header: compact first row with difficulty icon/label, duration clock/label and actual completion/progress status when available; metadata wraps naturally, with subtle separators. Divider, then one H1 (30/40px, weight 700), secondary description (15/24px) and bookmark icon action beside title. Use actual metadata only; omit absent fields/status, no fake initial progress. Bookmark keeps existing accessible pressed/disabled/error behavior, with 44px mobile touch target. No PDF action or empty reserved PDF column. Extract shared presentation (metadata/title/status/bookmark styling) only where contracts align; Lesson and Practice keep independent runtime/business ownership. Do not import the entire LessonHeader or introduce another store. Preserve existing Lesson appearance/behavior if extracting shared code.

### PL-02 — Practice Breadcrumb

Single breadcrumb in shared ContentToolbar, no duplicate in article body. Practice catalog root / domain / module / current practice, registry-derived labels, locale-aware real links. Domain/module may link to the existing filtered catalog, no new routes or hardcoded taxonomy; use current item semantics. Reuse Learning breadcrumb collapse/ellipsis pattern for narrow widths; keep root and current title accessible, keyboard-operated disclosure and focus. Existing sidebar/tree/mobile drawer remain the navigation owners; no extra TOC or right panel.

### PL-03 — Scenario & Objectives

After header, render scenario/context then objectives. Reuse compatible Lesson v1.2 shared blocks: neutral Scenario surface, icon + localized label in a single header row, full-width body below; neutral Objectives block, native accent dot markers with hanging indent, no overlapping pseudo-elements or check-circle completion implication. Label practice-specific (“Bối cảnh”, “Mục tiêu thực hành” / appropriate EN labels) using typed localized presentation, retain existing objective/context text. Extend shared Astro components where suitable; do not duplicate CSS or cross-import Astro into React. Omit empty optional sections. Task list is separate only when warranted (PL-05).

### PL-04 — Workspace Layout

Keep Standard and Split, no third variant. Standard max inline size 55rem/880px, centered in available content, same width/alignment for header/body/workspace/footer; mobile outer padding 16px without doubled shell padding. Split uses available shell width, tasks left/workspace right about 1:2, top aligned; below actual container width 48rem/768px stack tasks before workspace (replace current 43rem threshold). No page overflow or forced fixed height. Use one page-level “Không gian thực hành” / “Practice workspace” heading. Remove redundant generic “Khu vực thao tác” heading in embedded page mode, retain a valid accessible label and reset/focus target; genuine exercise-specific headings stay unchanged. No redesign of the inner exercise or its form/actions. Choose layout by explicit presentation contract rather than exercise ID, componentKey or engineVersion. No speculative schema/version changes solely for layout; use typed shared presentation configuration appropriate to existing registry/contracts.

### PL-05 — Task Panel

Page owns scenario/objectives; PracticeTaskPanel owns task list and hints only. Standard may show tasks before activity; Split places them left. Explicit guidance mode permits inline-only guidance with no redundant task panel (System Observation uses it). Preserve actual task/hint content and disclosure semantics. Exercise component continues owning instruction near its controls. No duplicate content in SSR/hydration, no forced empty section.

### PL-06 — Practice Records

Separate “Hồ sơ thực hành” / “Practice records” section after workspace/feedback, with two accessible internal tabs: history and saved artifacts, existing localized labels with icons, clear active state, meaningful loading/error/empty/list/detail states. No new route. Preserve lazy data fetching (selecting initial tab must not introduce unnecessary eager reads), existing pagination, cancellation, identity fencing, detail focus, saved artifact auto-selection, delete and confirmation semantics. If neither tab has been opened, use neutral initial presentation or default tab loaded by existing selection contract; never label unknown data empty. Only change presentation and necessary tab accessibility wiring, not persistence, requests or result semantics.

### PL-07 — References

After records, then related lessons. Reuse LessonReferences with existing safe link resolution/locale handling. Render once in page, never duplicate in React. Required task-specific resources may remain near action when existing approved content identifies them; do not move necessary instructions away or invent references. Omit absent sections.

### PL-08 — Related Lessons & Return Navigation

Use the accepted Lesson RelatedPractice resource-card visual pattern: icon tile, title, optional real description/metadata only if available, trailing arrow, shared token hover/focus, accessible real link and language. Prefer shared resource-link card presentation for both directions if justified by reuse. Preserve all six N01 links and existing registry ordering, no fake labels/descriptions. After related lessons add simple back-to-practice-catalog link, no fabricated prev/next sequence or new TOC. No new navigation routes.

### PL-09 — Layout ownership & integration

Astro PracticeDetail/PracticeLayout is single owner of canonical page H1, description, metadata presentation, static scenario/objectives, references, related lessons and footer; adapt shared ContentTitle custom-title handling without duplicate title or empty title panel. React PracticeRoute owns existing runtime lifecycle/status/bookmark state and workspace/records; use one coherent island and safe shared header presentation binding/slot as appropriate, no duplicate state/store/requests or remount on layout changes. PracticeWorkspace owns Standard/Split arrangement and task panel; feature exercise remains untouched except minimal outer layout prop/contract plumbing. Standalone fixtures can have their own wrapper, not duplicate canonical page UI. Remove feature-specific embedded condition and CSS hiding static instructions on connected hydration; explicitly distinguish canonical page vs standalone fixture mode. Draft preview, loading, unavailable, Guest, Account and VI/EN fallback use the same page ownership and visible stable instructions. Preserve existing draft no-write behavior and accessibility/focus. No logic or content change; retain existing data selectors, handlers, submission/receipt, identity and artifact semantics.

### PL-10 — Layout acceptance & handoff

Update existing isolated Practice Gallery for actual shared Standard/Split, header, scenario/objectives, task panel, records, related links, loading/unavailable/draft and long VI/EN or fallback. Keep fixtures out of production/search/manifest. Actual browser screenshots of real candidate and gallery at representative 320/390/768/1024/1440px, both themes, sidebar open/closed and actual container threshold; check single H1 and breadcrumb, no duplicated sections or hydration disappearance, native dot alignment, no page overflow, bookmark/status placement, records tabs keyboard/focus and existing behavior. Verify unchanged Lesson header/resource links if sharing changes. Retain existing check/format/content/PDF/test/build/artifact/smoke, exact Website/Database CI and business regression gates (draft refresh/submit/NOTE save or skip/history/artifacts/Guest/Account/fallback); no need for new screenshot diff infrastructure, automated geometry tests optional. Use local/disposable approved test environment, no hosted mutation. Report actual SHA, commands/results, screenshots and unavailable checks. Mít may delegate bounded internal Developer or UI/UX/QA/Reviewer roles sequentially per MA-01–05 and existing capacity; independent test/review where feasible, Mít verifies integrated candidate. No external Work/Codex, no nested agents, no concurrent writers.

## 9. Execution boundary for PR #34

Resume N01-SYSTEM-OBSERVATION-REFINEMENT on existing content/n01-system-observation-refinement and PR #34 into dev, reconcile latest origin/dev and actual branch/PR/claim without force-push, preserve previous v2 implementation and exact historical evidence. Do not create separate PR/branch or duplicate task. Incorporate shared Lesson/Color System already integrated on dev; resolve only relevant overlaps, do not alter other PRs. All PL checkpoints are approved as one layout-only amendment; preserve existing Practice Technical Design v1.0 and its approved migration, engine/draft codec, content JSON, IDs/slugs/order/versions/links, NOTE form/input/validation/sample/action bar/assessment, business logic, RPC/API/database/schema/migration, dependencies and publication rules. Minimal outer-layout contract plumbing to exercise callers is permitted, not inner exercise redesign. Verify manifest source unchanged by layout (combined digest may differ from prior practice-only candidate due to integrated dev changes); report baseline and delta, never roll back unrelated dev content. Stop IN_REVIEW on same PR after actual checks, no self-merge, no hosted migration/import/publication or PROD. If scope conflict, record blocker and ask PO rather than silently expanding work.

## Catalog-only cross-reference (PO-approved 2026-12-15 ICT)

[Catalog UI Design System v1.0](catalog-ui-design-system.md) CL-01–CL-18 governs /practice/ and localized catalog roots: no curriculum sidebar/TOC, desktop no toolbar/breadcrumb, mobile existing toolbar/breadcrumb/drawer toggle, shared filters with explicit apply, valid URL scope applied immediately, reset to all, published exercise cards. This is a catalog-only amendment, not a change to PL-01–PL-10 detail layout, its sidebar/breadcrumb, runtime, NOTE or exercise components. Opening a card uses the existing canonical Practice Detail exactly as integrated in PR #34. Target design only for a later phase: PO withdrew CATALOG-LAYOUT-01 admission on 2026-12-15 ICT; PR #39 rejected/closed unmerged. Preserve the actual current Practice catalog, shell, filters, cards and detail until separately authorized. Quiz setup work must not modify Practice source or behavior.
