# Engineering — Content Authoring Guide v1.16

## 1. Purpose and publication

Website is the primary, detailed learning experience, not a PDF viewer. Lessons teach Vietnamese readers from zero IT experience to independent testing practice. The currently implemented 5-level/12-phase taxonomy is historical baseline only. PO agreed a provisional skill-oriented 15-domain target in [CONTENT-ARCH v0.18](../sources/specifications/content-architecture.md). Follow the evolving target for design discussions; do not change runtime taxonomy, author official curriculum or invent module/lesson scope until applicable implementation/content approval. Demo fixtures are labeled and excluded from formal learning progress and official counts. Curriculum/lesson review precedes publication. PO decision 2026-12-12: Newbie and Foundation first, official authoring starts after WEB-03/04/05/06 Web Core acceptance, then approved module slices beginning N01; no need to complete all domains before release. Other domains deferred. Follow CONTENT-ARCH section 4A.

The approved Markdown Summary is the canonical lesson knowledge source, stored once at website/src/content/summaries/<domain>/<module>/<slug>.<locale>.md, outside Starlight docs/. Architect commits it and separate implementation specs under sources/specifications/ to dev before Mít implements detailed MDX. Keep it readable independently, with core definitions, examples, takeaways and references. No generated PDF commit. Follow [Lesson PDF Pipeline v2.0](../sources/specifications/lesson-pdf-pipeline.md): shared TypeScript generator, optional local review and on-demand browser download; renderer PoC/implementation pending. PDF-06/07 deferred.

## 2. Lesson convention

Use [Product Terminology](../sources/specifications/content-architecture/product-terminology.md) for learner-facing labels, localized descriptive titles and feedback. Do not expose technical IDs, architecture labels, dev fixtures or raw errors. Public navigation follows [CA-02.3](../sources/specifications/content-architecture/navigation-routing.md). Distinguish educational simulations from development demos; future Mock Exams are out of scope.

Follow [CA-02.4 Lesson Architecture](../sources/specifications/content-architecture/lesson-architecture.md). A lesson should answer what, why, how and how to apply knowledge in testing. Start with introduction and objectives. Interleave theory with relevant examples, visuals, diagrams, code and simulations immediately at the concept being taught; do not separate theory and examples into two distinct blocks. Include tester perspective and common mistakes when useful. End with key takeaways, relevant references and related practice/resources, then mandatory Knowledge Check, before previous/next links. Do not force empty sections, fixed length or unnecessary simulations.

Vietnamese learning prose must be natural and readable, retaining necessary English professional terms and immediately following them with the Vietnamese meaning/explanation in parentheses rendered in a smaller, legible text size. Apply when introducing a term and where clarification is useful; avoid redundant repetition that impedes reading. English learning prose uses normal English terminology without compulsory Vietnamese glosses. Do not replace approved product navigation labels with technical architecture terms. Preserve the existing explicit Vietnamese fallback for unavailable translations. Exact reusable inline markup/component and typography token are pending implementation; glosses remain accessible text, not hover-only or image text. Define jargon before use; distinguish examples from standards, approximations from guarantees, symptoms from proven root cause. Use short paragraphs, headings and comparison tables; no walls of text or decorative images. Avoid claiming that completion equals professional seniority.

## 3. Authoring and relationships

Follow [CA-06 Versioning & Internationalization](../sources/specifications/content-architecture/versioning-i18n.md): stable IDs across locale, semantic versions only for substantive changes, current assessment version for module scope, question needs-review, no historical regrading. VI canonical learning content first; optional EN reviewed against current version, explicit coherent VI fallback. Preserve quiz assignment/version and compatible practice state on locale switch.

