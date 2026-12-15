# System Color Foundation v1.0 — UI-COLOR-01

PO-approved 2026-12-15 ICT, after actual mobile Safari review of merged PR #33. Standing system-wide amendment to WEB-02 UI Foundation colors; retain orange brand and existing layout, no new theme or dependency. Applies to shell, dashboard, shared controls, auth, lesson, quiz, practice and future phases. Lesson-specific details in [Lesson Content Design System v1.2](content-architecture/lesson-content-design-system.md).

## 1. Palette

Single source: website/src/styles/tokens.css. Values below are CSS sRGB colors; neutral levels and primary orange remain unchanged.

| Role | Token | Light | Dark |
| --- | --- | --- | --- |
| Page | --tl-bg | #FFFFFF | #111318 |
| Subtle neutral | --tl-sidebar | #F8FAFC | #191C22 |
| Elevated neutral | --tl-surface | #F1F5F9 | #22262E |
| Border | --tl-border | #E2E8F0 | #303640 |
| Text | --tl-text | #1E293B | #E5E7EB |
| Secondary text | --tl-muted | #596A80 | #9CA3AF |
| Solid accent | --tl-accent | #C2410C | #FB923C |
| Accent hover/link | --tl-accent-hover / --tl-link | #9A3412 | #FDBA74 |
| On solid accent | --tl-accent-foreground | #FFFFFF | #111318 |
| Subtle accent | --tl-accent-surface-subtle | #FBF4F0 | #28201C |
| Selected accent | --tl-accent-surface-selected | #F9E8DE | #35271F |
| Selected text | --tl-accent-selected-text | #9A3412 | #FDBA74 |
| Success | --tl-success | #15803D | #4ADE80 |
| Error | --tl-error | #B91C1C | #F87171 |
| Warning | --tl-warning | #A16207 | #E5B86A |
| Info | --tl-info | #2563EB | #60A5FA |
| Neutral | --tl-neutral | #64748B | #9CA3AF |

Use explicit subtle/selected values, not the earlier illustrative color-mix percentages (they produce different hex values). Existing --tl-accent-surface and Starlight accent-low map to subtle as shared compatibility aliases. Header tokens remain role aliases to the common palette, not a separate palette. Selected text uses link rather than solid accent because light solid accent on selected surface has only 4.35:1 contrast. The approved selected text yields 6.13:1 light and 8.52:1 dark. Solid CTA foreground yields 5.18:1 light and 8.21:1 dark. These are static palette calculations, not whole-site conformance.

## 2. Rules

- Semantic token first; no local hardcoded theme palette. Neutral first for long reading surfaces, card backgrounds, forms and modals.
- Subtle accent for example callouts, icon tiles, soft badges and restrained hover. Selected accent for actual active menu/tab/option; retain labels, selection indicators and semantics. Solid accent for primary CTA; hover uses the hover token. Do not use saturated accent as a large reading surface.
- Semantic colors express meaning, not decoration: success, error, warning, info and neutral. Use neutral text/surface with semantic icon or rail by default. Optional semantic surface = 6% role color mixed with page background, optional decorative border = 45% role color mixed with neutral border. These decorative borders are not substitutes for required control/focus contrast. Do not use color alone; do not imply an unverified hypothesis is wrong or an appropriate check has passed.
- Target WCAG AA text contrast >=4.5:1 for ordinary text, >=3:1 for large text and necessary non-text control/state boundaries. Check actual foreground/background pairs including hover, selection, disabled, focus, badges and translucent surfaces. Use stronger foreground or neutral text if the semantic color is insufficient. Light/Dark should have equivalent visual emphasis, not identical brightness or saturation.
- Preserve theme persistence, system preference, UI structure, localization and behavior. No per-lesson CSS, no changes to quiz grading, progress, practice, auth, PDF or publication.

## 3. Implementation and acceptance

UI-COLOR-01.1: audit token consumers, map shared header/sidebar/Starlight and UI primitives, explicit selected state, check Dashboard/Auth/Quiz/Practice and forms/alerts/modal/status colors; migrate additional feature-local palette use where necessary within color scope. UI-COLOR-01.2: shared learning changes per v1.2; gallery and smoke assertions. One corrective PR on the fast-forwarded PR #33 branch; ChatGPT implementer, no overlapping writer or self-merge. Keep content manuscript, Summary, version, manifest, bank, dependencies, database and all business contracts unchanged.

Required checks: exact CI, existing check/format/content/PDF/test/build/artifact/smoke, both themes in actual browser, representative mobile/desktop widths, full lesson/overview and gallery screenshots; inspect shell, Dashboard, Quiz, Practice, login/register, shared form/dropdown/alerts and code/table. Record any missing device, environment or test evidence as pending, not passed. No hosted writes, manual deployment, publication or PROD.
