# Delivery & Operations

<!-- docs-graph -->
```json
{
  "id": "DELIVERY",
  "kind": "router",
  "related": [
    "DEV-WORKFLOW",
    "MODULE-DELIVERY",
    "MODULE-PREVIEW",
    "DELIVERY-CI",
    "DELIVERY-ENVIRONMENT",
    "CONTENT-PUBLICATION",
    "DEV-CONTENT-PUBLICATION-AUTOMATION",
    "PUBLICATION-RUNBOOK",
    "DATABASE-MIGRATION",
    "DELIVERY-RELEASE",
    "DELIVERY-RECOVERY"
  ]
}
```
<!-- /docs-graph -->
| Function | Standard |
| --- | --- |
| Source integration | [Development workflow](development-workflow.md) |
| Module and visual evidence | [Module delivery](module-delivery.md), [Preview handoff](module-preview-handoff.md) |
| Validation and environments | [CI/CD](ci-cd.md), [Environment configuration](environment-configuration.md) |
| Content | [Publication standard](publication/publication-standard.md), [Automatic DEV publication](publication/automatic-dev-publication.md), [Operator runbook](publication/publication-runbook.md) |
| Schema and releases | [Migration](operations/database-migration.md), [Migration runbook](operations/database-migration-runbook.md), [Release](operations/release-workflow.md), [Recovery](operations/recovery.md) |

Apply [Governance](../governance/README.md), [Content Production](../content-production/README.md), [Product Engineering](../engineering/README.md) and [Quality](../quality/README.md) for their respective rules. Implementation Status, task records, findings and historical acceptance are management evidence, not knowledge routes. Source integration, actual deployment, synchronized DB and verified hosted outcome are distinct. No new execution, release or operational authority from this index.
