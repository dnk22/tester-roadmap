# AGENTS.md — TesterLab

## Mission and roles

Public Vietnamese Software Testing & Quality Engineering learning platform; skill-oriented curriculum target, from foundational knowledge to specialist testing. Product Owner approves scope and merge; ChatGPT prepares architecture/content specifications and reviews; Mít is primary implementation agent; Codex is support only when needed. Do not claim another agent ran work or invent test evidence.

## Read before changing

- [Roadmap Architecture v1.0](sources/01-roadmap-architecture.md) (historical implemented curriculum baseline)
- [CONTENT-ARCH working specification](sources/specifications/content-architecture.md) (DRAFT; provisional target taxonomy and rolling design decisions, no implementation authority)
- [Product Terminology](sources/specifications/content-architecture/product-terminology.md) (PO-approved learner-facing VI/EN wording; apply to authorized FE work)
- [Website Architecture](sources/website-architecture.md)
- [WEB-01 implementation specification](sources/web-01-implementation-spec.md)
- [WEB-02 implementation specification](sources/web-02-implementation-spec.md) (completed baseline)
- [Development workflow](engineering/development-workflow.md) (binding post-WEB-02 Git, CI and delivery rules)
- [Implementation status](engineering/implementation-status.md) (authoritative execution queue, read first on every scheduled check)
- [Mít — scheduled execution protocol](engineering/prompts/mit-scheduled-execution.md) (30-minute polling and deduplication rules)
- [Coding conventions](engineering/coding-conventions.md)
- [Backend Architecture](sources/backend-architecture.md)
- [BE-02 User Data Foundation](sources/specifications/be-02-user-data-foundation.md) (approved v1.2; .2–.9 authorized, preserve completed .1; read all five linked technical appendices)
- [Content authoring guide](engineering/content-authoring-guide.md)
- [Lesson Architecture](sources/specifications/content-architecture/lesson-architecture.md) (PO-approved CA-02.4; interleave examples/visuals/simulations with concepts, follow bilingual terminology convention; no authoring or implementation authority)
- [Interactive Content Architecture](sources/specifications/content-architecture/interactive-content-architecture.md) (PO-approved CA-02.5; minimal typed registry, local state, incremental simulator scope; no implementation authority)
- [Practice Architecture](sources/specifications/content-architecture/practice-architecture.md) (PO-approved CA-04 component-driven feature-first FE; canonical Git definitions, no universal builder; no implementation authority)
- [Content Versioning & Internationalization](sources/specifications/content-architecture/versioning-i18n.md) (PO-approved CA-06; semantic versioning, snapshot integrity, VI/EN shared identity and fallback; no implementation authority)
- [Content Publication Pipeline](sources/specifications/content-architecture/content-publication.md) (PO-approved CA-07; generated manifest, validated bank/registry sync, controlled release, no hosted mutation authority)
- [Question Bank & Assessment](sources/specifications/content-architecture/question-bank-assessment.md) (PO-approved CA-03 QB01–QB21; logical design only)
- [Media, References & PDF Resources](sources/specifications/content-architecture/media-references-pdf.md) (PO-approved CA-05; logical design only)
- Read the applicable milestone prompt under engineering/prompts/.

Approved scope and the latest applicable milestone specification govern implementation details. For post-WEB-02 work, the development workflow supersedes historical branch/delivery instructions in WEB-01/02 specifications and prompts. WEB-01 additions clarify prior content conventions (visual assets, references, PDF summary). Do not rewrite approved baseline files; flag conflicts or change proposals for review.

## Product architecture parity — PO decision 2026-12-12

Until real end-user/production data exists, implement the approved target architecture directly: no speculative backward compatibility, legacy runtime, dual write, migration of disposable development data, feature/branch/origin activation gates or alternate DEV-only business logic. Remove superseded code within the approved task scope. main holds released PROD code; dev holds the next integrated product version, intended to behave like the end-user product. At an identical revision, local/Preview/DEV/PROD share the same UI, business rules and runtime; environments may differ in backend endpoints, keys, data, protection and operational configuration. Missing valid backend config permits Guest, not a second legacy implementation. No PROD release or hosted destructive change is authorized by this rule. Once real user data or externally used contracts exist, any breaking change/data-loss policy requires explicit PO review. Keep applied database migration history, security and data integrity intact. See [BE-02.10](sources/specifications/be-02.10-data-runtime-finalization.md) for the approved replacement of the legacy browser migration scope.

## Architecture and repository

- Keep website/ independent, Astro + Starlight + React + TypeScript, pnpm, static output. Retain Astro + Starlight + React (PO-approved option A, 2026-12-11). Astro-first for content and layout; React islands at feature/workspace boundaries for complex interactive flows. Retain Starlight public APIs, content collections, search and theme; no migration or blanket UI rewrite. No global store, backend, auth, CMS, Tailwind or framework swap without approval. BE-01 authorizes Supabase SDK/Zustand; BE-02 additionally authorizes Dexie and TanStack Query within its approved scope.
- Root docs/ contains PDF deliverables only; sources/ holds approved specification/PDF source Markdown; engineering/ holds development guides and prompts. Starlight content/docs/ inside website/ is separate. Lesson web content is richer than its PDF summary; specification PDFs retain complete scope.
- Maintain one curriculum registry and one question bank. Stable IDs and validated references drive routes/navigation; no duplicate quiz data. Use demo fixtures clearly labeled; do not publish unapproved lessons.
- Use supported framework APIs, not private imports or patched node_modules. Prefer built-ins, small components and actual reuse over speculative abstractions.
- Only authorized sandbox/demo data. Never include real credentials, tokens, personal data or production-targeting exercises.

## Working agreement

