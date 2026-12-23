---
name: testerlab-frontend-design
description: Design and implement TesterLab frontend pages, shared UI, responsive layouts and Stitch reference adaptations.
---

# testerlab-frontend-design

Read AGENTS.md, docs/engineering/standards/coding-standards.md, docs/engineering/ui/design-system.md, docs/engineering/standards/component-standards.md and applicable product-module standards. Confirm approved scope.
- Inspect existing components/ui, layout, tokens.css, ui.css, foundation.css and accepted screens before designing. Reuse first; Astro owns content/layout, React interactive features.
- Identify learner goal, information hierarchy, primary CTA, responsive geometry, loading/empty/error/disabled states. For Stitch HTML, extract useful layout/spacing and interaction, reject foreign fonts, palette, dependencies, fake data and duplicate controls.
- Use Be Vietnam Pro, JetBrains Mono, Lucide, existing semantic tokens, neutral-first surfaces and approved orange accents. Avoid generic card clutter, unnecessary decoration and per-feature palettes. No unrelated redesign.
- Use DS-01–12 for custom selects; keep appropriate native controls. Preserve business logic, locale, routes and accessibility.
- Inspect actual browser, both themes and applicable widths; iterate on concrete differences. Use testerlab-ui-accessibility and testerlab-browser-qa for acceptance. Report reuse, before/after, screenshots and limitations.
Advisory references: https://github.com/anthropics/skills/tree/main/skills/frontend-design and https://github.com/vercel-labs/web-interface-guidelines. Project design wins over generic advice.