Prefer .md for static content, .mdx for components. Target logical frontmatter follows [CA-02.2 Content Identity & Metadata](../sources/specifications/content-architecture/content-metadata.md): id, moduleId, slug, title, description, order, status and optional fields as applicable. Existing phaseId/lessonId conventions remain implemented legacy until approved refactor; exact physical schema follows implementation. Stable IDs link questions and practices, not duplicated prose. Add lesson, local assets, references, question data and practice metadata/component if needed; navigation derives from metadata. A question or lab may not reference unpublished/nonexistent material unless isolated demo fixtures. Avoid broken links, duplicate IDs and unapproved publication.

## 4. Visual Learning

Follow [CA-05 Media, References & PDF Resources](../sources/specifications/content-architecture/media-references-pdf.md): static Git/Astro assets, external videos, shared logical references and learner-facing Lesson PDF summaries. Follow the latest CA-05 amendment for repository storage and scope; final publication requirements and generation pipeline are subject to the separately approved checkpoint.

Follow [CA-02.5 Interactive Content Architecture](../sources/specifications/content-architecture/interactive-content-architecture.md). Embed meaningful interactions at the corresponding concept, use registered typed components, isolated local state and static explanatory fallback; no inline practice submissions or completion effects. Implement only interactions required by approved slices. No arbitrary code from CMS/config.

| Media | Use |
|---|---|
| Illustration | Hardware, network, real-world concept |
| Diagram | Flow, sequence, architecture, state, ERD |
| Screenshot | Tool UI, request/response, defect evidence |
| Comparison table | Similar concepts or decisions |
| Interactive demo | Explore a concept with changing input |
| Video | Supplement or demonstrate a workflow |

Prefer original visuals, self-drawn SVG and Mermaid exported SVG. Use WebP for photos/illustrations, PNG for screenshots if needed. Target asset path to be finalized for domain/module/lesson; current phase-based paths remain until approved refactor; shared visuals under src/assets/shared/. Use descriptive filenames, meaningful alt text, caption and source/license attribution when applicable. Diagram labels readable on mobile and in light/dark. Do not copy images from courses without permission; do not hotlink or imply AI illustrations are real evidence. Screenshots must remove personal data and secrets; use demo systems.

Use responsive image dimensions, appropriate compression/lazy loading and avoid loading large video by default. Video generally external link; optional user-initiated embed, no autoplay. Do not commit full third-party videos. Place inline simulations directly alongside the relevant explanation; larger workflow/sandbox belongs in Practice. Clearly label simulated HTTP/data; do not suggest it sends real requests.

## 5. References

Use the shared CA-05 logical reference model for Lesson, Question feedback and Practice; no separate reference management subsystem.

Use official documentation/standards first, then reputable articles, videos, courses, books and practice resources. Core knowledge should be available without buying a course. Required means essential and should be accessible; paid courses are optional/recommended supplements. Verify URL, relevance, language, access and version before publication; never invent author/date/duration. Link, paraphrase and cite; do not reproduce paid lessons or proprietary exam banks.

Example frontmatter (illustrative, schema finalization belongs to milestones):

```yaml
references:
  - title: HTTP Overview
    url: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview
    type: documentation
    provider: MDN
    language: en
    access: free
    importance: recommended
    description: Tổng quan về giao thức HTTP.
```

Types: documentation, article, video, course, book, practice-resource, internal. Access: free, paid, mixed, unknown. Importance: required, recommended, optional. Optional durationMinutes/author/publishedAt/verifiedAt only if verified. Internal links use stable route/ID conventions. Check external link manually when publishing; avoid making all builds depend on flaky external networks.

## 6. Quiz and Practice

