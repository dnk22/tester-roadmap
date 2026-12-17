# CA-07 — Content Publication Pipeline v0.2

<!-- docs-graph -->
```json
{
  "id": "CONTENT-PUBLICATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Date: 2026-12-12. PO approved PUB01–PUB20. Logical publication policy only; CONTENT-ARCH remains DRAFT for execution. See CA-02/03/04/05/06 and [Development Workflow](../workflows/development/development-workflow.md). No implementation, hosted database mutation, official authoring or release authority.

## Sources and generated manifest

Git is canonical for curriculum metadata, Markdown/MDX overview/lesson bodies, assets/PDF, assessment definitions, interactive components and practice feature code/definitions. Supabase is canonical for Question Bank and account user data. Content Registry is a derived synchronized DB representation of curriculum IDs, explicit relationships, status, supported versions and necessary assessment/practice validation contracts; no independently editable copy of curriculum or full lesson bodies. Guest user data remains IndexedDB.

Generate Content Manifest from approved canonical Git inputs; never hand edit it. Include schema version, IDs, relations, status, content/assessment/engine versions as applicable, assessment scope/count/pass rules, practice definition and necessary validation contract data. No full Question Bank, Markdown bodies, user data, secrets or arbitrary executable code. Validate references, unique IDs/slugs, publication ancestry and supported component/version contracts. Manifest generation must be reproducible for a candidate revision. Physical design refined by [ENG-04 INT-07 v0.6](../data/eng-04-integration-data-contracts.md): deterministic generated manifest (no committed duplicate), schemaVersion/contentDigest/sourceRevision, bank revision in registry state, read-only dry run and transactional authorized apply. Exact serialization and script names within bounded implementation.

## Publication and validation

Retain draft/published/archived content states. Review/approval is managed in Git/PR or authorized admin workflow, not extra content status enum. Published means eligible in the applicable released environment/revision; a published candidate on DEV does not imply PROD availability. Planned roadmap names may be shown under CA-02.3, without draft learning content. Archive excludes content from current eligibility/progress but preserves historical outcomes under CA-06/BE-02. No implicit hard delete or reuse of retired IDs.

Deliver complete approved module-sized slices: lesson tree/objectives -> overview/lessons/refs -> required interactive/practice implementation where appropriate -> eligible Question Bank/assessment definitions -> validation and CI -> DEV integrated acceptance -> explicit PO release approval -> coordinated production release and verification. No full curriculum or CMS prerequisite. N01 example is illustrative, not first-slice authorization.

Enforce all required lesson quizzes and cumulative module assessment eligibility: default 5 per lesson, 10 per module, configurable; module effective count max(configured count, published lesson count), covers each published lesson without duplicates, nonempty eligible pool and valid published ancestors. No publication if insufficient eligible bank. Question quality and learning/UX acceptance additionally CA-08. Validate affected scopes on later bank mutations (including archive) so an already published required assessment cannot become unfillable. Preserve fixed assignments and original grading per CA-06; old assignment applicability, snapshot expiry, revocation/cleanup and physical validation contracts remain implementation decisions, not a permanent history service.

## Environment and bank delivery

Same runtime/UI/business rules at same revision; main is released PROD, dev is integrated DEV/Preview. Separate Supabase DEV and PROD projects, credentials, operational settings and user data. Never clone DEV database onto PROD or transfer Auth/users/progress/history/artifacts. Only approved content changes and reviewed new schema migrations as applicable. Applied migrations immutable; no speculative legacy/backward compatibility or disposable browser migration. Actual live user data/external contracts require explicit review of breaking/destructive changes.

Initial bank delivery may use validated JSON export/import of approved content or minimal authorized Question Management CMS. Import is transport, not another independent editable bank. Validate schema, question IDs/versions/options/correct sets, locale/version applicability, canonical lesson relationships, affected assessment coverage and scope. Provide preview/dry run, safe idempotent repeat, conflict detection, explicit archive (absence in import is not deletion). INT-07 defines transactional apply, expected-state conflict detection, semantic version policy, explicit archive and affected coverage; see ENG-04 v0.6. Saving or importing drafts is not automatic publish. No broad client grants/privileged client keys.

Question-only edits/additions/translations/archive may publish via authorized DB content operation without FE deployment if compatible with current released curriculum/contracts, with coverage validation and review. New lesson/changed assessment definition/FE exercise logic requires corresponding Git release and registry/version synchronization where relevant. Existing assignments unchanged by ordinary bank edits.

## Controlled release

Retain automatic Git builds; DEV automatic deployment, target PROD staged build with explicit controlled promotion under INT-07 (actual provider plan/settings/protection/traffic controls must be verified before implementation). Ordinary builds and CI must not mutate hosted DEV or PROD database. CI validates candidate artifacts and isolated fixtures; authorized content sync is an explicit release operation. Review exact candidate revision/full dev-to-main diff, green applicable checks, DEV evidence, target env/project, DB schema/registry/bank/assessment readiness, release content change set and safe ordering before PO release authorization. No independent publication service, blue-green DB or distributed transaction.

Vercel and Supabase cannot be atomically committed together. For compatible additive content, prepare data safely and coordinate availability/cutover so released navigation, eligibility, assignment and progress agree; do not make new DB content publicly eligible before matching FE is available or expose a published FE lesson without available quiz. For incompatible changes, separately approve safe cutover or maintenance and recovery plan; do not invent simultaneous deployment or require universal legacy runtime. INT-07 establishes staged production-target artifact, explicit short controlled cutover, compatibility checks and shared/exclusive publication locks; exact traffic controls and per-release activation/recovery plan require review. A browser compatibility guard alone cannot hide static HTML. Verify real deployment (not CI alone), correct project/manifest/eligible bank, representative routes, assessment/practice/progress and no unintended draft/user-data exposure. Main release and hosted writes require separate explicit authorization. Sync main back to dev under existing workflow.

Rollback: compatible FE redeploy only if DB/contracts match; otherwise targeted content correction, registry reconciliation, explicit archive or reviewed forward corrective migration. Do not overwrite live user data with an old whole DB snapshot as routine rollback. Preserve historical quiz results, artifacts and durable counters. For actual incidents requiring recovery or data-loss decisions obtain explicit review.

## Decision register

| ID | AGREED |
|---|---|
| PUB01 | Git canonical curriculum and practice code |
| PUB02 | Supabase canonical Question Bank |
| PUB03 | Derived synchronized Content Registry |
| PUB04 | Generated Content Manifest |
| PUB05 | Minimal required manifest data/contracts |
| PUB06 | Draft/published/archived |
| PUB07 | Incremental approved module release |
| PUB08 | Eligible bank and assessment coverage validation |
| PUB09 | Isolated DEV/PROD |
| PUB10 | No user data transfer |
| PUB11 | Validated JSON import |
| PUB12 | No full CMS prerequisite |
| PUB13 | Compatible bank edits independent of FE deploy |
| PUB14 | Retain automatic Vercel Git deployment |
| PUB15 | No ordinary build writes to PROD |
| PUB16 | Controlled release, explicit PO approval |
| PUB17 | Verify FE/registry/assessment compatibility |
| PUB18 | No destructive whole DB rollback of user data |
| PUB19 | No standalone publication service |
| PUB20 | Archive preserves history |

Next CA-08 validation and acceptance. Physical contracts, first slice, tooling, implementation/authoring and production release not approved by this document.

Revision v0.2 (2026-12-13 ICT): PO approves INT-07 CP01–30 in ENG-04 v0.6; binding physical target and publication workflow, provider settings not changed, no execution/release approval.

## Draft isolation for schema version 1

N01-LESSON-FIX defines the release input at the shared canonical build boundary.
The full authoring model validates every definition, reserves draft and archived
routes and supplies the server-side route registry. The release manifest keeps
published and archived domains, modules, lessons and practices. Assessment
definitions follow their owning lesson or module. A retained record with an
excluded parent or related lesson fails validation.

The digest still hashes the deterministic semantic payload with SHA-256.
Source revision is provenance. Changes to never-released drafts leave runtime
compatibility intact, while publication and archival can change the digest.
The publication planner and SQL expected-state, fingerprint, locking, version
and explicit archival checks continue to apply. Draft owners are absent from
the release, so their questions cannot enter the active bank through this
release path.

Synthetic curriculum tests seed disposable copies without the checked-in
canonical inputs. The actual N01 draft build, public artifact checks and
isolated article review use the authored canonical source.

## 2026-12-15 ICT — approved DEV-only orchestration amendment
See [DEV Content Publication Synchronization v1.0](dev-content-publication-automation.md), immutable blob `bd8254c778a15da422597e1cd1a3ec482c4471be`, SYNC-01 and SYNC-02 in Implementation Status. Reuse INT-07 planner/SQL. The narrowly scoped dedicated trusted DEV publication workflow may apply reviewed merged content only after its implementation PR is approved and integrated and exact CI, identity, TLS, protection, deployment compatibility and dry-run gates pass. Ordinary CI/builds remain isolated/read-only, local publication CLI remains loopback-only, and PROD requires separate release approval. This is not permission to mutate arbitrary hosted state or automatically activate incompatible content.
