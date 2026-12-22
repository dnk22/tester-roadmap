# Practice Evaluation Standard — PP-04

<!-- docs-graph -->
```json
{
  "id": "PP-EVALUATION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

PO-approved 2026-12-17 ICT — PP v1.0 standing standard for separately admitted Practice work. Read [PP index](README.md) and the actual approved scope. No new task, dependency, schema, engine, hosted mutation or release authority.

## Feedback-first, score-optional

Learning by doing, not exam/certification. Default to clear actionable feedback, explanation, hints and unlimited learning retries under existing operational protections; no mandatory numeric score, 100-point scale, generic 50% quiz threshold, ranking or perfect-result requirement. If a concrete task benefits from a count or score, justify it and do not equate with competence. Prefer criterion-level feedback (what worked, what is missing, how to improve); avoid revealing all solutions before a meaningful attempt where appropriate. Define completion per task; never complete simply by opening or visiting external links. Completion, latest assessment, attempt/history and saved artifact remain independent per ENG-03; prior completion is monotonic, reset preserves historical records.

## Three existing persisted assessment methods

| Method | Meaning |
| --- | --- |
| UNASSESSED | Explicit task-appropriate completion, NOT_ASSESSED; no formal correctness claim. |
| SELF_ASSESSMENT | Learner explicitly acknowledges rubric/checklist or compares with example, SELF_ASSESSED; not certified quality. |
| AUTOMATIC | Deterministic criterion, PASSED/FAILED; Guest local, Account independently server-validated using the supported definition/engine version. |

Field presence alone does not prove substantive quality of a Bug Report, Test Case or Test Plan. Prefer self-assessment/guidance for open-ended work; do not add AI grading. A failed automatic result need not imply incomplete or erase completion; define completion separately, allow imperfect outcomes unless task explicitly needs correctness. Preserve actual status/receipt/version semantics.

## Two distinct evaluation layers

Learning feedback executes locally in FE by default: deterministic checks, preview, errors, hints, expected output comparisons and rubric guidance. This does not by itself require AUTOMATIC persisted assessment. Use UNASSESSED or SELF_ASSESSMENT when local feedback and learner completion suffice; the actual definition must declare the appropriate existing method. Never silently reclassify an existing exercise, store a client-only result as server-verified PASSED/FAILED, invent a numeric score, or pretend self-assessment is verification.

Formal Account AUTOMATIC assessment is an opt-in design choice only when justified, deterministic and safely independently verifiable by existing approved BE contracts. If new server logic is necessary, propose separately scoped approval or select a suitable non-formal method before implementation; no per-exercise backend by default. Guest AUTOMATIC follows existing local equivalent rules; Guest import remains self-reported per existing policy. Never forward arbitrary learner SQL, code or HTTP for server execution. Supabase remains user-data persistence, not exercise runtime. No new assessment enum, schema or trust-policy change.

## Semantic evaluation

Compare actual task outcomes, not memorized syntax or superficial counts. SQL uses actual local execution and result/state equivalence respecting task constraints, duplicates, NULLs, ordering only where required, and discriminating synthetic data. Equivalent valid queries accepted; a single coincidentally matching seed does not prove all inputs correct. For mutation tasks validate intended effects and unintended changes against initial state as applicable. For BVA check required coverage; for reports allow legitimate alternative findings, distinguish structural checks from quality rubric. Use only criteria justified by objective.

Handoff: method, explicit completion condition, expected outcomes and accepted alternatives, feedback/hints/solution or rubric as useful, testable criteria, verification boundaries and persistence requirements. Preserve [ENG-03](../../engineering/modules/practice/practice-engine.md) and [CA-04](../../engineering/modules/practice/practice-architecture.md) contracts.
