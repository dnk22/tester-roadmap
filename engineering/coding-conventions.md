# Engineering — Coding Conventions v1.8

## 1. Design principles

Content-first, convention over configuration, progressive enhancement and single source of truth. Keep the site usable for reading before client JS loads. Reuse Starlight's public extension points and native HTML first. Only add an abstraction if it solves a real in-scope need. A new dependency requires PO approval; note tradeoffs in the PR.

### Target architecture and environment parity (PO approved 2026-12-12)

Build the target product directly, not separate DEV and PROD products. main is the released version, dev the next integrated version. At the same revision use identical runtime, UI, business rules and contracts across environments; isolate endpoints, credentials, data and operational settings through configuration. No branch/origin activation gates, legacy fallback, compatibility adapters, dual writes or migrations for disposable pre-release browser data unless explicitly approved. Remove obsolete paths within scope. Do not interpret this as permission to rewrite applied database migrations, weaken security, discard current account data or deploy PROD. If real users or external consumers are introduced, material breaking changes and data-loss decisions require separate PO approval. BE-02.10 supersedes the old legacy browser migration and isolated acceptance gate only.

## 2. Runtime, dependencies and commands

Node.js 24 LTS, pnpm pinned consistently in packageManager and CI, Astro/Starlight/React stable compatible releases. Resolve and audit registry versions, engines and peers; record exact selected versions. Commit lockfile; frozen install required in CI. Do not suppress conflicts with overrides or disable type checking just to pass.

From website/: pnpm dev, pnpm check, pnpm build, pnpm preview, pnpm format, pnpm format:check. Run pnpm validate:content and pnpm test; document command and CI use. Use Prettier and prettier-plugin-astro, no repo-wide reformat of approved documents.

## 3. Code structure

| Item | Convention |
|---|---|
| Astro/React components | PascalCase.astro / PascalCase.tsx |
| Custom hooks | useSomething.ts |
| Utility files | camelCase.ts |
| Constants | UPPER_SNAKE_CASE where appropriate |
| Content/routes/assets | kebab-case |
| Types | PascalCase; infer from schema where useful |
| Imports | Clear relative or configured alias; avoid cyclic dependencies |

Use strict TS and narrow types; no unvalidated any, non-null assertion or unsafe casts as shortcuts. Handle empty, invalid and missing data explicitly. Prefer pure functions for logic, local state for interactive islands, semantic CSS variables. Extract utilities/hooks when behavior is reused or meaningfully complex; avoid arbitrary line-count rules and empty folder scaffolds.

Astro shell and static content must not import business logic from specific labs. React islands own input/state/feedback; pure calculation/validation helpers can be shared. Layout, learning, quiz and practice components have distinct responsibilities. Use clear props, stable keys, deterministic reset, accessible labels, visible focus and keyboard interaction. Do not manually store passwords or duplicate auth tokens in browser storage; the approved provider SDK may manage its own session persistence. Avoid dangerouslySetInnerHTML and arbitrary unsanitized HTML.

## 4. Content integration

Stable level/phase/lesson/question/practice IDs; validate references and unique paths. Use metadata to build sidebar and cross-links, not hand-maintained parallel lists. Use one Question Bank for Learn/Review; demo data labeled. Practice component keys resolve via registry, not arbitrary runtime import of user input. Follow [CA-04 Practice Architecture](../sources/specifications/content-architecture/practice-architecture.md): colocate exercise feature UI/model/tests by simulator/sandbox/editor/project; one canonical Git definition, shared code only for actual reuse, no universal builder. Account assessment independently validated by backend; no new implementation scope authorized. No arbitrary third-party requests for demos; BE-02 authorizes platform persistence for demo account activities only, not a practice sandbox backend. Content validation errors name the offending ID/file and reason.

Starlight docs schema must accommodate non-lesson pages, not require lesson metadata everywhere. Use public API compatible with installed version. Images in src/assets/learning/ grouped by phase/lesson. Generated PDF copy in website/public/documents/ ignored when WEB-03 implements it; root docs PDFs remain tracked.

## 5. UI and accessibility

Use Website Architecture v1.1 and WEB-02 layout targets with the superseding [System Color Foundation v1.0](../sources/specifications/ui-color-foundation.md) and [Lesson Content Design System v1.2](../sources/specifications/content-architecture/lesson-content-design-system.md). Orange accent, neutral surfaces, light/dark/system, semantic state colors with icon/text. WEB-01/02 establish the current UI foundation; preserve shared primitives and validated behaviors during later milestones. Native controls, semantic landmarks, descriptive links, reduced motion and responsive sizing. Verify no page-wide horizontal overflow; scroll wide code/table/workspaces locally. Do not claim WCAG conformance without evidence.

## 6. Testing and CI

Test pure data transforms, schema validation, route/relationship helpers where applicable. Include failure paths (duplicate ID, dangling reference, invalid answer). Scope checks to actual implementation; full quiz/lab behavior test suite belongs to corresponding milestone. Use clean frozen install, typecheck, formatting, content validation, tests and static build in CI for PRs targeting main/dev and pushes to either long-lived branch. Browser smoke remains required for affected milestones and release acceptance; it is not a new always-on CI gate in this setup. Production preview smoke: direct routes, refresh, nav/sidebar, hydration, reset and basic responsive view. Record exact commands/results and any not-run gate. Tests must assert behavior; do not weaken them to get green.

## 7. Git and PR

