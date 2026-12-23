# Automatic DEV publication

<!-- docs-graph -->
```json
{
  "id": "DEV-CONTENT-PUBLICATION-AUTOMATION",
  "kind": "standard",
  "authority": [
    "CONTENT-PUBLICATION"
  ]
}
```
<!-- /docs-graph -->


One existing **Content Publication DEV** workflow handles the following cases after an authorized content-changing merge into protected `dev`. Source review and PO merge are still required. The workflow verifies exact Website/Database CI, trusted current head and a compatible READY deployment of the canonical web tree before any apply.

| Detected delta against verified DEV | Existing publisher selected |
| --- | --- |
| Exactly one complete new Published module and only its valid questions | `content:publish`, new-module lane |
| Registry unchanged; only eligible Question Bank changes | `questions:import`, bank-only lane |
| Exactly one existing Published module, only permitted lesson-version bumps and optional changes to versions of its existing Published questions | `content:publish --module <id>`, coordinated update lane |
| No registry or Question Bank delta | `NO_CHANGE`: no apply and no revision increment |

The workflow reconciles the committed canonical manifest and bank with the actual target snapshot and authorized source history. A tooling-only push cannot pick up pending content. Unsupported structural changes, multi-module registry drift, unrelated accumulated changes, downgrade or stale/ambiguous provenance stop the run; a failed planner is not a signal to try another lane. Existing explicit archive rules apply only where that lane already supports them. Draft never becomes a published row by inference.

The selected publisher dry-runs once, and the workflow verifies the sanitized plan against the selected scope, current trusted revision and matching deployed state. Normal apply forwards the exact verified fingerprint to the same publisher within the existing serialized DEV writer group and checks the completion receipt. The protected `TESTERLAB_DEV_PUBLICATION_PLAN_ONLY` pilot takes precedence in **all three lanes** and never submits an apply fingerprint. The protected enable flag, project binding, TLS verification, expected-state transaction and compatibility guards still apply. A brief DEV mismatch while web and data converge is possible; this is not an atomic deployment across Vercel and Supabase.

The Actions summary identifies the source SHA, lane, applicable module or counts, digest/revision and outcome without secrets, answers or learner data. For a failed or uncertain write, inspect the actual DEV target and prior receipt first; do not dispatch a retry blindly. Once reconciled, the existing reviewed manual dispatch (where registered) or guarded CLI plan/apply with an exact approved fingerprint remains a recovery option, not a step in the routine workflow. No Production release or database configuration change is implied.

## Admission, deployment and configuration
- One dedicated **Content Publication DEV** workflow runs on relevant trusted pushes to `dev` (and explicit recovery where GitHub registers dispatch). It waits for the exact Website/Database CI jobs, verifies the current head, branch protection, the latest website/bank-changing first-parent commit's same-repository PR merged into dev by PO `dnk22`, and a DEV-only protected Actions environment. Do not rely on workflow_run on a default branch that does not contain the workflow. No secrets on PR/fork/main or in ordinary CI. Ignore ordinary metadata-only pushes; the existing explicitly authorized publication CI catch-up record marker is the recovery trigger when a publication candidate is superseded by metadata.
- Vercel green status alone is insufficient: an ignored/cancelled build can report success. Verify the fixed live DEV alias's build-generated `dev-publication.json` (source SHA, canonical registry digest, DEV project ref only), verified Vercel completed status for that source, deployed website tree equal to the current candidate and QR runtime ancestry, plus the real Quiz route. The marker is emitted only for DEV Vercel preview builds configured against the exact DEV Supabase project, using the canonical release projection that excludes Draft rows; the existing DEV Draft preview visibility is unchanged. No marker, stale tree, mismatched digest, quota, blocked route or wrong target means no write. No automatic redeploy or new Vercel credential required.
- One-time provisioning: require dev branch protection (no force push/deletion; enforce PR and exact CI for source merges while preserving the narrowly authorized metadata writer; do not enable a rule that prevents the existing metadata-only protocol without reviewing a scoped bypass), create/verify environment `testerlab-dev-publication`, selected branch rule **dev only**. Keep migration environment untouched. Remove per-run required reviewers only for this publication environment after source review and verification of the PO-merge gate; the PO merge is the routine publication approval. Add environment secret `SUPABASE_DEV_DB_URL` from the operator's ignored local DEV env file, environment variables `SUPABASE_DEV_POOLER_HOST` and `SUPABASE_DEV_CA_PEM` (actual complete CA PEM contents, not Mac file path), and repository variable `TESTERLAB_DEV_PUBLICATION_AUTODISPATCH=true` plus environment variable `TESTERLAB_DEV_PUBLICATION_ENABLED=true` only after review and verified plan. No passwords in chat, Git, logs or screenshots. Never copy PROD credentials. Use Session Pooler 5432 and TLS verify-full. Leave flags unset/false until ready. GitHub rollout is separately verified; no permission or secret availability inferred.
- Mít remains accountable for orchestration and reconciles the actual workflow run, exact source/deployment/digest, registry and Bank IDs/counts/versions; delegate representative deployed Guest runtime smoke and report its independently observed evidence under the [publication verification boundary](publication-standard.md). Record a distinct operational checkpoint if needed; no repeated PO import confirmation for an ordinary explicitly reviewed module PR with all gates passed. If a stale or missing exact CI run follows a metadata change, use the existing scoped CI catch-up request on the approved publication record; if a failure/ambiguous write exists, inspect before any new request. No automated task closure from a source merge alone for hosted acceptance. Do not merge or promote PROD.
## Read-only plan pilot


- Leave `TESTERLAB_DEV_PUBLICATION_AUTODISPATCH` and the environment's `TESTERLAB_DEV_PUBLICATION_ENABLED` unset or `false`. After source review, a repository admin can opt in with **repository Actions variable** `TESTERLAB_DEV_PUBLICATION_PLAN_ONLY=true`. Only a fresh relevant push to trusted `dev` starts this pilot (for the first run, set the variable before the approved workflow PR is merged). Changing the variable alone does not run a workflow; reruns of earlier attempts remain ineligible.
- The repository flag is pinned before the protected environment is loaded; an environment variable with the same name cannot change the selected mode. Plan-only takes precedence over a requested apply, even if the write flag is also true. The protected job uses only `--dry-run` with the existing selected supported CLI lane. It still requires the exact CI, PO merge, protected environment, DEV deployment proof, target and TLS checks. It cannot submit an apply fingerprint. The summary identifies `mode: "plan"` and reports the actual `NO_CHANGE`, `DRY_RUN` or blocking result.


Runtime settings and actual protection must be verified, not inferred from source. No routine direct write or separate deployment service.
