# F01 coordinated DEV cutover — proposal, not operator authorization

Keep #85 Draft until the separate support PR is integrated and the PO approves
the exact refreshed #85 revision, target, evidence and cutover window. No PROD,
direct SQL mutations, or workflow/config changes are part of this runbook.
Source approval is not authority to execute it.

## Preflight before merging content

1. Verify the exact refreshed #85 head, content tree, Website/Database CI and
   independent technical review. Test on the disposable stack with synthetic
   learners only. Reverify Account progress and public Guest flows before and
   after matching manifests; exact historical assignments/receipts must not
   regrade, and stale Guest quiz selection must restart per contract.
2. Verify the actual DEV deployment ID, source SHA, artifact digest and
   alias/traffic controls on tester-lab, and read the Supabase DEV registry
   digest and bank revision on project chqshdbntttxzrahlcma. Record the previous
   matching artifact, how to restore it, and the current deployment’s CI.
3. From canonical Git data and a disposable isolated database, expect one
   lesson and seven existing questions v1→v2, 79 eligible F01 questions, no new,
   moved, deleted or archived IDs, assessment changes, or unrelated drift.
   Use `pnpm content:publish --target local --module foundation-f01 --dry-run`
   on an exact committed checkout against a loopback disposable target.
   A local fingerprint is not a hosted apply fingerprint.
4. Verify that the stable alias can be held or put behind an approved traffic
   barrier before the frontend switches. If not, explicitly agree a bounded
   window of unavailability for affected Account actions; select a concrete
   deadline and operator. If neither is feasible, do not merge. The frontend
   compatibility guard is required but is not a traffic barrier. Do not hold a
   database lock while building or receiving approvals.
5. Verify the protected DEV workflow can be dispatched for the exact trusted
   dev ref. If the workflow is not registered for dispatch, do not add an
   implicit trigger or bypass protections: hold until a separately approved
   operational path is available. Tooling-only merge does not select the new
   module lane. An ordinary push never selects it.

## Approved window only

- Use the PO-merged exact dev SHA and verify fresh exact CI plus Vercel ready
  proof for the intended website tree. The protected workflow's explicit
  `mode=plan`, `module=foundation-f01`, `revision=<merged current dev SHA>` call
  must return the expected change IDs, digests, revisions and plan fingerprint.
  This step is read-only. Stop on additional drift or changed target/source.
- For approved apply, the PO dispatches `mode=apply` with the same module,
  revision and `reviewed_plan=<exact hosted plan fingerprint>`. Never reuse a
  local fingerprint, an earlier candidate's plan or an ambiguous apply.
  Reconcile actual before/after deployment proof and transactional receipt.
- Verify the live alias/source/digest, registry/bank revision, affected question
  versions, unchanged assessment counts, representative Guest and authorized
  synthetic Account Learning/Quiz/Practice journeys. Record what was actually
  tested. Lift the traffic barrier only after web and DB match.

## Recovery

Before DB commit, prove the old registry and bank remain intact, then restore
the previous matching web artifact if necessary without touching user data.
After commit, verify the actual new state and forward-recover to matching v2
web or an independently reviewed forward-version correction. Never deploy old
web against new registry as a normal rollback, downgrade IDs/versions, restore
an old database dump, reset learners, or retry an unverified transaction.
