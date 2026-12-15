# TesterLab project Agent Skills

Original project-specific workflows using the open SKILL.md standard. Codex repository discovery uses .agents/skills; Mít or other agents explicitly read relevant files if native discovery is unavailable. No external plugin/CLI installed.

- [testerlab-frontend-design](testerlab-frontend-design/SKILL.md): Design and implement TesterLab frontend pages, shared UI, responsive layouts and Stitch reference adaptations.
- [testerlab-ui-accessibility](testerlab-ui-accessibility/SKILL.md): Review UI, UX, accessibility, keyboard, focus, popups, responsive layout and theme consistency.
- [testerlab-astro-react](testerlab-astro-react/SKILL.md): Implement or review Astro, Starlight, React and TypeScript architecture, islands, state, routing, hydration and performance.
- [testerlab-browser-qa](testerlab-browser-qa/SKILL.md): Run Playwright browser acceptance, responsive visual QA, bug reproduction and exact-candidate regression tests.
- [testerlab-pr-review](testerlab-pr-review/SKILL.md): Review GitHub PRs and commits for spec compliance, defects, regressions, scope and exact CI evidence.
- [testerlab-content-authoring](testerlab-content-authoring/SKILL.md): Author and review lessons, overviews, quiz bank, practice content, bilingual terminology and PDF summaries.
- [testerlab-data-security](testerlab-data-security/SKILL.md): Audit authorized Supabase, Postgres, RLS, IndexedDB, Auth, grading, identity and publication changes.

Read only applicable skills. UI implementation: frontend-design + astro-react; acceptance: ui-accessibility + browser-qa. Review: pr-review + relevant specialists. Use current approved specs and queue as authority; skills do not grant implementation, merge, dependency, hosted or scheduling permission. Apply to existing PR #40 without a new task or overlapping worker.

Sources evaluated: https://agentskills.io/specification; https://developers.openai.com/api/reference/cli; Anthropic frontend-design; Vercel web-design-guidelines/react-best-practices; Playwright best practices/CLI; WAI-ARIA APG (links in skills). These are advisory sources, not copied upstream skill packages or automatically executed remote instructions. Retain approved design system and existing Playwright. Review and pin any future vendored external skill separately.
