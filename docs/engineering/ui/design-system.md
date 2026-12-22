# UI and UX design system

<!-- docs-graph -->
```json
{
  "id": "PRACTICE-UI-DESIGN-SYSTEM",
  "kind": "standard"
}
```
<!-- /docs-graph -->

## Foundation
Use [tokens.css](../../../website/src/styles/tokens.css) and existing shared styles; orange accent, neutral surfaces, semantic colors and icons/text, consistent light/dark/system. Be Vietnam Pro body, JetBrains Mono code. No feature-local hardcoded palette or arbitrary spacing. Use consistent tokens/radius, natural wrapping, visible keyboard focus, accessible names, reduced motion, meaningful semantics, 44px touch targets where applicable. No page-wide horizontal scrolling; wide content scrolls locally. Preserve layout on font loading/hydration and async feedback. Use one responsive tree, support VI/EN/fallback and long labels; test representative 320/390/768/1024/1440 widths and relevant container breakpoints.

## Feedback and accessibility
Distinguish initial unknown/loading, refreshing, ready, confirmed empty/unavailable, recoverable failure, blocked/pending and confirmed success. Retain valid content and answers during refresh; initial skeleton/reserved space and same-size action spinner; no false unavailable/zero/success. Transient errors use shared toast without layout shift; blocking/recovery and field errors remain visible, grading feedback inline. Preserve focus, keyboard, safe-area, overlay stacking and localized accessible status; no raw errors. Check actual before/during/after state, independent visual QA and behavior tests. Component APIs and component-specific states are in [Component standards](../standards/component-standards.md).

## Lesson
Reading content max 880px, mobile padding 16px. H1 30/40, H2 24/32, H3 20/28, H4 18/26, body 16/28, table 14/22, caption 13/20 (px at default root, honor zoom); spacing scale 4/8/12/16/24/32/40. Clear hierarchy, meaningful examples and representations at point of need, avoid dense repetitive text and decorative cards; essential diagrams visible by default unless pedagogically justified. Header metadata left/PDF right/bookmark near title; body, references, Knowledge Check, related Practice, previous/next. No per-lesson CSS. Preserve natural table scrolling and readable figures; content and pedagogical decisions follow CP.

## Overview and catalog
Use shared Content Header, breadcrumb, TOC/footer as applicable. Domain introduction and ordered module list; module knowledge overview, ordered lesson list, optional honest progress and Chapter Quiz card when defined. Shared metadata/navigation from registry, no duplicate taxonomy. Catalog presents clear scoped filters, actual availability and informative cards; no decorative global counts, fake data or redundant filter controls. Use responsive shared shell and localized empty/error/recovery.

## Quiz
Setup: single H1, configuration plus sticky 320px summary on desktop when available width >=960px (max 1200px, gap 24px), stacked mobile with one fixed bottom action bar and safe-area clearance. Three cascading controlled Selects, All/reset/dependent disable; draft selection until explicit Start/Resume. Mode cards and valid count choices, actual availability, no fake counts; resume primary, secondary borderless New session with existing confirmation. Preserve existing native controls in untouched features.
Workspace: compact embedded lesson variant, standard Chapter/Custom; desktop navigator left, question and options right, mobile compact navigation/popover. Keep stable progress, answer selection, accessible state, bookmarks and draft. Preserve actual submission and return confirmation, explicit result and review with explanations/references, no duplicate CTA or visible extra unanswered count in footer. Keep full question/state transitions and localized feedback; see Quiz engine for business rules.

## Practice
Use shared breadcrumb/header, scenario/objectives, learner tasks and workspace, records/references and related lessons/return. Simple workspace standard layout; complex sandbox/editor use split tasks left and work right, responsive stack/collapse. Controls/reset, result and feedback clear, practice-specific outputs, no fake progress or empty decorative sections. Accessibility, theme and responsive behavior match shared system. The engine owns assessment and persistence.

## Acceptance
Use actual product source and retained [design references](design-references/) where relevant; source specs prevail over illustrative references. Inspect full representative screens and meaningful interaction states. Reuse existing browser regression/CI; visual quality and semantics require independent judgment.
