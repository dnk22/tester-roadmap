# Content publication standard

<!-- docs-graph -->
```json
{
  "id": "CONTENT-PUBLICATION",
  "kind": "standard",
  "capabilities": [
    {"id": "CAP-PUBLICATION-PLAN", "name": "Plan authorized publication", "requires": [], "input": "Actual approved source revision and target state", "output": "Verified manifest, scoped fingerprint and dry-run evidence", "gate": "Existing authorization and dry-run validation", "actors": ["MIT", "AUTOMATION"], "standards": ["DEV-CONTENT-PUBLICATION-AUTOMATION", "PUBLICATION-RUNBOOK"], "conditional": [{"id": "CAP-MODULE-INTEGRATE", "when": "Ordinary newly integrated module DEV publication; other authorized publication follows its own scope"}], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PUBLICATION-APPLY", "name": "Apply authorized publication", "requires": ["CAP-PUBLICATION-PLAN"], "input": "Exact approved scope and verified fingerprint", "output": "Actual guarded transactional publication result", "gate": "Existing authorization; reconcile uncertain writes", "actors": ["MIT", "AUTOMATION"], "standards": ["PUBLICATION-RUNBOOK"], "coordinatedBy": "CAP-ORCHESTRATE"},
    {"id": "CAP-PUBLICATION-VERIFY", "name": "Independently verify published learner journeys", "requires": ["CAP-PUBLICATION-APPLY"], "input": "Verified target/deployment receipt, exact candidate and applicable safe learner journeys", "output": "Independent learner outcome evidence or blocker", "gate": "Applicable independent learner verification; no hosted admin or mutation authority", "actors": ["AR-07"], "standards": ["PUBLICATION-RUNBOOK"], "coordinatedBy": "CAP-ORCHESTRATE"}
  ]
}
```
<!-- /docs-graph -->

Publication policy, not independent execution or release authority.

Mít owns orchestration and reconciles authorized workflow, deployment and target-state receipts. A qualified independent AR-07 verifies applicable deployed learner journeys through the supported learner interface and returns evidence; mechanical receipt reconciliation is not a substantive learner verdict. Follow MA and the existing operator boundary; this grants no new access, write or acceptance authority.

## Sources and generated manifest

Git is canonical for curriculum metadata, Markdown/MDX overview/lesson bodies, assets and Summary sources, assessment definitions, interactive components, practice feature code/definitions and authored Question Bank JSON. Supabase is authoritative for published runtime questions and account user data. Content Registry is a derived synchronized DB representation of curriculum IDs, explicit relationships, status, supported versions and necessary assessment/practice validation contracts; no independently editable copy of curriculum or full lesson bodies. Guest user data remains IndexedDB.

Generate Content Manifest from approved canonical Git inputs; never hand edit it. Include schema version, IDs, relations, status, content/assessment/engine versions as applicable, assessment scope/count/pass rules, practice definition and necessary validation contract data. No full Question Bank, Markdown bodies, user data, secrets or arbitrary executable code. Validate references, unique IDs/slugs, publication ancestry and supported component/version contracts. Manifest generation must be reproducible for a candidate revision. Physical design refined by [ENG-04 INT-07 v0.6](../../engineering/data/data-architecture.md): deterministic generated manifest (no committed duplicate), schemaVersion/contentDigest/sourceRevision, bank revision in registry state, read-only dry run and transactional authorized apply. Exact serialization and script names within bounded implementation.

## Publication and validation

Retain draft/published/archived content states. Review/approval is managed in Git/PR or authorized admin workflow, not extra content status enum. Published means eligible in the applicable released environment/revision; a published candidate on DEV does not imply PROD availability. Planned roadmap names may be shown under the content hierarchy standard, without draft learning content. Archive excludes content from current eligibility/progress but preserves historical outcomes under CA-06/BE-02. No implicit hard delete or reuse of retired IDs.

Deliver complete approved module-sized slices: lesson tree/objectives -> overview/lessons/refs -> required interactive/practice implementation where appropriate -> eligible Question Bank/assessment definitions -> validation and CI -> DEV integrated acceptance -> explicit PO release approval -> coordinated production release and verification. No full curriculum or CMS prerequisite.

Enforce all required lesson quizzes and cumulative module assessment eligibility: default 5 per lesson, 10 per module, configurable; module effective count max(configured count, published lesson count), covers each published lesson without duplicates, nonempty eligible pool and valid published ancestors. No publication if insufficient eligible bank. Question quality and learning/UX acceptance additionally CA-08. Validate affected scopes on later bank mutations (including archive) so an already published required assessment cannot become unfillable. Preserve fixed assignments and original grading per CA-06; old assignment applicability, snapshot expiry, revocation/cleanup and physical validation contracts remain implementation decisions, not a permanent history service.

## Environment and bank delivery

Same runtime/UI/business rules at same revision; main is released PROD, dev is integrated DEV/Preview. Separate Supabase DEV and PROD projects, credentials, operational settings and user data. Never clone DEV database onto PROD or transfer Auth/users/progress/history/artifacts. Only approved content changes and reviewed new schema migrations as applicable. Applied migrations immutable; no speculative legacy/backward compatibility or disposable browser migration. Actual live user data/external contracts require explicit review of breaking/destructive changes.

The [publication runbook](publication-runbook.md#authoring-validation-and-import-selection) governs authored-row validation, release eligibility, authorized synchronization and explicit archival. Import is not a second editable bank, CMS prerequisite, or permission to use privileged client keys. Preserve the [data contracts](../../engineering/data/data-architecture.md) for transactions, expected-state/fingerprint checks, versioning and affected assessment coverage.

Question-only edits/additions/translations/archive may publish through the bank-only lane if compatible with the current released curriculum/contracts, with coverage validation and review. New lesson/changed assessment definition/FE exercise logic requires corresponding Git release and registry/version synchronization where relevant. Existing assignments unchanged by ordinary bank edits.

## Coordinated release

Apply the [automatic DEV publication standard](automatic-dev-publication.md), [publication runbook](publication-runbook.md) and [release workflow](../operations/release-workflow.md). Ordinary builds and CI never mutate Hosted DEV/PROD. Separate guarded migration from content operations.

## Draft isolation


The shared canonical build boundary defines the release input.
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
canonical inputs. Public artifact checks and isolated article review use the authored canonical source.
