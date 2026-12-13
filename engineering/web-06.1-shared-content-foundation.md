# WEB-06.1 — Shared Content & Database Foundation

Scope: AUD-01 bounded v1.0 (SF01–SF12), approval commit `17be5f721a8d60951d8f0d1c51c3c9d2ca487bfe`. This checkpoint prepares source and schema; the deployed site and database still use the BE-02 legacy runtime. Do not apply this migration to hosted DEV or PROD.

## Manifest

The explicit JSON bundle contains `content`, `assessments` and `practices` arrays of `{source, data}`. The adapter uses the existing VI/EN validator, designated assessment defaults and versioned practice allowlist. Nothing scans the legacy collections, loads exercise components, reads a Question Bank or connects to a database.

From `website/` after frozen install:

```sh
node scripts/content/generate-manifest.mjs \
  --input tests/fixtures/content-manifest/bundle.json \
  --source-revision "$(git rev-parse HEAD)"
node --test tests/content-manifest.test.ts
```

The output at `test-results/content-manifest/manifest.json` is ignored and never served. Missing or mismatched Git provenance fails. Manifest v1 hashes only the canonical semantic payload, using UTF-8 SHA-256, code-unit ordering for object keys, explicit row/scope ordering and set ordering for related lessons. Config arrays keep their original meaning. Effective module count must fit 200. Full Question Bank constructibility is deferred. One shared semantic version constraint aligns lesson, quiz and practice with positive PostgreSQL int4; it does not cap presentation order/duration or change legacy string-version storage.

## Database preparation

The forward migration adds six relational tables in `platform` and an empty singleton state table in `private`. It grants no access to clients or prior writer roles and adds no API surface. All seven have RLS and no policies. An owner-only invoker checks a complete candidate's ancestry, same-module practice relationships and designated assessment coverage after staged writes; no row trigger or hosted importer is introduced. No new practice config size policy is chosen in this checkpoint.

`private.lock_content_publication_shared()` and `private.lock_content_publication_exclusive()` are transaction-scoped invokers, using the reserved two-int key `(1414283586, 1)`, separate from legacy bigint UID locks. Future callers must acquire the publication lock before any UID lock and never hold it across network calls. F08 is not closed: integrating all callers and coordinated publication tests are later work.

```sh
# Repository root; the script creates and cleans a disposable local stack.
bash supabase/ci/run-database-ci.sh
```

Database CI verifies the immutable eleven BE-02 migration checksums, all ledger entries, prior pgTAP tests, new constraints/ACL assertions, two independent PostgreSQL sessions for the lock, and Advisors. No actual registry is seeded, no legacy verifier or SQL migration is rewritten, and no existing caller participates in the new lock yet.