1. Inspect remote main/dev and existing work; fetch latest dev, keep a clean working tree, and create the agreed feature/fix/content branch from dev. Only approved production hotfixes start from main. Do not reset or overwrite unrelated changes.
2. Read spec, confirm scope, inspect relevant skills/docs, verify package versions/compatibility. Implement in small coherent milestones, commit meaningful changes.
3. Keep Markdown/MDX, media assets, reference metadata and practice code in their intended directories. Follow content quality gate before publication.
4. Run required checks from website/ once scaffold exists: pnpm install --frozen-lockfile, pnpm check, pnpm format:check, pnpm build, plus validate:content/test when scripts exist. Run production preview and browser smoke for the scope. Never report a check passed without running it.
5. Update README/CHANGELOG as applicable; review final diff, lockfile, generated files and secrets. Push feature branch and create PR into dev. Merge into dev only with PO authorization (standing delegation may be explicit); require green checks and completed review. Never directly push feature work to main, force-push shared branches, merge a release into main or promote production without explicit PO approval.
6. Report in Vietnamese after each milestone: summary, versions if changed, validation evidence, limitations, SHA, PR URL, preview and deferred scope. If blocked, describe reproduction, options, recommended safe next action and ask PO when a material decision is needed; request Codex support only if needed.
7. Mít may execute successive approved milestones without a fresh prompt for each subphase. Proceed autonomously on in-scope implementation details, reuse, small UI refinements and bug fixes. Ask PO before changing architecture, adding dependencies, changing business rules/schema/API contracts beyond spec, large UX changes, scope, security/privacy or cost. Do not assume approval or implement unapproved work; continue independent approved tasks when possible.

## Current scope

WEB-01 and WEB-02 (including .12/.13) are merged into main; post-WEB-02 development uses dev. BE-01 Backend Foundation & Authentication is INTEGRATED; BE-02 User Data Foundation v1.2 is INTEGRATED; BE-02-CI and BE-02.10 are separately scoped follow-ups, subject to the execution queue and dependency evidence. Existing static UI, shared controls, VI/EN UI preference, local guest progress and demos form the baseline. Supabase is the approved backend provider. BE-02 authorizes user-data persistence, scoped DB/API, Dexie, TanStack Query, one-shot guest import, cleanup on successful login/register/logout, and representative demos only. BE-02 design baseline supersedes BE-01 temporary learning data behavior when the applicable checkpoint is authorized; do not reopen BE-01. BE-02.1–.9 completed; do not reopen them. BE-02.10 supersedes only legacy browser migration and temporary activation requirements. Physical PostgreSQL/IndexedDB schema, ERD, API and security appendices are binding; no unilateral schema changes. Local tests and architect schema/security review before DEV migration. No PROD changes. Content Architecture v0.16 records the PO-agreed provisional 15 Knowledge Domains, replacing the career-level-first curriculum direction. CA-03–07 logical designs are agreed; physical contracts remain OPEN. CA-08 pending. Read the working spec and linked documents before resuming design; record agreed decisions incrementally. Existing code/content stays unchanged until explicit implementation approval. Content Architecture, official assessment publication, CMS, full learning/review/practice engines and practice sandbox APIs remain DRAFT. Live DEV Auth and isolated Preview verified in BE-02; stable DEV acceptance belongs to BE-02.10. No reason to repeat BE-01. PO 2026-12-12: Newbie and Foundation first, incremental module-sized delivery. The former global Web Core acceptance gate is superseded: explicitly approved slices may include official authoring and required Learn/Review/Practice capabilities together, with slice acceptance before publication and separate PO release authority. Defer detailed work on other domains; follow CONTENT-ARCH section 4A. No implementation authorization inferred from design agreement. Preserve Astro-first static architecture unless a subsequent approved spec changes it. No screenshot requirement. Root PDF workflows are managed separately; sync generated main commits back to dev as described in the development workflow. No empty placeholders or unrelated refactors.

## Shared UI and internationalization (WEB-02.13)

- Check components/ui before implementing a new control. Shared UI must not import feature code. Keep tokens in styles/tokens.css, reusable primitives in styles/ui.css, framework/global rules in foundation.css, and feature layout in scoped CSS. Do not hardcode theme colors in feature components.
- Astro-first for content; React islands may contain a complete interactive feature with shared local state. Reuse the same CSS and tokens; create React UI wrappers only for concrete needs. Do not create duplicate design systems or speculative wrappers. Use semantic HTML, accessible labels, keyboard and focus management, pointer for interactive controls, and reduced motion. Prefer existing dependencies.
- Localize application UI through typed i18n message keys and follow Product Terminology. No internal taxonomy labels, technical IDs, raw errors, unfinished features or development fixtures in published learner UI. Apply publication rules uniformly across environments; no new unapproved implementation. Preserve stable IDs and guest learning data on language changes. Do not claim untranslated lessons/questions are English. Use explicit Vietnamese fallback. Maintain Starlight search and theme behavior.

## Scheduled execution and task identity

Read the implementation status and scheduled execution protocol from latest origin/dev every 30-minute check. A changed commit, spec file or PDF is not an implementation authorization. Only an explicit APPROVED task ID + approved revision with integrated dependencies is eligible; claim it before coding. Reconcile existing branches, PRs, checkpoints and merged evidence before taking work. Resume the same task/branch rather than create duplicates. Do not reimplement INTEGRATED/RELEASED work; approved follow-ups use a new task ID. Never auto-retry a BLOCKED task without a recorded resolution or approval. No new eligible work means no code, commit, build, deployment or repeated notification. Narrow metadata-only execution-state updates on dev are allowed under the protocol; ordinary implementation changes still require feature PRs. Do not self-approve specifications or infer merge authorization from a task's APPROVED state.
