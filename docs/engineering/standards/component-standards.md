# Component standards and inventory

<!-- docs-graph -->
```json
{
  "id": "LESSON-CONTENT-DESIGN-SYSTEM",
  "kind": "standard",
  "related": [
    "PRACTICE-UI-DESIGN-SYSTEM",
    "CODING"
  ]
}
```
<!-- /docs-graph -->

## Shared component selection
Inspect actual component source and Gallery before creating a component. Reuse an existing contract when it fits; extend a narrow typed variant when appropriate; propose a shared primitive only for demonstrated reuse, otherwise keep the component feature-specific. Escalate material shared changes and dependencies through existing approval. Use Astro/native semantics for static content, React islands for meaningful interaction. Shared UI takes typed props/slots/events, localized caller input, accessible state and focus, responsive/theme behavior; no feature store, server calls, taxonomy or business logic. Test default, disabled, loading, empty and error where applicable, keyboard/focus, mobile, long labels and theme. Source, types and tests are the actual API; the inventory is a routing aid, not a second registry.

## Inventory
- Shared UI: Button, IconButton, BusyButton, Input, PasswordInput, FormField, Select, Dropdown, DropdownItem, Alert, Badge, EmptyState, ProgressBar, ConfirmDialog, ToastHost, Card, FixedBottomActionBar, UiText under [components/ui](../../../website/src/components/ui).
- Learning: LearningBlock, Definition, Term, LearningCallout, ConceptGrid, ConceptCard, Figure; existing native Markdown and composition patterns. See [learning content](../../../website/src/features/learning/content).
- Inline interaction: InteractiveBlock, registry with step-flow and range-simulator engines; see [interactive source](../../../website/src/features/learning/interactive) and [interaction architecture](../modules/learning/interactive-content-architecture.md). No arbitrary dynamic executable import. Future interaction families only as justified by an admitted lesson.
- Gallery: reuse actual available component examples and source; extend demonstrated shared states on authorized work. No separate Storybook requirement.

## 3. Shared content blocks

### LearningBlock

Objectives and Key Takeaways retain two typed variants of one component, neutral soft surface without heavy border, one column for coherent sequential reading (also desktop), clear localized heading, consistent icon/list indentation. Objectives use small native accent-colored dot markers aligned to the first text line, never check icons, pseudo-element overlays, interactive checkboxes or completed progress. Wrapped text uses a hanging indent without marker overlap. Takeaways use consistent meaningful list markers. Heading-to-list gap 12px; list items 8px; padding 16px (responsive and token-based). Preserve accessible native list/heading semantics. Do not break individual objectives into separate bordered cards or default two-column takeaways.

### Term and Definition

Term.astro retains existing contract: English technical term weight 600; Vietnamese parenthetical gloss 0.875em, readable contrast, actual text, correct lang; introduce once and repeat where useful, no compulsory gloss in EN. Preserve existing imports. Definition.astro remains dedicated separate reusable component; required term and semantic definition slot, optional gloss, localized Definition/Định nghĩa label with restrained neutral book icon. Neutral soft surface (no accent rail competing with Example), radius 12px, padding 12–16px, label → term → definition on same aligned content edge; no additional indentation on explanation. Clear term emphasis, restrained 4–8px internal gaps and ordinary readable definition body. Maintain term/definition semantics and native Markdown slot. Reuse Term logic, not duplicate renderer. Simple definitions may stay prose; do not force every term into block.

### LearningCallout

One shared typed component; localized labels/icons and variant-specific semantic treatment mapped centrally. Content remains flexible native Markdown slot; optional narrow typed fields/slots only when useful. Do not introduce one duplicate component per variant or arbitrary author CSS/color.

