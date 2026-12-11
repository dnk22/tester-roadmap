# BE-01 — Backend Foundation & Authentication

Spec v1.0, approved blob `08a34a303fb60e7081fb72283bc31a5b6f63273f`. Branch `feat/be-01-auth-foundation`, target `dev`. Not authorized for merge or release.

## Implementation checkpoint

- Optional Supabase browser client, typed Auth service, minimal shared Zustand session view. SDK manages persistence and refresh. No app token/password persistence, SSR, service key or business table.
- Astro auth pages and header reuse controls, theme and localized labels. Guest-only local data remains unchanged across login/logout; account progress is not saved.
- Node `24.24.0`, pnpm `11.29.1`, unchanged Astro `7.5.0` / React `19.3.1`. Exact new dependencies: `@supabase/supabase-js 2.120.0` (Node ≥22, optional OpenTelemetry peer) and `zustand 5.1.0` (React ≥18, optional non-applicable peers). Existing lockfile versions retained.
- First validation: frozen install, Astro check (0 errors/warnings/hints), formatting, content schema/relationships, 25 unit tests and static build (14 pages, 262 local links/assets) passed. No configured-service verification at this checkpoint.
- Next: production-preview browser smoke with no config and mocked SDK transport, attempt isolated live/local acceptance, publish one PR, verify CI and Preview. Architect auth/security review and PO Preview acceptance are required.

See [Auth setup](be-01-auth-setup.md). No user data storage, email verification, recovery, OTP, production deployment or BE-02 changes.
