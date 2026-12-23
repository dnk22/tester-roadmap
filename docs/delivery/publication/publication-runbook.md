# Publication runbook

<!-- docs-graph -->
```json
{
  "id": "PUBLICATION-RUNBOOK",
  "kind": "standard",
  "authority": [
    "CONTENT-PUBLICATION"
  ]
}
```
<!-- /docs-graph -->

Git is the authoring source. Hosted learners read the published Question Bank in the database. Do not put answer keys in site assets or use a migration to publish questions.

## Authoring validation and import selection

`questions:validate` checks every authored row, including Draft: schema, IDs and uniqueness, file-to-lesson links and canonical lesson/module/domain relationships, and source publication ancestry. Draft is not a way to bypass validation. This command is offline; it cannot establish whether an edit advances the version relative to the target.

`questions:import` validates the complete authoring source before deriving its question-only change set. Release eligibility is determined from the canonical Git publication projection and source ancestry, not from missing target records. The Release Manifest excludes Draft curriculum content, and valid Draft question rows are not sent for import or included in the published Question Bank. A valid Draft for a lesson not yet present in the target registry does not block import of eligible Published rows. A malformed Draft still fails validation.

For eligible Published rows, the corresponding lesson, module and domain must exist in the target registry, match the canonical parent IDs and be Published. An explicit Archived row can be processed only under the existing source and target ancestry and archive rules; a Draft ancestor is not accepted. Missing, mismatched or ineligible target taxonomy blocks the import; the question-only command never creates or updates registry entries to make the import succeed.

Skipping a Draft, or removing a row from Git, is not an archive or deletion. Archive explicitly under the existing status/version contract. Do not change a known Published or Archived target question back to Draft: the importer rejects the rollback before planning. The import plan also enforces stable identity and the existing semantic-change/version rules against the target, including rejection of stale versions and changes that require a version increase. Inspect any unexpected change in dry-run before deciding how to proceed.

## Run the importer

1. Edit the canonical `question-bank/<domain>/<module>/<number>-<lesson>.json` using stable question IDs. A changed existing question must follow the approved version and translation rules; an archive must be explicit. Removing a row from Git never deletes or archives its database copy.
2. From `website/`, run `pnpm questions:validate`. It validates all authored banks and their lesson/module/domain links without credentials. Website CI runs the same command.
3. On a disposable, initialized loopback database, set `TESTERLAB_PUBLISH_DB_URL` with its explicit IPv4 address, port, role and database, then run `pnpm questions:import --target local --dry-run`. Omit `--dry-run` to apply and verify. The question-only command does not initialize or update the registry.
4. For approved DEV publication, use the latest clean merged `dev` commit (detached at that commit is permitted). Confirm the candidate's required CI, deployed Quiz RPC contract, migrations, operational window/writer policy, and approval before invoking. Obtain the exact Session Pooler hostname for DEV `chqshdbntttxzrahlcma` from the Supabase dashboard. Configure `SUPABASE_DEV_POOLER_HOST`, an absolute `SUPABASE_DEV_CA_FILE` for the approved CA, and the protected `SUPABASE_DEV_DB_URL` connection to the same pooler on 5432 with DEV `postgres` role and database. The CLI enforces IPv4 and TLS hostname/certificate verification; do not put credentials into the repo, CLI arguments, frontend environment or logs. Use `pnpm questions:import --target dev --dry-run` first. For reviewed manual DEV apply, use the exact approved plan fingerprint with `--expected-plan <fingerprint>`; recheck source, target and operational authority. There is no PROD target, deployment or migration step.

DEV imports read canonical inputs and curriculum metadata directly from committed Git blobs. The importer validates canonical files, reads current target state, derives the question-only delta, runs the existing server dry-run and, for a write, rechecks source and applies under the existing transactional publication lock. The post-apply snapshot must match the complete planned content and revision. Output carries only source revision, target label, counts and revision; no question body, grading key or raw snapshot. Identical replay returns `NO_CHANGE` without advancing revision. Database CI tests the reviewed historical baseline to current canonical Bank on a disposable Postgres database.

If a target, source, lesson dependency (including its module/domain) or safety check fails, stop. Do not add compatibility SQL, directly edit hosted questions, switch targets or infer archives. If apply returns a timeout or unverified receipt, inspect the actual target via a fresh dry-run before deciding to retry; a lost acknowledgment does not imply rollback. If the fresh plan shows a different unexpected change, pause for review. Keep DB migrations and non-Quiz registry publication separate. The existing low-level local fixture command (`node scripts/content/publication.mjs bank …`) is not the normal importer.


## Coordinated content publication

From the clean exact merged target checkout, in `website/` install pinned dependencies. Use the approved private target-specific environment, Session Pooler, CA and TLS verification in [environment configuration](../environment-configuration.md).

```sh
pnpm content:publish --target dev --dry-run
pnpm content:publish --target dev --expected-plan <reviewed-planFingerprint>
pnpm content:publish --target dev --module <module-id> --dry-run
pnpm content:publish --target dev --module <module-id> --expected-plan <reviewed-planFingerprint>
```

