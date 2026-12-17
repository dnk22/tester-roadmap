# QA-PATROL — Unified findings management

<!-- docs-graph -->
```json
{
  "id": "QA-FINDING-MANAGEMENT",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Canonical operational register on qa/patrol: docs/qa/patrol-findings.md. Existing QA-0001– IDs and original evidence preserved; CR-0001– allocated monotonically from existing register. No duplicate ID, no renumbering, no reuse, no separate bug/CR file. Legacy bug-register path is retired; its original evidence remains in immutable Git history. Architecture audit register on dev remains separate. Only Mít writes records; reconcile current branch/head and concurrent edits, never force/reset or merge QA into dev/main.

Entry fields: ID, type BUG/CR, category (open, multi-label), area/screen ID/URL, current behavior, expected behavior or improvement rationale, priority P0–P3 with reason, severity for BUG (Critical/High/Medium/Low), confidence, status, date/time ICT and actual deployed SHA/ID or unknown, environment/browser/viewport/locale/theme/identity class, preconditions/reproduction frequency or observation, sanitized evidence/links, affected scope, acceptance criteria; CR additionally user benefit, recommendation and trade-offs. Evidence may be runtime or scoped research/proposal with clearly labeled confidence; no fake reproduction. Source-only inference is not confirmed runtime behavior.

Priority: P0 critical loss/security/major outage; P1 high impact core flow or widespread severe experience; P2 meaningful quality/usability improvement or moderate impact; P3 limited polish/minor impact. Explain impact, frequency, reach, journey importance and risk of delay; severity is impact, priority is urgency. Most routine CRs P2/P3; no artificial quota, priority self-assessed initially and PO/Architect reviewable.

Lifecycle: confirmed BUG OPEN; substantiated CR PROPOSED; uncertain NEEDS_VERIFICATION; Mít verifies/deduplicates → TRIAGED as appropriate. APPROVED only by PO or separate PO-approved CD standing policy for bounded L1/L2, never by patrol discovery. IN_PROGRESS/IN_REVIEW only linked authorized corrective task; AWAITING_RETEST after verified source integration with PR/merge and affected coverage; VERIFIED/CLOSED only after required actual retest/acceptance; DEFERRED/REJECTED/DUPLICATE/BLOCKED/REOPENED with reason and linkage. Patrol may append retest evidence and propose triage/reopen on actual failure; after independent deployed retest and all applicable acceptance gates pass, Mít may mark ordinary patrol findings VERIFIED/CLOSED under CD v1.0. Never self-approve scope or close from merge alone. Historical entries preserve original evidence, distinguish latest verification from historical observation. Dedup by actual issue, scope and expected behavior; append meaningful new evidence and link related issues/shared manifestation, no duplicate IDs due to different roles.

No task admission from register alone. [CD v1.0](../cd/README.md) supplies standing L1/L2 authority; L3 requires explicit PO scope. Implementation Status remains authoritative. [CD operation](../cd/corrective-operation-standard.md) governs Feature First, source integration, cross-branch linkage, AWAITING_RETEST and closure. No new schedule or QA-PATROL code writes.
