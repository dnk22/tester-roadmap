# Shared Dropdown & Select Architecture v1.0 — DS-01–DS-12

PO approved 2026-12-15 ICT. Standing UI standard across authorized TesterLab phases; implementation admission is task-specific. Complements WEB-02.13, AGENTS, Coding Conventions, System Color Foundation, CL and QS. No framework or dependency change. Existing native selects in out-of-scope consumers are not a mandate for a blanket retrofit.

## Architecture and ownership

Keep existing `website/src/components/ui/Dropdown.astro` for action/navigation menus (language, account, mobile TOC and similar consumers). Add shared controlled `Select.tsx` in `website/src/components/ui/` for selecting a value inside React features. Astro action menus and React value selection are different accessibility contracts; do not import Astro into a React island, mount separate islands per field, duplicate the design system or force one universal component. Reuse shared semantic tokens, CSS in styles/ui.css and compatible positioning/interaction utilities when real reuse warrants it. Preserve existing Dropdown.astro consumers and behavior; avoid broad refactors or speculative abstractions. Keep feature layout and cascade/validation in the feature layer, not the primitive.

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

## Execution admission — QUIZ-SETUP-01 revision 1.2

PO explicitly approves DS-01–DS-12 and QS v1.2 / CL v1.2 amendment, assigned to Mít on existing feat/quiz-setup-filter / PR #40. Previous candidate 3b3f3121f4997a5f1d6001474df395c9e4c2a503 is historical evidence only; review held for Shared Select. Reconcile latest origin/dev and same open PR, claim approved revision, preserve existing accepted work; no new branch/PR, no overlapping worker, no force-push. Implement shared Select and integrate only Quiz Setup's three cascading fields via explicit opt-in or equally narrow adapter preserving actual Practice catalog source/behavior/appearance. Preserve catalog resolver and canonical URL: no apply before valid Start/Resume, parent reset, All, loading/invalid/disabled, availability, identity, draft and count rules. Explicitly dismiss existing failure on actual choice if replacing native bubbling change semantics; Enter must not submit setup from popup. Update Quiz-scoped tests and run unaffected Practice/Lesson/Chapter/Workspace and existing Dropdown regressions. Exact candidate Website and Database CI plus prior QS acceptance and real browser screenshots including open options; report actual limits. Stop IN_REVIEW, no self-merge. No Practice retrofit, QW, new dependency, engine/data/DB/API change, hosted write, activation or PROD. Standing rules do not admit additional work.
