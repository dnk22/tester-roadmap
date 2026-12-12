# WEB-05.4 — Representative Practice Features

Approved WEB-05 v1.1, immutable blob `7ab2610dfbe1efccb3b78d7225f2d7c5701b8953`, section 10. Three reusable code-owned, version-1 entries are registered through the existing allowlist. Their validators do not load the React modules. Definitions remain technical fixtures only, not canonical module content.

| Feature | Layout and method | Implemented behavior |
| --- | --- | --- |
| System Observation | Standard, unassessed | Manual CPU/RAM/storage/OS checklist, explicit completion, optional bounded note draft callback. No device fingerprint, hardware API or sensitive fields. |
| Boundary Value Simulator | Standard, automatic | Inclusive integer range, exact 3-value BVA set with overlap deduplication, deterministic missing/extra feedback, alternate safe ranges. Completion records finishing a valid attempt; assessment independently reports pass/fail. |
| Registration Sandbox + Bug Report | Split, self-assessment | Synthetic alias/age only. Compare requirements against two reproducible functional differences, write expected versus actual and steps, hand off a structurally validated bug report draft, explicitly acknowledge the rubric. This is not a quality certificate. |

Each instance owns ephemeral interaction state. Locale changes preserve compatible state; reset affects only the current local instance. The parent uses stable practice/definition/engine identity for workspace lifetime. Artifact callbacks receive a draft in the existing BE-02 shape and imply no write. The synthetic registration feature does not create accounts, ask for credentials or contact a network service. No DB, IndexedDB or RPC changes.

From `website/`, run the standard frozen install/check/format/content sync/test/build and production preview smoke from WEB-05.3. For the isolated fixture suite:

```sh
pnpm build --config tests/fixtures/practice/astro.config.mjs
pnpm preview --config tests/fixtures/practice/astro.config.mjs --port 4387
# In another terminal (set SMOKE_CHROMIUM to an installed Chromium if needed):
node tests/fixtures/practice/smoke.mjs
node tests/fixtures/practice/smoke-representative.mjs
pnpm exec astro preview stop
```

The main build imports none of the fixture definitions or routes. WEB-05.5 and later checkpoints own compatible drafts across reload, real confirmed writes, authoritative Account grading, official routes and deployment integration. Do not deploy from the fixture config.