[Learning Content Framework](../sources/specifications/content-architecture/learning-content-framework.md) governs each module. Lesson content and lesson quiz required; Question Bank is the only source for Learn and Review, logically organized by domain and classified by lesson. Each module begins with a combined Module Overview/knowledge summary and references/links to its lessons, followed by ordered lessons, and ends with a cumulative Module Quiz (Module Review); no separate trailing Module Summary. Every lesson ends with a small random completion quiz from the centralized Question Bank filtered by domain/module/lesson (default 5, configurable per CA-03). Module Quiz samples the same bank by domain/module across its lessons and evaluates module completion. Overview and module quiz are not ordinary lessons. Optional internal practice and references/external practice remain unchanged. The centralized question bank target is DB-backed and CMS-administered; exact schema, CMS timing and authoring/import path remain open. Lesson completion requires the full assigned lesson quiz >=50%; module completion requires all published lessons completed and designated module quiz >=50%. Quiz access not gated on all lessons; practice optional. Follow [CA-03 Question Bank & Assessment](../sources/specifications/content-architecture/question-bank-assessment.md): Module Quiz default 10 configurable, at least one question per published lesson; random without duplicates, fixed assigned sets, no publication with insufficient eligible questions. Target authoring inventory 10–15 per lesson when count is 5, not a mandatory quota. Physical persistence/API/version rules remain open. Each question has a unique ID, clear stem, options, correctAnswers and an explanation. Distractors should test misconceptions, not tricks. Match question difficulty to learning objective. Add relevant verified further-reading links in quiz explanations where available, and in lessons. Multiple-choice must make selection instructions clear; do not use ambiguous single-choice. Single Choice and Multiple Choice only in MVP; safe limited Markdown and exact-match equal-weight grading. Custom Quiz may show per-question feedback; designated Lesson/Module Quiz feedback follows full submission. Validated import or minimal Question CMS first; no full CMS prerequisite. Quiz is self-study, not secure examination.

Follow [CA-04 Practice Architecture](../sources/specifications/content-architecture/practice-architecture.md): developer-authored FE features grouped by simulator/sandbox/editor/project, canonical Git definition, allowlisted typed registry, reuse actual components and no Practice CMS Builder. Automatic account grading is independently backend-validated; self-assessment and unassessed exercises accurately labeled. Internal practice is optional. When absent, provide relevant external practice or reference links; do not create an artificial lab or claim completion from clicking a link. Flag missing suitable resources rather than invent links. Practice requires a defined objective, requirement, task, example data and reset when stateful. Include hint/solution or rubric when useful. Intentional defects are isolated and documented in solutions, not in core site. A learner may discover a valid unexpected defect: accept evidence rather than assuming the seeded list is exhaustive. No real credentials, production requests or personal data. Link back to relevant lessons; explain limitations of simulations.

## 7. Content Quality Gate

[CA-08 Content Validation & Acceptance](../sources/specifications/content-architecture/validation-acceptance.md) is the agreed five-gate acceptance policy. Review actual learning quality, question pedagogy, interactive accuracy, applicable technical/security regression and publication readiness. Record evidence and N/A reasons, no waivers for blocking defects. First selected slice Newbie/N01; no authoring until explicit scope approval.

Follow [CA-07 Content Publication Pipeline](../sources/specifications/content-architecture/content-publication.md): generated manifest, derived registry, validated bank import and eligible assessment coverage, reviewed incremental release, no automatic hosted PROD writes from build, explicit PO release approval. Physical tooling and cutover remain pending.

Before publishing, verify:
- Facts against credible sources; terminology and examples correct for level.
- Introduction, objectives, theory, summary, references complete.
- Examples, visuals and relevant interactive simulations interleaved with the concept they explain; no separated theory/examples section or unnecessary advanced scope.
- Vietnamese natural prose retains professional English terms with immediately following smaller, legible Vietnamese parenthetical explanations; English prose normal.
- Tester Perspective where appropriate, common misconceptions corrected.
- Images clear, attributed/licensed, accessible and responsive; links verified.
- Every lesson has a random question-bank quiz scoped to its domain/module/lesson; every module has combined overview/summary and cumulative module completion quiz; quiz answers/explanations and relevant links independently checked; optional internal lab requirements/tasks/reset sound, or relevant external resources supplied.
- No missing assets, duplicate IDs, broken internal links or unapproved scope; learner-facing product terminology and localization correct; no development fixtures or unfinished features in official navigation.
- Render in light/dark and mobile; review content, not only build success. For interactive blocks verify model correctness, config validation, useful feedback, reset where appropriate, keyboard/accessibility, isolated state and readable static fallback.
- After acceptance and explicit activation, validate current approved Summary identity/version/locale with Lesson work; no binary PDF required. N01 completeness remains deferred until PDF-07.