- Scenario: optional introduction or contextual situation, neutral subtle surface/outline, meaningful optional contextual Lucide icon in compact accent tile; localized title where helpful, icon and localized title share one header row; the body starts below and spans the full inner width at every viewport, aligned with the header's leading edge. Use an 8px header icon gap and 12px header/body gap. Plain lead paragraph remains valid/default when no meaningful scenario.
- Example: accent left rail, subtle accent surface, compact icon and label followed by readable body, clear heading/body separation; use emphasis for the actual illustrative distinction. Do not turn ordinary prose into repeated colored panels.
- Tester Perspective: subtle neutral outline and flask icon, localized label and flexible content. Use a side-by-side contrast when the content benefits from comparison (see section 4); not all perspectives require a pair.
- Common Mistake: warning semantic label/icon, subtle neutral or warning treatment; not an error-red container. Optional structured misconception/correction sections use explicit labels with a red CircleX and green CircleCheck respectively, decorative 18px icons aligned beside the labels with an 8px gap. The green icon identifies an appropriate check, not an observed successful outcome. Keep label/body text neutral and do not add these icons to a simple unstructured callout or an unverified hypothesis. **Mandatory spacing**: at least 16px between callout header/title row and first content group; at least 8px between each subgroup heading (e.g. “Nhầm lẫn”, “Cách kiểm tra phù hợp”) and its body text; at least 16px between misconception and correction groups, with optional divider within that gap. Maintain label/body alignment, no glued bold inline label followed immediately by long body. If using simple single body slot, still apply header-to-body gap. Use explicit shared layout gaps, normalize nested Markdown margins so spacing remains correct at every viewport/locale/theme; no empty spacer markup or per-lesson overrides. These rem-equivalent minimums are normative, not screenshot-dependent. In other callouts keep 8–12px header/body separation and consistent icon alignment.

## 4. Visual learning components

### ConceptGrid / ConceptCard

Static noninteractive cards for parallel concepts, not links/buttons unless there is real navigation outside this contract. Existing grid owns natural row stretch, all child margins, spacing and column sizing; use minmax(0,1fr), min-inline-size:0, adaptive container width and one column when narrow. Keep all cards in same row aligned at top and bottom with equal natural height; no fixed heights, truncation, arbitrary viewport-only breakpoints or extra sibling margin from Starlight. Optional footer/example can align at bottom when appropriate; no forced footer in all cards. Keep internal title/gloss/body alignment and consistent icon size. Subtle border/radius 12px, padding 16px, gap 8–12px, shared theme tokens. Three narrowly typed visual variants on same ConceptCard:
- default: plain content with optional meaningful icon when appropriate.
- illustrated: icon above title in compact accent tile, 32–36px tile and 18–20px icon, for concrete objects (desktop/laptop/smartphone).
- compact: icon adjacent to title/gloss, for classification, parallel roles or comparisons.

Icon, gloss and example are optional. Follow approved Term language conventions without repeated clutter. Preserve existing props/imports when feasible; extend narrow variants, not a parallel card family. No decorative icon mandatory, no CSS override per MDX file. Ensure longer VI/EN titles wrap without clipping or shifting sibling top edges.

### ConceptComparison

Reusable paired comparison pattern for contrasting two concepts or examples: equal natural height, meaningful labels, optional icons, Markdown content, neutral/contrast/misconception-correction semantics. One column on narrow container, clear reading order. Reuse ConceptGrid/Card and shared primitives; if existing typed components satisfy the entire pattern, document their composition as ConceptComparison rather than inventing an unnecessary wrapper. If a wrapper is needed use ConceptComparison.astro, no duplicate card CSS. Do not conflate a plausible unverified hypothesis with an error: label unsupported conclusion versus observed evidence accurately. Use success/error markers only where right/wrong is actually established; accent or neutral for evidence. Examples: vague vs reproducible Bug Report, incomplete vs complete Test Case, status-only inference vs response verification, unclear vs testable requirement. No replacement for native attribute tables.

### Figure

Existing Figure owns semantic figure/figcaption, centering, responsive dimensions, caption, accessible description/alt, intrinsic dimensions where applicable. Relationship or causal/sequence arrows must convey an actual relationship, not mere decorative grouping. Use asset/lesson-specific semantic diagrams or original SVG, no universal Diagram Engine. Readable labels, meaningful fallback, theme contrast, local overflow if inherently wide; no clipping, tiny raster text or extra frames by default. For Camera ↔ OS ↔ Hardware use clear icons, meaningful bidirectional connectors and simplified-model caveat; adapt layout to narrow available width without losing relationship. For parallel roles (Input, Processing, Output, Storage) use unnumbered compact role grid rather than numbered linear sequence; retain caveat that roles may overlap/repeat or differ in order. A true ordered procedure may still use native ordered list or diagram with justified arrows.

### Inline simulation / module list

Preserve CA-02.5 typed registry and local-only interaction/reset, label synthetic data, static explanatory fallback; no Practice Attempt/grade/progress effect. No new Lesson 01 simulator or linear app-count-to-resource model. Module Overview single canonical registry-derived ordered lesson list (numeric order, title, description, navigation); no duplicate authored table/cards/catalog. Guiding question only if approved source supplies it.

## 5. Authoring and component selection contract (all phases)