Use one complete new Published module (no module option) or the supported existing-module lane (explicit module ID). Existing-module update permits only supported lesson semantic version bumps and optional version bumps of existing Published questions belonging to that module; stable IDs and assessment contracts, no new/removed/reparented lessons or unrelated registry/bank drift, no downgrade or implicit archive. The planner rejects unsupported or ambiguous scope, insufficient coverage and stale state. Inspect expected affected IDs/versions, counts/digest/revision, review exact fingerprint, recheck actual compatible deployment and source; apply once and verify the complete after-state. NO_CHANGE means no write or revision bump. Existing account progress, historical grades/assignments, bookmarks/artifacts and counters are preserved by the approved contracts; old-version review behavior and stale guest selections follow existing rules, not reset or regrading. Obtain independent verification of representative actual Account and Guest behavior with authorized disposable identities under the [publication standard](publication-standard.md).

Manual coordinated PROD command supports `--target prod` only under separate explicit release, verified independent initialized target and matching deployed-compatible release plan; use exact clean merged main. Use the same dry-run/fingerprint-bound apply, never copy DEV credentials, never assume PROD initialization or multiple modules supported. Question-only import remains DEV/local. No automatic PROD apply.

## Operator acceptance after source review


Mít only under existing authorized SYNC/module operator scope; independent source acceptance and actual merged candidate are prerequisites. Reuse same import CLI and dedicated protected workflow; no per-content SQL migration, direct DB write, duplicate importer or FE global digest gate for question-only after QR runtime verified. Verify target project/role/credentials/TLS, exact approved merged source and CI, actual dependencies/registry/taxonomy and compatible API, plan freshness and serialized writer lock. Dry run, inspect scoped reviewed delta, atomic apply or NO_CHANGE, reconcile authoritative counts/IDs/versions/revision and supported API receipts, and obtain independent observed evidence for applicable representative learner flows under the [publication standard](publication-standard.md). No silent archive, unrelated drift repair, implicit registry/Practice publication, migration, deployment or PROD. Actual activation/registration/protections and hosted authorization remain separate; source workflow merge is not operational success. If unavailable, record precise blocker; never bypass or claim import. Use redacted evidence only, no credentials, personal records or raw grading payloads in logs/artifacts. Report source and hosted states separately.

## CI Catch-up for an authorized publication task


CI-CATCHUP-01 is a narrowly approved read-only CI dispatch path for existing authorized DEV publication tasks, not automatic publication, new task admission or permission to weaken the exact-revision gate. The [Publication CI Catch-up workflow](../../../.github/workflows/publication-ci-catchup.yml) uses only built-in Actions permissions to dispatch the two existing read-only workflows. It never calls Content Publication DEV, writes a task status, enables its autodispatch, accesses a protected environment or mutates Hosted DEV/DB/PROD. The existing independently reviewed publication preflight remains authoritative.

1. Mít reconciles the latest trusted dev revision, task ownership, existing claim, scope and publication prerequisites. Query both exact Website CI and Database CI (push/manual-dispatch events), including actual latest attempts and required jobs. If both green, no catch-up. If pending, wait for completion, no duplicate dispatch or status churn; if failed/cancelled/ambiguous, stop and report, not a retry. Do not request CI solely because a task record was updated.
2. If CI really is missing and publication is actionable, use the owner-authorized existing workflow dispatch capability for the missing CI on current dev when available. Otherwise record one explicit machine request in the **existing** Mít-owned Publication record in a clean, expected-head fast-forward, record-only commit, after necessary claim/state metadata changes. Leave the Queue and other record text unchanged. Only APPROVED, IN_PROGRESS or IN_REVIEW publication records are accepted. No separate task/queue or marker for ordinary development.

   ```text
   <!-- publication-ci-catchup {"version":1,"base":"<40-character actual dev SHA before this request commit>"} -->
   ```

   Append a single line at the end (replace a previous marker rather than append another). The base is the actual immediate predecessor, not the eventual request commit SHA. The request commit **is the new CI candidate**; after it is published, do not write progress metadata just to announce a wait. If dev advances, stop; reconcile the newer exact candidate. Do not refresh the marker or create another commit just to retry prior failed/uncertain CI. A later genuinely changed dev candidate may require a fresh scoped request; identical record-only churn is not a new candidate warranting retry.
3. The workflow inspects trusted single-parent record-only dev pushes and the unchanged canonical Queue, detects a newly bound marker, verifies both predecessor and exact request-revision CI, and allows normal push CI a bounded registration grace period. It dispatches only still-missing allowlisted workflows on dev, at most once each per original request run. Pending or successful exact runs are left alone; failed/unknown/incomplete results or stale dev head stop. Ordinary metadata commits without a new marker are no-ops; no scheduler, automatic retry or PAT. Rerunning the catch-up workflow itself is not supported. The GitHub dispatch API takes a branch ref; if dev moves around dispatch, inspect actual runs and never use a different SHA as evidence. If a connector/token cannot trigger the request push or dispatch is unavailable/uncertain, inspect actual Actions once and use the existing PO-authorized manual missing-CI fallback rather than blind retry.
4. Catch-up workflow success means the missing CI was requested or no dispatch was needed, not CI success. Mít checks the **actual current head** and both exact CI runs/jobs again before the existing read-only plan, protected apply or operator import, with actual registry/deployment, writer barrier, scope, dry-run and review safeguards. Never accept older green CI solely because a newer commit changed Markdown metadata; no automatic activation or import from the request.
