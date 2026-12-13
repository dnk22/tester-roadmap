# WEB-06.2 — Data Core v2 preparation

Bounded approval: AUD-02 v1.0, DC01–DC17, commit `79ac05019945b8cb3c413e55d29cb3a6a73d598c`. These modules are not active. DEV/PROD retain BE-02's Dexie v1 and RPCs; no network sender, importer, publication, cleanup, DB migration or dependency is introduced.

- `dataDatabaseV2.ts` stages version 2 on the same `testerlab-data` connection. It reuses the immutable v1 declaration: add `guestModuleQuizPasses` and remove `legacyMigrationEvidence`, leaving the other 14 stores and indexes intact. Upgrade preserves verified compatible guest rows and ownership, rejects unresolved/invalid ownership or incompatible rows/pending/drafts/receipts with category counts, rotates generation and invalidates obsolete cache atomically. An explicit canonical ID inventory is required to carry forward content-dependent rows. No demo ID conversion or live data disposal.
- The present v1 class explicitly refuses a newer physical DB on open. Testing showed Dexie can otherwise reopen a newer database after versionchange. That guard does not change v1 metadata, keys, wire contracts or provider. Previously served assets still require the coordinated old-tab gate in WEB-06.4; this PR does not authorize activation.
- Target-only strict quiz/attempt/draft DTOs, numeric version boundaries, applicable progress rules, nullable compact history display, cache family/revision keys and fenced queue admission are prepared. Account queue submits an immutable approved payload (not an owner or score), and only a matching Quiz draft freezes in the caller's transaction. Practice uses immutable queued submission data; editor integration and confirmed-response reconciliation are deferred. No new worker or identity manager.
- Import preparation validates only the nine business arrays and converts epoch milliseconds to UTC. It measures actual UTF-8 RPC bytes (fixed UUID and URL-safe proof width) separately from the approximate PostgreSQL `jsonb::text` size, including separator spaces and decimal expansion. Compaction removes only oldest answer snapshots (time/ID/position order); attempt records, selections, results and durable module passes are retained. It never edits live data, never queues an import, and requires a fresh, owner/generation/snapshot-bound consent key after compaction. The SQL/provider boundary remains a required WEB-06.3 gate.
- F09/F10/F11 remain deferred for their named integration and final acceptance gates. No extra database, global store or target schema switch.

## Repeatable local checks

From `website/` with the pinned toolchain:

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm format:check
pnpm validate:content
pnpm test
pnpm build
pnpm smoke:data-schema
pnpm build --config tests/fixtures/data-core-v2/astro.config.mjs
# Serve the isolated output only on loopback:
python3 -m http.server 4391 --bind 127.0.0.1 --directory test-results/data-core-v2-dist
# Separate terminal:
node tests/fixtures/data-core-v2/smoke.mjs
```

Set `SMOKE_CHROMIUM` when using an installed Chromium. Do not publish the fixture output. The existing `pnpm smoke` on normal preview verifies site regression. Ordinary CI still runs Website CI and Database CI, with the same 12 migrations and no hosted apply.