Review each official lesson with Product Owner/architect; preserve changelog for approved changes. WEB-01 only tests capability using explicit demos. Full authoring UI helpers and published course content come later.

### Canonical Web Core input

Generic Starlight documentation has its usual title/description and owns its
native route. Canonical Topic, Chapter and Lesson source is MD/MDX under
`website/src/content/docs/learn/`, using an **underscore-prefixed filename**
such as `_index.mdx` or `_boundary-values.md`. This marker prevents the
ordinary Starlight docs loader from generating a second path. The public URL
comes exclusively from canonical frontmatter IDs, explicit parent IDs and
slugs; folders and filenames do not establish ancestry, identity or public URLs.

Use one JSON file per canonical assessment under
`website/src/content/assessments/`, and one definition per practice under
`website/src/content/practices/`. The build validates the full authoring model,
including draft ancestry, orders, locales, practice configuration and reserved
URLs. The release manifest retains published and archived records. Assessments
inherit release eligibility from their owning lesson or module. Retained
relations must resolve as authored, including related practice lessons.

The release digest stays stable when never-released drafts are added, edited
or removed. Publication and archival change the digest when release semantics
change and follow the coordinated publication process. Keep previously released
identities and archive them explicitly when retiring them. Only eligible
published articles, images and islands are emitted for public browsing and
search. Question-bank publication is separate and requires a released owner.

Technical fixtures that seed a curriculum start from disposable copies with
the canonical authoring inputs omitted. Normal artifact checks and the
explicit N01 review preview use the checked-in authored files.

A new production build always rediscovers the input. Restart a running
`pnpm dev` after adding canonical files; changes to already loaded inputs
are watched.

## N01 first official slice — PO-approved serial authoring

Follow repository-root sources/specifications/n01-content-production.md v1.0, immutable blob 9f843c3e059174ab6493e866f82e0bd7e7d4ef36, and origin/dev queue. N01 only, six approved lesson objectives, three separate sequential PRs Lesson/Quiz/Practice. Keep all normal builds unpublished until separate coordinated activation approval; use disposable local preview/validation. Each part stops IN_REVIEW for Architect/PO acceptance before merge and next part, no Mít self-merge. Existing actual canonical contracts supersede older illustrative paths. No hosted operations or other modules. See execution protocol.

## Environment-based content visibility

Follow [Content Visibility v1.0](../sources/specifications/content-visibility.md).
On the branch being reviewed, run `cd website && pnpm dev`; navigate to
`/learn/` or `/practice/`. No status edits or placeholder assessments are
needed for draft rendering. Restart after adding canonical files. Draft
lessons have no recorded progress, bookmark or Knowledge Check; draft Practice
uses the standalone in-memory engine, without persistent attempt or artifact
callbacks. Archived content is invisible everywhere. Only the exact Vercel
Preview deployment of `dev` may render drafts, behind verified DEV protection.
Ordinary static builds, CI, feature deployments and Production stay
published-only. Release manifest compatibility (F28) and fixture isolation
(F29) remain mandatory on the combined N01 candidate before PR #24 merges.

## PO decision — N01 Content Delivery v1.1 (2026-12-13 ICT)