After WEB-02, main is the production/release branch and dev is the integration/preview branch. Start feat/<milestone>-<scope>, fix/<scope> and content/phase-XX branches from latest dev; open PRs to dev. Release through an explicitly approved dev-to-main PR; never release incomplete features merely because a lesson is ready. Approved emergency hotfixes start from main and are synchronized back to dev. Use Conventional Commits; never force-push shared branches or merge without authorization. Keep diffs scoped, lockfile tracked, generated outputs/caches excluded. Never commit secrets. Update README/CHANGELOG where applicable. PR describes scope, architectural decisions, validation, blockers and deferred work. Reviewer checks acceptance criteria, not only whether build is green. Follow [Development Workflow](development-workflow.md) for exact CI, Vercel, release and escalation policy.

## 8. Shared UI and locale conventions

UI primitives live in components/ui; layout and feature components compose them. Reuse first; no feature dependencies from UI primitives. Astro-first, shared CSS classes for React; extract only with actual reuse. Use design tokens, native controls, keyboard/focus, visible states and reduced motion. Separate styles/tokens.css, foundation.css and ui.css. Use typed i18n messages for UI labels and feedback; follow [Product Terminology](../sources/specifications/content-architecture/product-terminology.md) in all learner-facing UI, with descriptive localized titles and no raw implementation errors, technical IDs, development fixtures or unfinished features in published content; locale preference is independent of guest data. Vietnamese content fallback is explicit; no duplicate curriculum IDs. Do not fork Starlight theme or search.

## 9. FE architecture decision — retain Astro + Starlight + React

PO approved option A on 2026-12-11. Keep existing Astro static rendering, Starlight public extension points, MD/MDX collections, Pagefind, route metadata and theme. No framework migration or speculative refactor is authorized. Astro owns content/layout; React owns interactive feature/workspace state. Use one coherent React root for a quiz or complex practice workspace when controls need shared state; avoid splitting tightly coupled controls into independent islands. React Context is scoped to its root; cross-island auth/progress/state and server-state libraries require a separately approved application/data architecture. Prefer local state and pure TypeScript services; no new global store or dependency by this decision alone. Reuse shared CSS/tokens; add React UI wrappers only for real usage, not wholesale duplication. Keep learning content and stable IDs independent of UI and backend. Preserve guest data, accessibility, no-JS reading, and existing validation gates. BE-01 auth foundation and BE-02 user-data persistence are approved; full content/engine and practice sandbox integration remain DRAFT.

## 10. Authentication foundation (BE-01)

Use the official Supabase browser SDK singleton and a minimal Zustand auth state shared across roots. Provider SDK owns session persistence and refresh. Store no passwords/tokens in application state, guest data or logs. Use public publishable key only; isolate DEV/PROD; optional auth must not block static/guest access. Maintain existing UI, validation, locale, theme and accessibility. No custom SMTP, OTP, verification emails, password recovery or user learning persistence in BE-01. Follow the approved milestone for auth guards and temporary data boundaries. BE-02 supersedes BE-01 temporary guest-data behavior and authorizes TanStack Query and Dexie. Follow BE-02 for learning-data lifecycle.

## 11. User Data Foundation (BE-02)

Use narrow domain repository interfaces, shared hooks/services and resolved auth/data context; local Dexie and remote Supabase implementations, no per-component Guest/Account branching. Guest IndexedDB is authoritative; no persistent guest query cache. Account PostgreSQL is authoritative; one browser QueryClient per document, UID-scoped selected persistent cache, bounded pending writes and idempotent server operations. Zustand only for application state. Do not duplicate data in stores. Never write guest while auth is unresolved. Fence obsolete requests, partition data by identity, clear all local learning data on successful login/register/logout, keep browser preferences. Register import one shot even if failure, no pending/retry import, no existing-account merge. Backend owns status/score, transactions, RLS/grants and validation; Lesson Quiz >=50% completion, no manual reset. No GET side effects. Keep stable IDs/revision independent of content provider; demo fixtures only until Content Architecture approved. Central retention (100 quiz/50 practice, 100 recent activity display), preserve aggregates/artifacts and deduplication. No billing, CMS, full engines or official curriculum in BE-02. Follow detailed [BE-02 specification](../sources/specifications/be-02-user-data-foundation.md).

## 12. BE-02 physical database and API contracts

Follow the five normative v1.2 appendices linked from BE-02 spec. PostgreSQL snake_case, TEXT+CHECK, UUID, UTC, named constraints; no unilateral table/column/type/default/key/index or API signature changes. IndexedDB testerlab-data v1 exact 15 stores; shared DTO/repository mapping. Explicit api schema grants, owner RLS, security-invoker reads, least-privilege private write functions, per-user transaction lock and compact idempotency receipts, one-shot signup proof. Separate database CI, reproducible versioned migrations, local validation and architect review before verified DEV apply; no hosted reset or PROD. BE-02.1–.9 are integrated; follow separate approved follow-ups, including BE-02.10 for runtime finalization. No full engines/CMS.

## 13. Shared Dropdown and Select conventions (PO approved 2026-12-15 ICT)
Follow [Shared Dropdown & Select Architecture v1.0](../sources/specifications/shared-dropdown-select-architecture.md) DS-01–12. Component First: existing Astro Dropdown is action/navigation; shared controlled React Select is custom value selection. Shared CSS/tokens and compatible utilities, no feature-local duplicate popups, no UI primitive importing feature code. Use accessible select-only combobox/listbox semantics, keyboard/focus, adaptive placement, disabled/empty states and mobile touch/overlay testing. Native radio/checkbox/button and untouched native selects remain valid; for authorized new/redesigned product custom selects the shared core is mandatory. No blanket migration, dependency addition or scope expansion. The specific DS rules supersede generic native-first wording for custom value selection only.