| Knowledge need | Default representation |
| --- | --- |
| Explanation | Native Markdown, Term |
| Important definition | Definition |
| Parallel objects/types/roles | ConceptGrid + ConceptCard |
| Two meaningful contrasting examples | ConceptComparison pattern |
| Multiple properties or tabular comparisons | Native Markdown table |
| Real relationship, ordered process or visual | Figure / native ordered list |
| Context or example | LearningCallout scenario/example |
| Misconception / correction | LearningCallout common mistake |
| Testing implications | LearningCallout tester perspective, paired comparison if appropriate |
| Meaningful interaction | Approved CA-02.5 feature-specific simulation |

Inspect existing shared components and gallery first. Author content, not layout CSS. State component reuse, variant selection and justification of genuinely new component in PR; fix shared alignment at owning layer, not local lesson markup. Preserve semantic headings/anchors, Pagefind, actual content locale and explicit VI fallback, typed i18n, actual alt/label text. Existing shared location features/learning/content and Term path preferred; use established UI Foundation rather than second design system. No inline user-generated HTML.

Canonical approved Summary stays independent plain Markdown, no Astro evaluation or duplicated content source; visual-only changes do not bump lesson or assessment version, rewrite Summary meaning, reference metadata, stable IDs or relationships. Web elaboration remains faithful to approved knowledge. Maintain actual PDF lazy download and exact-version matching. Future new/changed lessons follow v1.3 within their authorized scope; no mandate to retrofit unrelated lessons all at once.

## 6. Learning Component Gallery (internal)

Provide a small isolated development/test fixture using actual shared components and native Markdown, not duplicated mock implementations. Include Definition, Term, both LearningBlock variants, all four callouts (including simple and structured Common Mistake), default/illustrated/compact cards and mixed-length equal-height rows, paired neutral/contrast patterns, table, Figure with connectors and native prose; long VI/EN/fallback text, narrow/wide containers and both themes. Reuse existing isolated fixture infrastructure and shared UI conventions; coordinate with Practice gallery but no dependency on PR #34 or duplicated production route. No Storybook, dependency, public catalog/search/manifest/static production output, database access or learner state. Use synthetic text, accessible navigation as needed. Gallery helps developers inspect patterns; it never replaces actual Lesson browser review.

## 7. Browser-based visual acceptance and release gates

Assigned qualified children operate the browser on the exact candidate; AR-07 independently verifies and Mít coordinates and checks evidence: full Overview and Lesson screenshot, representative unchanged lesson, gallery variants, 320/390/768/1024/1440px, actual container widths with sidebar/TOC open/closed where applicable, Light/Dark, VI/EN or honest VI fallback. Check visual hierarchy, readable text, token use, no overflow, equal row card heights/top/bottom alignment with unequal content lengths, required Common Mistake gaps (header 16, label/body 8, groups 16), no clipped diagram labels, appropriate native tables, one H1, stable anchors, keyboard/focus, no duplicate list or content, no shell/quiz/practice regressions. Check actual lazy matching-version PDF download; no stale/mismatched download, no mock state. Provide screenshot evidence of key blocks and full pages; describe viewport/theme/locale/state/SHA and actual limitations, fix in-scope defects and recheck. PO/Architect final independent review before merge.

Browser-based visual acceptance is mandatory for new/materially changed Lesson work. Automated visual regression/new Playwright screenshot comparison optional, not a per-lesson requirement. Retain current CI, existing browser smoke/geometry assertions, security/data/business tests; add targeted automated coverage only where meaningful. Existing frozen install, check, format:check, test, validate:content, pdf:validate, build, artifact verification and relevant smoke remain. Verify gallery not shipped, exact version and unchanged manifest/business contracts for visual-only correction. No claim of real device tests without evidence. For CP-QG lessons, require exact-candidate full-page and interaction outcomes in [CP-07/09](../../content-production/lesson/technical-validation.md) and MP; gallery or source alone does not count. If authorized browser or evidence is unavailable, report NOT_RUN/BLOCKED and leave acceptance pending. No self-merge or hosted mutation merely from design approval.

## Dropdown and Select
## Architecture and ownership

Keep existing `website/src/components/ui/Dropdown.astro` for action/navigation menus (language, account, mobile TOC and similar consumers). Reuse the shared controlled `Select.tsx` in `website/src/components/ui/` for selecting a value inside React features. Astro action menus and React value selection are different accessibility contracts; do not import Astro into a React island, mount separate islands per field, duplicate the design system or force one universal component. Reuse shared semantic tokens, CSS in styles/ui.css and compatible positioning/interaction utilities when real reuse warrants it. Preserve existing Dropdown.astro consumers and behavior; avoid broad refactors or speculative abstractions. Keep feature layout and cascade/validation in the feature layer, not the primitive.

