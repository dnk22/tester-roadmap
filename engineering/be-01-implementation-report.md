# BE-01 — Backend Foundation & Authentication

Spec v1.0, approved blob `08a34a303fb60e7081fb72283bc31a5b6f63273f`. Branch `feat/be-01-auth-foundation`, target `dev`. Code ready for review; live Supabase and Product Owner acceptance remain open. Not authorized for merge or release.

## Implementation

- Optional Supabase browser client, typed Auth service and minimal Zustand view of the session. Supabase SDK manages storage, refresh, and cross-tab events; the app never copies passwords or tokens. Invalid configuration is rejected before bundling. Sign-up cannot submit on a Vercel Production build; keep provider-side Production signup disabled too.
- Existing Astro login/register and account menu use shared controls, theme and VI/EN. There is no native credential submission without JavaScript. Redirect handling accepts only a safe internal path; an authenticated visitor to an auth page returns home.
- Scoped logout supports the SDK's distinction between clearing the browser session and server-side refresh-token revocation. If the SDK confirms local logout but revocation fails, show that distinction; do not store tokens to retry revocation. An error before local logout leaves the session view in place and allows retry.
- Guest history is unchanged and restored on logout. Signed-in Learn/Review/Practice work without writing to guest history or attributing it to a user. No data migration, user tables, progress sync or official curriculum changes.

## Versions

Node `24.24.0`, pnpm `11.29.1`, unchanged Astro `7.5.0` and React `19.3.1`. Exact new dependencies: `@supabase/supabase-js 2.120.0` (Node ≥22, optional OpenTelemetry peer) and `zustand 5.1.0` (React ≥18, optional peers only for unused integrations). Existing pinned dependencies and resolutions retained. The production dependency audit reported three moderate advisories on inherited `css-what 7.0.0` via the Astro/SVGO graph, none in the two added packages; remediation is outside this approved change.

## Verified locally

| Gate | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Pass. |
| `pnpm check`, `pnpm format:check`, `pnpm validate:content` | Pass; 0 TypeScript errors/warnings/hints. |
| `pnpm test` | 25/25 pass, including nine auth validation, routing, error, and state tests. |
| `pnpm build` without auth environment | Pass; 14 static HTML pages, 262 local links/assets checked, Pagefind index built. Existing no-site sitemap warning unchanged. A separate build given a fake invalid secret verified that its sentinel was absent from all static output. |
| `pnpm preview` + `pnpm smoke` | Chromium 158, desktop 1440 px, mobile 390 px and narrow 320 px: navigation, demos and hydration, theme/locale, guest progress; no-JS lesson reading and disabled credential controls passed. |
| `SMOKE_AUTH_MODE=mock pnpm smoke:auth` | Built static site + actual browser SDK with an intercepted **mock transport**, not a live service: signup, duplicate, bad password, missing signup session, safe navigation, SDK refresh with an expired fixture, login/logout, logout revocation error, two accounts/tabs, keyboard, and no guest writes while signed in. |
| `git diff --check` and final scope review | Pass. |

## Open acceptance gates

- Live SDK ↔ Auth service evidence is **not** verified. Cloud has no Docker; a disposable Supabase CLI 3.6.0 native stack could not start because the supervisor failed to resolve/download the database artifact. The hosted dashboard requires an authenticated connection. No real users were created and no Production service was configured, tested or deployed.
- Connect or configure a separate Supabase DEV project, check free quota and Preview-only environment scope, and run real signup, login, logout, duplicate, refresh and multi-tab checks with disposable accounts. Follow the [setup instructions](be-01-auth-setup.md). Architect auth/security review and Product Owner Preview acceptance are required before any dev merge.
- Deferred: custom SMTP, email verification/recovery, user learning persistence and sync, guest import, practice APIs and database tables, BE-02, Production.