Approved repository-root sources/specifications/n01-content-delivery-v1.1.md, immutable blob 1526fe6409f9ee517ca84561a5550237f71d8a98. Supersedes conflicting N01 v1.0 order/private-bank/no-hosted-operator restrictions only as stated there. Execute Lesson -> Practice -> Quiz -> full module acceptance -> N01-DEV-IMPORT. One active content PR at a time, no self-merge. Practice follows accepted/merged Lesson; Quiz follows accepted/merged Practice and owns final full N01 disposable integrated acceptance. Mít authors official Question Bank JSON (including answers, PO accepts public Git) outside frontend artifact at root question-bank/newbie/n01/ and canonical assessments, validates locally and submits PR. Git authoring source, Supabase runtime source. After reviewed/integrated content and approved compatible DEV activation/registry conditions, Mít is delegated N01 DEV import operator, prioritize Supabase MCP/plugin then authenticated Dashboard SQL Editor on project chqshdbntttxzrahlcma. Preserve reviewed snapshot/plan/dry-run/transactional apply/fingerprint/lock/coverage/version and target checks; local CLI and empty initializer restrictions unchanged, no direct INSERT or guard bypass. If safe method works, execute and verify without asking PO to manually import or reapprove the transport; if blocked, report precise error and request only necessary assistance. Stop on ambiguous apply or drift, re-read before retry. No independent PROD access, schema/role/security changes, incomplete draft activation or new release authority. No new schedule. Prior WC-HOSTED-01 operational gates remain separate; no actual DB mutation now.

## PO decision — non-blocking module implementation and parallel review (2026-12-13 ICT)

Approved repository-root sources/specifications/content-module-delivery-workflow.md v1.0, immutable blob 4afc96c379f7f9d0d4cfaba6885bfe0f3cd42499. Standing content-only rule for all explicitly approved module specs and task IDs. Lesson, Practice and Quiz each own a separate branch/PR; Mít continues eligible implementation immediately after handoff IN_REVIEW, without waiting for review or merge. Multiple open/in-review PRs allowed, one writer per task/branch. Prefer independent dev branches; if actual source dependency exists, pin the predecessor candidate and use a stacked PR with isolated diff; retarget/reconcile after predecessor integration. Only real missing/unstable technical dependencies or blocking findings hold affected work; record and report the blocker, continue independent parts. Architect/PO review in parallel. No self-merge, no duplicate work, no scope expansion; final merge requires accepted exact candidate, CI and integrated dependencies; N01 merge order remains Lesson -> Practice -> Quiz. Full module acceptance and hosted activation/import gates unchanged. N01-PRACTICE and N01-QUIZ implementation admitted now from approved specs/available Lesson candidate, even while PR #24 remains IN_REVIEW; prefer Practice before Quiz but no artificial dependency. Existing Codex ownership/merge hold on PR #24 remains. This later approval explicitly supersedes earlier serial admission, one-active-content-PR and stop-all-work-on-IN_REVIEW wording in N01 v1.0/v1.1, FIX-05, AGENTS, scheduler and workflow; preserve unrelated technical/operational rules. No new schedule, hosted mutation or release authority.

## PO decision — DEV-first N01 acceptance and simplified module delivery (2026-12-13 ICT)

Approved repository-root sources/specifications/content-module-delivery-workflow-v1.1.md, immutable blob c7fb3d7fa687a6322a8a13c7e0ec0f3416996734 (Module Delivery Workflow v1.1). This is the latest governing amendment for content acceptance/import; preserve earlier immutable approvals and historical evidence. N01 source PRs #24/#26/#27 are integrated on dev c5859ea8dc57766bd24574c736586acff51433e8; remaining final UI/content/runtime acceptance follows DEV activation, not before it. Mít claim N01-DEV-IMPORT now, reconcile actual compatible Hosted DEV core state, prepare coordinated N01 published source/manifest/bank, scoped publication PR with task-specific merge authorization after applicable exact CI and safety gates, then safe DEV-only dry run/apply/verification under existing publication contracts. No mandatory disposable Supabase/Docker rehearsal, no LOCAL-DEV-01, no additional routine import/transport approval, no direct inserts or guard bypass. Verify target, role, compatibility, fingerprints, coverage, transactional apply, actual DEV smoke and no unrelated writes; report only concrete blockers and never claim deferred evidence passed. PO reviews N01 actual UI/UX and full flows after import. Later approved modules: separate content PRs, MDX/JSON/Practice source review before PO merge, automated validation/CI retained, coordinated approved DEV publication/import without repeated manual UI acceptance for unchanged engines; targeted acceptance for new/materially changed components or behavior. Corrections use reviewed Git changes and incremental version-aware reimport. No new scheduler, PROD/main or unrelated authority.