## DS-01 — Component First
For authorized new or redesigned product custom single-value selection controls, use shared Select rather than raw native select or feature-local popup. Existing untouched native selects remain until their owning phase is approved. Native button, radio, checkbox and other controls remain appropriate where semantics and design are satisfied. Do not replace native controls indiscriminately.

## DS-02 — Controlled contract
Typed value, options (stable string value, display label, optional disabled), onChange, accessible label/id association, optional placeholder/disabled and necessary descriptive/error association. Parent owns chosen value; component owns transient open/highlight/focus only. Selection callback only on explicit committed choice, not highlight/open/close, and no unintended form submit. Support empty string as a legitimate All value, distinct from missing/unknown selection. Render current label from options, handle dynamic options and disabled changes without stale display, invalid automatic commits or resurrecting selection. No internal taxonomy, business state, API or second store.

## DS-03 — Visual foundation
Use existing semantic color/surface/border/focus/typography/radius/spacing tokens, Be Vietnam Pro and Lucide chevron/check (existing icon approach). Consistent Light/Dark visual hierarchy; no component-local palette or hardcoded feature colors. Shared trigger, panel and option CSS; feature layout remains scoped.

## DS-04 — States
Default, hover, focus-visible, open, selected, disabled and empty; active/highlight vs committed selection distinct. Selected indicator not color alone. Disabled control/options cannot activate; close safely on disable or invalidated option list. Empty options are honest, not fabricated defaults. No redundant decoration.

## DS-05 — Placement
Popup opens below trigger when space permits, otherwise flips above or uses bounded available space. Recalculate/clamp on relevant viewport, scroll, resize and layout changes; no clipping, offscreen options or unintended page overflow. Clean up listeners on close/unmount. Reuse supported existing platform APIs and utilities where appropriate; no new package without PO approval.

## DS-06 — Sizing
Popup at least trigger width when viewport permits, clamped within viewport with safe gutter. Bounded scroll area, long labels readable, trigger truncation where necessary without losing accessible value. Stable geometry; no horizontal page scroll.

## DS-07 — Keyboard and focus
Open via Enter/Space and applicable arrow keys; ArrowUp/Down, Home/End, typeahead, Enter/Space commits, Escape closes without changing value, Tab follows normal focus order and closes without trapping. Skip disabled options; active option visible while scrolling. Pointer/touch choice commits, outside interaction dismisses without unintended selection. Restore focus appropriately on selection/Escape, do not steal focus on outside click or Tab. No duplicate handlers or hydration mismatch.

## DS-08 — Mobile and long lists
44px minimum interactive targets, bounded internally scrollable list, usable with touch and narrow screens, long VI/EN labels and zoom. No reliance on hover or browser/OS picker UI for custom Select; no search/multi-select requirement in v1.0.

## DS-09 — Semantics
Use an accessible select-only combobox/listbox pattern (label, expanded state, controls, option selected/disabled, active descendant or equivalent coherent focus model). Do not use action menu semantics for form values. Native semantics for other controls preserved. Test actual keyboard/focus and accessible names/states; do not claim screen-reader or WCAG conformance without evidence.

## DS-10 — Boundary
No catalog resolver, locale taxonomy, server calls, persistence, quiz/practice logic or app store in shared UI. Caller supplies localized labels/options. No business contract change.

## DS-11 — Overlay integration
Ensure layering and dismissal cooperate with existing drawer, dialog, sticky header and fixed CTA, including mobile safe-area/visual viewport. An open select must not be clipped by ancestors, blocked by CTA or interfere with modal focus/scroll. Only appropriate panel is interactive; no duplicate focus targets. Preserve SSR/static reading and stable hydration.

## DS-12 — Acceptance and scope
Prefer installed dependencies and supported native platform primitives. Test controlled changes, disabled/empty, keyboard/typeahead, mouse/touch/outside dismissal, focus restoration, dynamic options, long lists, flipping/clamping/scroll/resize, Light/Dark and VI/EN, representative widths 320/390/768/1024/1440, overlay stacking and actual screenshots. Add focused component tests and update affected browser selectors/assertions to verify user behavior (not weaken checks); existing CI/regression gates remain. Test existing Astro Dropdown consumers without changing their behavior.

## Feedback component contracts
Use one shared Sonner ToastHost in the shell, caller-owned typed notifications and bounded deduplication, semantic tokens, localized accessible announcements, no focus stealing. Use BusyButton/reserved-action geometry, preserve valid content while refreshing; persistent blocked/error/recovery state stays inline. See [Design system](../ui/design-system.md).
