# TesterLab — Backend Architecture decision v1.3

<!-- docs-graph -->
```json
{
  "id": "BACKEND-ARCHITECTURE",
  "kind": "specification"
}
```
<!-- /docs-graph -->

PO decision 2026-12-11. Architecture direction approved; BE-01 auth foundation is integrated; BE-02 User Data Foundation v1.2 is INTEGRATED. PO approved target-runtime finalization via BE-02.10 on 2026-12-12. Later milestones require detailed specs and explicit APPROVED task records.

- Supabase PostgreSQL, Auth, Data API and Edge Functions; retain Astro/Starlight/React static FE. Separate free DEV/PROD projects; local CLI/Docker. No paid service without PO approval.
- Learning content, questions, practice definitions and assets stay in Git/Content Collections. Backend stores account and learning activity, not duplicated curriculum. Stable content IDs independent of locale.
- Guest can learn without account, local persistence; no automatic anonymous Auth account. Keep preferences in localStorage; BE-02 uses IndexedDB/Dexie for learning records; no persistent Guest query cache. BE-02.10 supersedes legacy browser migration: disposable pre-release testerlab.guest.v1 is not migrated; remove the old writer and temporary activation gate.
- BE-02 user data uses narrow typed local/remote repositories, backend authoritative for account mode, bounded user-scoped cache/retry, Zustand for shared client state, TanStack Query for server state. No global duplication of server data. Exact physical PostgreSQL/IndexedDB schema, ERD, detailed API and security/migration contracts in five normative BE-02 v1.2 appendices. BE-02.1–.9 integrated; no PROD changes.
- BE-02 supersedes the old guest restore/import retry policy: one import on new registration, server-side atomic and idempotent, no FE retry even on failure, clear local after outcome (including transport ambiguity, read authoritative account state). Successful existing-account login never imports and clears old local data. Logout clears all learning data locally, server unchanged; keep preferences. Failed auth without session change preserves guest.
- Practice API and platform data isolated by schema, grants/RLS and scoped sandbox sessions with reset; no arbitrary SQL or high-risk/load testing against shared real user DB. Define contracts, security and retention in practice milestone.
- Auth first: email/password signup/login/logout, SDK session restoration/refresh, no SMTP or email verification/password reset now. Treat email ownership as unverified. Review production exposure before public signup; use the same product auth behavior at the same revision with valid environment configuration. BE-01 specification supersedes earlier proposals for email verification and simultaneous user-data implementation. BE-02 supersedes its temporary learning-data boundaries only.

- Environment parity: main is released PROD code, dev is the next integrated version; identical architecture/business logic at the same revision, independent backend projects and credentials. No speculative pre-release legacy compatibility. Preserve applied migration history and security; future real-user breaking changes require explicit approval.

- Content Architecture is a separate discussion/approval: Git/MDX/JSON now, future CMS provider, stable content ID and revision, versioned assessment contract. BE-02 uses a minimal validated demo registry, not official publication pipeline. No paid tier or billing in MVP; configurable history retention only.
