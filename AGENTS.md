# AGENTS.md — Tester Roadmap

## Mission and roles

Public Vietnamese Manual Tester learning platform, Newbie to Middle. Product Owner approves scope and merge; ChatGPT prepares architecture/content specifications and reviews; Mít is primary implementation agent; Codex is support only when needed. Do not claim another agent ran work or invent test evidence.

## Read before changing

- [Roadmap Architecture](sources/01-roadmap-architecture.md)
- [Website Architecture](sources/website-architecture.md)
- [WEB-01 implementation specification](sources/web-01-implementation-spec.md)
- [WEB-02 implementation specification](sources/web-02-implementation-spec.md) (applies after WEB-01 acceptance and merge)
- [Coding conventions](engineering/coding-conventions.md)
- [Content authoring guide](engineering/content-authoring-guide.md)
- Read the applicable milestone prompt under engineering/prompts/.

Approved scope and the latest applicable milestone specification govern implementation details. WEB-01 additions clarify prior content conventions (visual assets, references, PDF summary). Do not rewrite approved baseline files; flag conflicts or change proposals for review.

## Architecture and repository

- Keep website/ independent, Astro + Starlight + React + TypeScript, pnpm, static output. Astro-first; React islands only where interactive state is necessary. No global store, backend, auth, CMS, Tailwind or framework swap without approval.
- Root docs/ contains PDF deliverables only; sources/ holds approved specification/PDF source Markdown; engineering/ holds development guides and prompts. Starlight content/docs/ inside website/ is separate. Lesson web content is richer than its PDF summary; specification PDFs retain complete scope.
- Maintain one curriculum registry and one question bank. Stable IDs and validated references drive routes/navigation; no duplicate quiz data. Use demo fixtures clearly labeled; do not publish unapproved lessons.
- Use supported framework APIs, not private imports or patched node_modules. Prefer built-ins, small components and actual reuse over speculative abstractions.
- Only authorized sandbox/demo data. Never include real credentials, tokens, personal data or production-targeting exercises.

## Working agreement

1. Inspect main and existing work; do not reset or overwrite unrelated changes. Create the agreed feature branch from current main.
2. Read spec, confirm scope, inspect relevant skills/docs, verify package versions/compatibility. Implement in small coherent milestones, commit meaningful changes.
3. Keep Markdown/MDX, media assets, reference metadata and practice code in their intended directories. Follow content quality gate before publication.
4. Run required checks from website/ once scaffold exists: pnpm install --frozen-lockfile, pnpm check, pnpm format:check, pnpm build, plus validate:content/test when scripts exist. Run production preview and browser smoke for the scope. Never report a check passed without running it.
5. Update README and CHANGELOG; review final diff including lockfile, generated files and secrets. Push feature branch and create PR into main. Do not merge or force-push without explicit instruction.
6. Report in Vietnamese: summary, versions, validation evidence, limitations, SHA, PR URL and deferred scope. If blocked, describe reproduction and safe next action; request Codex support only if needed.

## Current scope

WEB-01 remains subject to PO review and merge. After that, Mít executes WEB-02 UI Foundation only on feat/web-02-layout-navigation. Use TesterLab brand, Orange Accent and Learning Dashboard. No Firebase/backend/auth implementation, full quiz/lab engine or official curriculum implementation. Approved WEB-02.12 amendment adds auth UI only and versioned guest-local progress; see specification section 14. Vercel preview is authorized for WEB-02; no production promotion or merge without PO approval. No screenshot requirement. Root PDF workflows are managed separately. No empty placeholder directories or unrelated refactors.

## Shared UI and internationalization (WEB-02.13)

- Check components/ui before implementing a new control. Shared UI must not import feature code. Keep tokens in styles/tokens.css, reusable primitives in styles/ui.css, framework/global rules in foundation.css, and feature layout in scoped CSS. Do not hardcode theme colors in feature components.
- Astro-first; React islands reuse the same CSS and tokens. Do not create duplicate design systems or speculative wrappers. Use semantic HTML, accessible labels, keyboard and focus management, pointer for interactive controls, and reduced motion. Prefer existing dependencies.
- Localize application UI through typed i18n message keys. Preserve stable IDs and guest learning data on language changes. Do not claim untranslated lessons/questions are English. Use explicit Vietnamese fallback. Maintain Starlight search and theme behavior.
