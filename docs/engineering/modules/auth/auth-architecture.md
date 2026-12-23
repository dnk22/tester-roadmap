# Authentication architecture

<!-- docs-graph -->
```json
{
  "id": "AUTH-ARCHITECTURE",
  "kind": "specification"
}
```
<!-- /docs-graph -->

Current data/identity lifecycle follows [Data architecture](../../data/data-architecture.md); no auth-only legacy data boundary.

## 1. Scope and architecture

Use Supabase Auth with email/password and official @supabase/supabase-js browser SDK. Retain one Vercel project with main Production and dev Preview; use independent free Supabase DEV/PROD projects and local Supabase CLI/Docker for development when available. No custom server, SSR adapter, Edge Function or database table is necessary for this auth-only milestone. PostgreSQL, Data API and Edge Functions are approved architectural direction for later tasks. Keep learning content in Git. Practice data must be isolated from platform data in later specifications. Do not provision paid resources or use production data for tests.

Approved dependencies for this milestone: @supabase/supabase-js and zustand (shared auth UI state across independent Astro/React roots). Resolve compatible exact versions, audit, pin and commit lockfile. TanStack Query, IndexedDB/Dexie, local/remote learning repositories and user-data migration are approved direction but not installed or implemented yet. Prefer existing native forms/shared controls and TypeScript validation; no new form framework or general HTTP framework required. Use the existing coding conventions.

## 2. Configuration and security

- Create or reuse a DEV Supabase project only after checking existing project/account access and free quota; never duplicate projects. PROD project is a separate environment; provisioning/configuration may be prepared if access and free quota permit, but no public production auth release or production account testing in this milestone. If unable to access Supabase or Vercel settings, record precise blocker and request PO setup using secure dashboard instructions. Continue local/mock validation; do not claim live acceptance.
- Keep local Supabase config and reproducible instructions under supabase/; enable email/password signup, disable email confirmations (no SMTP), disable anonymous sign-ins, OAuth and OTP flows. Server minimum password length 8 or stronger with matching UI rules; preserve provider rate limits. No custom SMTP, password reset or email confirmation flow. Do not describe unverified email as verified ownership, even if provider internally auto-confirms it.
- Use `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_PUBLISHABLE_KEY` as documented in [Environment and configuration](../../../delivery/environment-configuration.md) and read by the [Astro config](../../../../website/astro.config.mjs). Preview uses DEV; Production uses PROD; never default missing Preview settings to PROD. Verify project reference and deployment environment. Only public publishable key in browser; no secret/service-role keys, DB password, management tokens or admin SDK in client, logs, Git or build artifacts. Do not ask PO to paste secrets into chat.
- SDK singleton instantiated in browser only; persistSession and autoRefreshToken via SDK. Do not store passwords or duplicate access/refresh tokens in Zustand, guest storage or custom localStorage. SDK-managed session storage is the explicit exception to the prohibition on manually storing credentials. Avoid raw HTML or unsafe injection; no secrets/session objects in console/error telemetry. A UI auth state is not authorization; any future protected backend operation must enforce verified identity/RLS.
- Auth remains optional: when env is absent, invalid or service unavailable, static site, search, theme and guest learning still work. Auth actions fail clearly and safely, no fake success. Standard CI/build must work without live credentials. No production secret fallback. Distinguish session initializing, guest, authenticated and transient error; do not turn temporary network failure into silent data loss or false login. SDK session restoration/refresh/subscription handles token lifecycle; no homegrown refresh loop.

## 3. Frontend implementation

Keep /login/ and /register/ existing AuthLayout, shared UI, responsive theme and VI/EN. Reuse existing markup or compose React within a feature island where necessary; no blanket rewrite. A browser-only core client and provider-specific auth service expose typed register, signIn, signOut, initialize/get current user and subscription operations. One shared auth store exposes minimal user view (id, email, displayName), status and safe errors, not passwords or tokens. Avoid circular dependencies or repeated subscriptions/client instances. Handle concurrent initialization, cross-tab sign-out, refresh and account switching; unsubscribe when appropriate.

Register fields: displayName (trim, required, <=80 characters), email (trim and validate), password (minimum 8, never trim/alter), confirmation (exact match). Use signUp with options.data.display_name; name is display-only user metadata, never authorization role. Do not create profiles table or duplicate auth.users. Successful registration with real session enters authenticated state and navigates to safe same-origin relative return path or homepage. Existing email fails safely; never silently sign in or import data from a duplicate signup. If provider configuration unexpectedly requires email confirmation or no session is returned, explain setup/error, do not fake success or wait for SMTP.

Login fields email/password, signInWithPassword; success redirects to safe internal return path or /. Restrict return path to same origin and avoid auth redirect loops/open redirects. Already authenticated user opening login/register returns home. Disable repeat submissions while pending, show loading and localized actionable errors for invalid credentials, duplicate signup, invalid input, network/rate limit, disabled/misconfigured auth. Avoid exposing provider internals or distinguishing nonexistent accounts unnecessarily; never log form values. Preserve existing password visibility and autocomplete. No native form submission to static route with credentials, including JS-disabled path.

Header: guest sign-in action; initializing neutral state; authenticated account dropdown using shared Dropdown or compatible React wrapper and same design tokens, showing display name/email and Logout only (no dead Profile/Settings links). Support keyboard, Escape, outside dismissal, focus, mobile width, light/dark and VI/EN. Logout uses SDK current-browser/session scope, clears in-memory account state after confirmed sign-out, returns home; if error show safe retry, do not falsely claim server revocation. Theme and locale unaffected. SDK auth changes must update all relevant roots, including after refresh or tab changes.
