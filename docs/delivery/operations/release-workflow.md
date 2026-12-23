# Release workflow

<!-- docs-graph -->
```json
{
  "id": "DELIVERY-RELEASE",
  "kind": "standard"
}
```
<!-- /docs-graph -->


Follow [CA-07 Content Publication Pipeline](../publication/publication-standard.md) for approved content releases: generated manifest, derived registry, validated Question Bank import/coverage, explicit coordinated release and compatibility verification. Ordinary build/CI must not mutate hosted DEV or PROD. Only the separately approved protected DEV publication/migration workflows may perform their bounded writes under [DEV sync](../publication/automatic-dev-publication.md) and [DEV migration](database-migration.md). ENG-04 INT-07 v0.6 (CP01–30) defines bank revision, authorized dry-run/transactional apply, coverage, locking, controlled activation and promotion; actual cutover/recovery plan reviewed per release. Vercel/Supabase cutover is not atomic; exact candidate ordering/activation and recovery plan must be reviewed before release. No user data transfer or routine destructive DB rollback.

Module-sized release cadence is the target, not automatic deployment. A slice must include all required shared capabilities, validated content/assessments/practices where relevant, persistence, publication/manifest coordination and environment readiness; only accepted scope may reach main. Do not publish unfinished modules or require completion of unrelated future engines. See [CONTENT-ARCH](../../engineering/modules/content/content-architecture.md).

- PO reviews dev preview, approves release scope, then opens/authorizes a PR from dev to main. Inspect the full diff and dependencies, not only the latest commit. All included work must be release-ready; do not merge the entire dev branch if it contains unfinished functionality.
- Future lessons use validated draft/published status. Draft data must not become a published route, navigation item or searchable content. Releasing a subset of dev requires an explicitly reviewed release branch from main with all dependencies; do not blindly cherry-pick incomplete changes.
- Merge main only with explicit PO approval after CI/review and release checks. For INT-07 target, stage exact production-target build, coordinate DB activation and explicitly promote under approved release plan; main SHA alone is not evidence of public deployment. Verify Production deployment and representative routes. Keep rollback compatible with any future database changes; migration ordering and rollback policy are defined in the BE specification.
- Sync main back into dev after production releases or approved hotfixes. Merge main into dev using a scoped sync PR if there is a diff; do not overwrite integration work. Resolve conflicts with PO when a scope decision is necessary.

Use the [environment policy](../environment-configuration.md), [publication runbook](../publication/publication-runbook.md) and [recovery policy](recovery.md). No routine transfer of DEV users/history into PROD.
