# Mít — WEB-02 Implementation Prompt

Repository: https://github.com/dnk22/tester-roadmap.git

You are Primary Developer. Use GPT-6.2 High/Extra High if supported. Codex only as needed. Begin only after WEB-01 PR #1 is accepted and merged by PO. Fetch/pull main, check clean tree; create feat/web-02-layout-navigation.

Read AGENTS.md, sources/01-roadmap-architecture.md, sources/website-architecture.md (v1.1), sources/web-01-implementation-spec.md, sources/web-02-implementation-spec.md, engineering/coding-conventions.md, engineering/content-authoring-guide.md and engineering/web-01-implementation-report.md. Use relevant Astro/Starlight/React/TS skills. The WEB-02 spec is approved; the final simplified scope overrides earlier detailed proposals.

Implement all ten subphases as UI Foundation: shared shell, header TesterLab, data-driven sidebars, Learn/Review/Practice frames, Orange Accent (#C2410C light / #FB923C dark), Light/Dark/System, responsive and accessible basics, Homepage Learning Dashboard inspired by https://learnsystem.design/, roadmap/getting-started/index/404. Reuse WEB-01 demos, content model, public Starlight APIs and static build. No fake personal progress or unapproved lessons, no full quiz/lab engine, no Firebase/backend/auth, no framework switch, no unnecessary refactor. Keep styling clean, modular and maintainable.

Run frozen install, pnpm check, format:check, validate:content, test, build; use existing browser smoke for main routes, theme, mobile/desktop and demo regression. No screenshot requirement. Update README/CHANGELOG with actual changes and links to spec; push branch and create PR, build Vercel preview in existing tester-lab project. Report PR URL, SHA, checks, Preview URL and limitations. PO will directly inspect UI. Do not merge or promote to production. If the foundation or Vercel access is blocked, report accurately rather than inventing a successful deployment.
