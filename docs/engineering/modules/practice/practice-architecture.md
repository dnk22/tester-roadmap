# Practice Architecture v0.2

<!-- docs-graph -->
```json
{
  "id": "PRACTICE-ARCHITECTURE",
  "kind": "specification"
}
```
<!-- /docs-graph -->

Date: 2026-12-12. PO approved PRA01–PRA35, including component-driven, feature-first source organization. Design only; CONTENT-ARCH remains DRAFT for implementation. CA-03 and CA-05 unchanged.

## Product contract

Practice is optional for each lesson/module, focuses on applying knowledge to a concrete task, and never gates lesson/module completion. Provide appropriate external practice or references when internal practice is absent; clicking external links does not create completion. Only published internal exercises with published relevant scope appear in Practice catalog/sidebar. A practice has one primary module and may reference multiple lessons; derive topic through canonical metadata. Independent practice URL per CA-02.3. Product copy uses approved VI/EN terminology, not internal engine names.

Four internal families: simulator, testing-sandbox, documentation-editor, project-lab. A task has learning objectives, context/requirements, instructions, workspace, feedback or guidance as appropriate; no rigid layout or empty sections. Newbie prioritizes understanding and inline simulation/external resources; Foundation uses applied technique/workflow exercises as appropriate, including F07 integrated workflow. Candidate examples: N01 local system observation; N02 DNS; N04 HTTP simulation; N05 JSON; N06 access; F03 requirements; F04 EP/BVA/decision tables/state transitions/coverage; F05 risk and defect reporting; F07 integrated project. These are not an approved inventory or mandatory implementation order.

## Component-driven architecture

Practice UI and executable logic are trusted, developer-authored React/TypeScript feature code. Separate reusable component from Practice Definition (data/config). New behavior requires developer code and deployment; a new exercise variant may reuse an existing component with supported validated config. Git is current source of truth for definitions and code. No CMS Practice Builder, universal interpreter, arbitrary executable CMS/config, runtime import from user strings, or mandatory Practice CMS. Future admin may manage metadata or choose an already supported component/config if separately approved.

Longer-term direction: lessons may be delivered as data from BE/DB/Storage, but current Git Markdown/MDX architecture stays. Remote content must not execute arbitrary MDX/JS; use safe content and allowlisted FE components with validated config. Quiz remains centralized DB data per CA-03. Practice code remains in FE even if definition delivery changes later; automatic account grading stays server-validated.

Target source organization (create only actual needed files/folders; exact implementation layout reviewed per slice):

    website/src/features/practice/
      core/            # narrow lifecycle/contracts
      registry/        # explicit allowlist of component keys/loaders
      shared/          # actually reused Practice UI/logic
      exercises/
        simulators/
          boundary-value/
        sandboxes/
          registration-form/
        editors/
          bug-report/
        projects/
          registration-testing/
    website/src/content/practices/  # canonical Git definitions
    website/src/components/ui/      # existing shared UI
    website/src/pages/practice/     # existing Astro routes/shell

Each feature colocates React entry, local state, pure model/assessment logic, relevant types, tests and feature-specific components/hooks as needed. Avoid empty scaffolding or arbitrary file-count rules. Folders classify code by exercise family/feature, not curriculum IDs. Shared UI must not import feature-specific code. Astro owns route/shell; one coherent React workspace where controls share state; lazy load actual component when appropriate. Reuse pure logic with inline interaction (CA-02.5) without sharing tracked lifecycle. No feature-specific imports in generic shell. Metadata/catalog is single source: do not maintain a second independent definition.ts with duplicated catalog data. A feature-local typed model/defaults may support the canonical definition.

Logical definition fields: stable id, slug, title, description, primary moduleId, lessonIds, type, optional difficulty, objectives, requirement/context, tasks, allowlisted componentKey (or consistent engineKey naming finalized in implementation), engineVersion, bounded typed config, assessment method, content version, status; references per CA-05 where useful. Physical Zod/TS schemas, exact required/optional fields, file layout and version encoding pending. Registry maps approved key/version to component loader and validation contract; no business logic monolith. Validate IDs, published ancestry, references, unique slug, config, supported component/version and assessment consistency before publication. Catalog, sidebar and related links derived automatically. No manual duplicate navigation.

Workflow: define objective/tasks; check existing component; implement feature if needed; add one canonical definition; register new supported component if needed; validate content/model, UI, grading and persistence; PR/acceptance and release. Reuse only supported variants; no speculative engines.

## Assessment and persistence

