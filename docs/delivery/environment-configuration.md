# Environment and configuration

<!-- docs-graph -->
```json
{
  "id": "DELIVERY-ENVIRONMENT",
  "kind": "standard"
}
```
<!-- /docs-graph -->
## Local and hosted frontend configuration

Use the committed Supabase CLI config and Docker for isolated local development (`supabase start`, never link to hosted). In `website/.env.local` set `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the matching local project API URL and publishable key. Vercel process env overrides local files. Never use secret/service-role keys or DB passwords in frontend. Missing/invalid config permits static Guest reading and IndexedDB, not Account operations or invented logout. Use the same runtime across environments; only target configuration and approved draft visibility differ. For tests use disposable stack/authorized identities and applicable current package smoke commands; clean up only newly created fixture data.

Vercel project tester-lab: Astro root website, pinned Node/pnpm, frozen install, build dist. DEV branch Preview and PROD main use distinct backend projects and environment variables. Confirm provider project/alias/deployment and target separately. Auth configuration requires owner authorization: email/password, minimum password policy and provider settings per approved security spec; DEV test identities controlled by testers, no PROD testing, no public signup/security relaxation without approval. Protection and noindex are distinct; verify actual Preview access controls before sharing. No secret values in chat.

## Publication credentials

- Use distinct ignored `website/.env.publication.dev.local` and `website/.env.publication.prod.local` files. See the [Publication runbook](publication/publication-runbook.md) for setup and the [environment loader](../../website/scripts/content/publication-env.mjs) for the exact variable allowlist. The loader reads only the selected target's variables with Node's native env parser, without mutating global process environment or exposing values. Explicit process environment overrides the same target's file (maintain existing CI credentials); missing file is allowed. Local disposable mode never reads hosted files.
- Coordinated `content:publish` supports `--target prod`, the same mandatory read-only dry-run and matching reviewed plan fingerprint, no default target. DEV must be the clean exact trusted merged dev ref, PROD the clean exact trusted merged main ref (detached exact commit permitted). Read canonical committed inputs, recheck source before apply. Preserve dev's exact project/region and existing TLS/role/port constraints.
- PROD requires separately configured, verified Supabase project reference distinct from DEV; match the Session Pooler URL role `postgres.<project-ref>`, explicitly configured provider hostname, port 5432, database, CA/TLS verify-full and IPv4. Bind the plan fingerprint to the PROD project ref; never infer a project from DEV config. Existing compatible migration/RPC/role contract, read-only snapshot/dry-run, writer lock and atomic apply/post-verification are unchanged. Missing or mismatched configuration fails before DB access. Actual PROD configuration and acceptance must be verified.
- Keep question-only command DEV/local scope, using the same DEV env loader; keep existing workflow behavior. No automated PROD workflow or implicit migration, secret change, promotion or release authority. Use only the supported coordinated publication lanes; initial empty PROD requires separate approved initialization and release plan, and multi-module/drifting plans fail closed.
- Before future PROD apply require separate explicit PO release/target approval, approved initialized independent database and deployed-compatible release/cutover, exact main CI, reviewed scope/fingerprint, single authorized operator and existing release safeguards.
- Verify target-specific file isolation/precedence and secret redaction, missing/wrong/cross-target project/host/role/port/CA, main vs dev exact source guards, project-bound fingerprints and existing disposable DB and Website/Database CI. No author merge.

## Content visibility

- Canonical authoring validation and stable route ownership remain identical in every environment. Local `pnpm dev` and exact Vercel Preview deployment of Git branch dev may display draft and published learning/practice content with visible draft notice; archived remains invisible, including archived ancestry or related lesson. Ordinary local static build, CI, unknown/feature deployment, main and Vercel Production remain published-only. Fail closed for incomplete hosted metadata, non-dev branches or production target. No client toggle or public env override. DEV hosting protection must be verified before merging content; no claim of SSO from build metadata.
- Visibility is independent of release/activation. Draft learning routes never emit progress/bookmark/open markers or mount designated quiz. A missing assessment is honestly unavailable, no fake bank. Quiz scopes, runtime catalog, learning resume paths, account/guest counts and DB contracts remain published-only; no archived/draft IDs admitted. Draft Practice may render actual code-owned engine in ephemeral standalone mode without persistent lifecycle or artifact-save callback, no attempt/bookmark/grading persistence; display clear notice. No new database changes. DEV artifacts may contain draft teaching bodies intentionally, not private answer keys; draft pages noindex and excluded from Pagefind. Production output excludes all draft routes/bodies/metadata/assets as before.
