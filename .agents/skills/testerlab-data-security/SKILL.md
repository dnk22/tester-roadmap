---
name: testerlab-data-security
description: Audit authorized Supabase, Postgres, RLS, IndexedDB, Auth, grading, identity and publication changes.
---

# testerlab-data-security

Read [AGENTS](../../../AGENTS.md), [Data Architecture (ENG-04)](../../../docs/engineering/data/data-architecture.md), and the applicable [Database Security](../../../docs/engineering/data/database-security.md), [Database Schema](../../../docs/engineering/data/database-schema.md), [API Contract](../../../docs/engineering/data/api-contract.md) or [IndexedDB Schema](../../../docs/engineering/data/indexeddb-schema.md). Consult the exact approved spec and applicable historical BE-02 baseline only for task-specific evidence. Confirm task authorization and environment.
- Map Guest IndexedDB vs Account server truth, identity fences, logout/import and scoped invalidation. No duplicated persistence.
- Check schema/API/DTO parity, immutable migrations, transaction atomicity, idempotency, RLS/grants, least privilege and private function search path. Never expose secrets or answer keys before grading.
- Preserve server grading/progress, verify interrupted writes, retries, stale reads and cross-owner access. No speculative compatibility or data-loss change.
- Use current local disposable stack and database CI/pgTAP scripts as applicable. No hosted reset, direct imports, RLS bypass or deploy without explicit authorization.
- Report exact SHA, target, actual tests, risks and local vs hosted evidence. Material security/contract/cost changes require PO approval.
References: https://supabase.com/docs and https://www.postgresql.org/docs/.