## Practice UI authoring and visual acceptance — PO amendment 2026-12-15 ICT

Follow [Practice UI Design System v1.0](../sources/specifications/content-architecture/practice-ui-design-system.md) for every new/materially changed Practice in an authorized task. Define expected learner output and assessment before workspace; reuse existing shared primitives/Practice layouts, document exceptions, use internal gallery when available. Mít directly reviews actual candidate in browser, fixes visual issues, tests responsive/theme/locale/states and provides real screenshots before PR handoff. Browser-based visual acceptance is mandatory; new Playwright visual regression/screenshot comparison is optional. Retain existing automated tests, CI and business/persistence/security gates. [System Observation refinement](../sources/specifications/n01-system-observation-refinement.md) is the approved first reference design, not yet an implementation admission. This scoped amendment supersedes any earlier generic no-screenshot requirement for Practice; no change to existing task queue, release permissions or other content workflow.


## Standing Lesson UI and visual authoring amendment — 2026-12-15 ICT

[Lesson Content Design System v1.1](../sources/specifications/content-architecture/lesson-content-design-system.md) is mandatory for every authorized new or materially revised Lesson/Module Overview across all phases, not just N01. Immutable approved revision `07eae7a61f9934ad2891645872490cf02bd43ce6`. Choose presentation from learning objective/content semantics; check existing shared components and internal Learning Component Gallery before writing MDX; reuse/extend typed variants rather than authoring local CSS. Native Markdown primary, one-column Objectives/Takeaways, neutral Definition, optional Scenario, meaningful illustrated/compact cards, comparison pattern for paired contrasts, native tables and connected diagrams only when they add meaning. Never imply fixed sequence for parallel roles or repeat diagram/list without distinct information. Common Mistake shared layout must have at least 16px title-to-content, 8px subgroup-label-to-body and 16px group separation (rem equivalents). Preserve typography, theme tokens, responsive container layout, equal natural height/card edges, current shell and exact business contracts; no Stitch mock runtime or external libraries. Body → references → Knowledge Check → related Practice → previous/next is the authoritative order, superseding any older guide wording. Actual browser-based visual acceptance and screenshot evidence required, automated visual regression optional, existing CI/logic tests retained. Gallery isolated from public build. Visual-only changes do not change semantic content/version or canonical Summary. No blanket retrofit or new implementation authority from this guide alone. N01 first reference candidate follows the separately approved PR #33 amendment.

## Content Production Workflow v1.0 — scoped N01 delegation (PO 2026-12-16 ICT)

Follow [LS-01–LS-07](../sources/specifications/n01-lesson-standardization.md) for this admitted N01 Lesson 02–06 batch. Supersedes Architect-commits-Summary-first wording only for this task: Mít may prepare candidate Knowledge Summaries from verified research, current approved objectives and the Golden Reference, internally verify and freeze knowledge, then elaborate MDX on the same feature branch. Formal PO/Architect knowledge and visual acceptance remains at joint review of all five in one PR. Lesson 01 Summary v2 and existing source unchanged; no changed knowledge scope/semantic version/assessment without separate PO decision. Internal Playbook and research/agent/QA reports live outside learner content and deployed artifacts. Follow PDF Pipeline v2.1 integrated validator, identity/version/locale and lazy download; no binary PDF or new global completeness gate. The method is reusable in separately authorized modules, not independent authoring authority.