Automatic assessment, self-assessment with guidance/rubric, or unassessed practice. Use BE-02 PASSED/FAILED/SELF_ASSESSED/NOT_ASSESSED; completion and latest assessment are independent, completion monotonic, reset does not remove history/artifacts. Explicit completion/submission action as appropriate to exercise; merely opening is not completion. Open/submit/save via existing narrow user-data services; Guest IndexedDB, Account Supabase, same business semantics. Draft local, no API per UI interaction. Keep retention defaults 50 recent practice attempts, independent aggregate counters and artifacts. Existing TEST_CASE, BUG_REPORT, NOTE artifact foundation; extend exact schemas only when required. Structural field presence alone is not substantive quality evaluation. Do not claim AI grading or guarantee exhaustive defect detection. Unexpected valid defects may be documented with evidence.

Browser-based isolated simulations for Newbie/Foundation, synthetic data only. No real credentials, unauthorized endpoints, arbitrary server requests/SQL/code execution, Docker sandbox or AI grading. Account automatic submission must be independently validated by backend against supported definition/version, not accept client PASSED; Guest local pure model with equivalent rules. Existing BE-02 demo parser/registry/artifact contracts are not production exercise support; extend narrowly in approved slice, preserve immutable applied migrations and no hosted DB changes here. Exact rubric, submission schema, artifact fields and completion events per exercise pending.

## Decision register

| ID | AGREED decision |
|---|---|
| PRA01 | Applied task-based learning |
| PRA02 | Internal practice optional |
| PRA03 | External practice/references |
| PRA04 | Four practice families |
| PRA05 | Concrete objective/requirement/task |
| PRA06 | One primary module, multiple related lessons |
| PRA07 | Git definitions |
| PRA08 | Minimal allowlisted registry |
| PRA09 | Typed config and versioning |
| PRA10 | Automatic/self/unassessed assessment |
| PRA11 | Independent completion and result |
| PRA12 | Reuse BE-02 persistence |
| PRA13 | Test Case/Bug Report/Note artifacts |
| PRA14 | Reset preserves progress/history/saved artifacts |
| PRA15 | Reuse inline model logic when useful |
| PRA16 | Browser-based simulation first |
| PRA17 | No real server sandbox or AI grading now |
| PRA18 | No lesson/module completion gate |
| PRA19 | Implement engines only as actual slices need |
| PRA20 | Published exercises only |
| PRA21 | Component-driven architecture |
| PRA22 | Developer-authored FE UI/logic |
| PRA23 | Feature-first organization |
| PRA24 | Simulators/sandboxes/editors/projects groups |
| PRA25 | Independent feature responsibility |
| PRA26 | Component separated from definition |
| PRA27 | Reusable component with validated variants |
| PRA28 | Explicit registry mapping |
| PRA29 | Metadata-derived catalog/sidebar |
| PRA30 | No universal engine |
| PRA31 | No CMS Practice Builder |
| PRA32 | No Practice CMS prerequisite |
| PRA33 | Lazy load when appropriate |
| PRA34 | Extract shared components only with actual reuse |
| PRA35 | Standard feature development workflow |

CA-06 [Versioning & Internationalization](../content/versioning-i18n.md) agreed: stable ID, semantic definition/engine version, compatible drafts retained across locale switch, explicit restart when incompatible, historical attempts/artifacts preserved. Next CA-07 publication and CA-08 acceptance. CA-03/05 already agreed. No code, DB, official authoring or release authorization.


## Practice UI and authoring amendment (PO approved 2026-12-15 ICT)

[Practice UI Design System v1.0](../../ui/design-system.md) governs layout, shared component reuse, form/action/feedback standards, internal component gallery and mandatory browser-based visual acceptance for authorized Practice work. Automated visual regression is optional; existing Playwright, logic, CI and data/security gates remain. Start with intended learner artifact/outcome before choosing workspace. [N01 System Observation refinement](https://github.com/dnk22/tester-roadmap/blob/46d9cde5504d45c35087f1bb3ca293bad1e24846/execution/refinements/newbie/n01/n01-system-observation-refinement.md) is the approved first reference design; technical contracts/version and execution admission remain separate. No universal builder, new dependency, hosted mutation or release authority.

## PO-approved Practice Production v1.0 — 2026-12-17 ICT

[PP index](../../../content-production/practice/README.md) governs future separately admitted authoring: skill-first, feedback-first, client-first, component-standardized, demand-driven. See [Evaluation](../../../content-production/practice/evaluation.md) for local learning feedback vs formal assessment and [Sandbox](../../../content-production/practice/sandbox.md) SB-01–10 for execution/persistence boundaries. Existing PRA01–35, four families, versioning, optional practice and Account AUTOMATIC independent verification remain unchanged. No new engine, dependency, database or implementation admission; no retrofit.
