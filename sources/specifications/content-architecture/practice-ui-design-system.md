# Practice UI Design System v1.0

PO-approved 2026-12-15 ICT. Standing UI/authoring/visual acceptance standard for new and materially changed Practice features; initial reference implementation is N01 System Observation. Complements [CA-04](practice-architecture.md), [ENG-03](../web-05-practice-engine.md), [Lesson Content Design System](lesson-content-design-system.md), CA-06/07/08 and current implementation contracts. Design approval only, not an execution-queue admission, blanket refactor, dependency change or hosted release. Apply within separately authorized tasks.

## 1. Design and reuse principles

Documentation + Workspace, learner-first, clear hierarchy, progressive instructions at the relevant action, accessible and responsive. Define the learning objective, scenario/requirement, actual learner task, expected artifact/outcome and assessment method before selecting layout or components. A task requiring a report must provide an appropriate editor; a checkbox alone is not a substitute for the required work. Practice remains optional and does not gate lesson/module completion.

Four layers: existing UI foundation (tokens, typography, spacing, semantic colors); existing shared UI primitives; Practice shared layout/interaction components; feature-specific exercise and pure model. Build at the feature layer first using existing primitives. Audit components/ui, styles/ui.css, styles/tokens.css, features/practice/shared and relevant existing Learning components/fixtures before writing UI. Reuse is mandatory where responsibility/contract fits; extend an existing variant before creating a duplicate. Astro and React use the same CSS contracts, tokens and semantic variants; never import an Astro component as a React component or copy its CSS. Use native semantic markup with shared classes or a thin typed React adapter only for actual need. Shared components must not import exercise code. No second design system, new UI library, Storybook, generic layout builder or universal exercise renderer. Document each reused/new component's responsibility, supported variants, usage and limitations; PR summary identifies reuse, extensions and justified new components.

## 2. Foundation and alignment

Use existing Be Vietnam Pro, JetBrains Mono where appropriate, Lucide, semantic theme tokens, shared Card/Button/Input/Alert/Badge/Dropdown/Progress CSS and accessible form controls. No per-exercise hardcoded light/dark colors or arbitrary overrides; fix real shared defects in the proper layer within scope. Spacing scale 4, 8, 12, 16, 24, 32, 40px (rem-equivalent targets); documented exceptions for existing primitives/technical needs, not pixel-by-pixel local tuning.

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
- Standard: max-width 880px centered in available shell content; header → concise objectives/context → task/workspace with inline guidance → actions/feedback → history/artifacts → references/related lessons as applicable. No redundant task list or empty sections. Mobile 16px outer padding aligned with shell.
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
