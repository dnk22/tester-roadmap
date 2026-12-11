# TesterLab — Backend Architecture decision v1.0

PO decision 2026-12-11. Architecture direction approved; only BE-01 auth foundation is executable per Implementation Status. Later milestones require detailed specs and explicit APPROVED task records.

- Supabase PostgreSQL, Auth, Data API and Edge Functions; retain Astro/Starlight/React static FE. Separate free DEV/PROD projects; local CLI/Docker. No paid service without PO approval.
- Learning content, questions, practice definitions and assets stay in Git/Content Collections. Backend stores account and learning activity, not duplicated curriculum. Stable content IDs independent of locale.
- Guest can learn without account, local persistence; no automatic anonymous Auth account. Keep preferences in localStorage; future IndexedDB/Dexie for learning records and migration from testerlab.guest.v1. Do not implement that migration in BE-01.
- Future user data uses narrow typed local/remote repositories, backend authoritative for account mode, bounded user-scoped cache/retry, Zustand for shared client state, TanStack Query for server state. No global duplication of server data. Tables and contracts subject to later detailed spec.
- Future guest import only on new-account registration, idempotent and bound to that account; existing-account login never imports; preserve independent guest history on logout; clear only successfully imported data. Until that feature is ready, BE-01 must preserve guest data and not claim synced progress.
- Practice API and platform data isolated by schema, grants/RLS and scoped sandbox sessions with reset; no arbitrary SQL or high-risk/load testing against shared real user DB. Define contracts, security and retention in practice milestone.
- Auth first: email/password signup/login/logout, SDK session restoration/refresh, no SMTP or email verification/password reset now. Treat email ownership as unverified. Review production exposure before public signup. BE-01 specification supersedes earlier proposals for email verification and simultaneous user-data implementation.