## PO-approved Content Production Workflow v2.0 (2026-12-16 ICT)

Follow [CP-01–09 / CP-R01–12](../sources/specifications/content-architecture/content-production-workflow.md) in all separately admitted lessons. Required envelope and existing design system retained; body follows topic, not a fixed order or L01 outline. No forced length, heading/page/component quota or repeated example. Research mechanisms/prerequisites/relationships, instructional design, standalone Summary, semantic presentation/gap analysis and distinct Educational and Technical QA. Use AR roles and KG verification; maintain approved scope. N01 candidate Summary then MDX exception retained in same #42, five together under [LS v1.1](../sources/specifications/n01-lesson-standardization.md). No change to formal knowledge approval, runtime or publication. New reusable components only after justified proposal and explicit approval. Historical introduction/example wording does not require separate headings; approved outer order remains.

## Question Production — PO-approved QP v1.0 (2026-12-17 ICT)

Follow [QP index](../sources/specifications/content-architecture/question-production/README.md) and linked QP-01–06 standards for all explicitly admitted question authoring/refinement. Shared verified CP knowledge, taught lesson/objective alignment and no independent competing research. Canonical root question-bank/<domain>/<module>/<lesson>.json; existing schema, stable IDs/version, CA-03/06/08, SYNC-02 CLI and actual runtime contracts. Independent non-author educational QA and exact integrated technical/CI gates; no new engine/schema/validator. Module Delivery v2.0 applies from N02: one module PR, PO approval and guarded publication. Scope-specific evidence compact, no duplicate research notes or bank. This supersedes outdated CMS/physical-path examples only where conflicting with implemented and approved QI/QP rules; no hosted authority.

## CP documentation organization v2.2 — 2026-12-17 ICT

Use [Lesson Production index](../sources/specifications/content-architecture/lesson-production/README.md) and its role-specific standards for current CP assignments. This reorganizes the approved CP v2.1 rules and shared-knowledge amendment without changing CP-01–09, authoring requirements, existing approval exceptions, validation, or publication. The previous CP path remains a navigation entry and pinned historical revisions remain intact.

## Practice Production — PO-approved PP v1.0 (2026-12-17 ICT)

Use [PP index](../sources/specifications/content-architecture/practice-production/README.md) and role-specific standards for separately admitted Practice. Shared CP knowledge, skill/observable outcome first, realistic synthetic tasks, feedback before score, client-first sandbox and demand-driven feature reuse. Existing assessment methods and completion/persistence contracts unchanged: FE learning feedback does not confer server-verified AUTOMATIC results. IndexedDB may persist sandbox state; no learner SQL/code/HTTP against Supabase or server. Existing CA-04/ENG-03/PL and module delivery gates remain authoritative. No blanket retrofit, dependency, runtime change, new task or hosted authority.

## PO-approved Module Delivery v2.0 — 2026-12-17 ICT

[One module, one PR](../sources/specifications/content-module-delivery-workflow-v2.0.md), approved immutable blob `1082239a8c950e6969c184d23ebbd7b70126af2c`, governs N02 and future explicitly admitted modules. It supersedes previous separate Lesson/Quiz/Practice parent/branch/PR and mandatory prior Practice specification wording for new module delivery only. One module parent, one branch, one content PR by default; CP/QP/PP internal workstreams, verified shared knowledge, independent non-author QA/review, exact candidate CI and explicit PO merge. PP-01 independently decides Practice need/count/form (none, one, several, inline, external); Mít reviews rationale internally, no routine per-exercise PO approval; explicit PO requirements and material scope/architecture/dependency/component approval gates remain. No mandatory Practice, separate workstream merge or child PR. Broad-impact shared change only via separately approved exception. DEV publication retains separate operational gates and minimal reviewed source activation PR only if actually required. No automatic hosted authority, pipeline activation, PROD, new scheduler or N01 retrofit. Historical approvals and existing active claims preserved.
