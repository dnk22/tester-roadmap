# Engineering — Content Authoring Guide v1.16

<!-- docs-graph -->
```json
{
  "id": "CONTENT-AUTHORING-GUIDE",
  "kind": "standard"
}
```
<!-- /docs-graph -->

## 1. Purpose and publication

Website is the primary, detailed learning experience, not a PDF viewer. Lessons teach Vietnamese readers from zero IT experience to independent testing practice. The currently implemented 5-level/12-phase taxonomy is historical baseline only. PO agreed a provisional skill-oriented 15-domain target in [CONTENT-ARCH v0.18](../engineering/modules/content/content-architecture.md). Follow the evolving target for design discussions; do not change runtime taxonomy, author official curriculum or invent module/lesson scope until applicable implementation/content approval. Demo fixtures are labeled and excluded from formal learning progress and official counts. Curriculum/lesson review precedes publication. PO decision 2026-12-12: Newbie and Foundation first, official authoring starts after WEB-03/04/05/06 Web Core acceptance, then approved module slices beginning N01; no need to complete all domains before release. Other domains deferred. Follow CONTENT-ARCH section 4A.

The approved Markdown Summary is the canonical lesson knowledge source, stored once at website/src/content/summaries/<domain>/<module>/<slug>.<locale>.md, outside Starlight docs/. Follow the approved CP/Module Delivery handoff and preserve formal knowledge approval and scoped candidate-first exceptions. The Summary should teach its core mechanism and representative example independently of the web. No generated PDF commit. Follow the [Lesson PDF Pipeline](../engineering/modules/learning/lesson-pdf-pipeline.md) and inspect the generated PDF under applicable CP gates.

## 2. Lesson convention

Use [Product Terminology](../engineering/modules/content/product-terminology.md) for learner-facing labels, localized descriptive titles and feedback. Do not expose technical IDs, architecture labels, dev fixtures or raw errors. Public navigation follows [CA-02.3](../engineering/modules/content/navigation-routing.md). Distinguish educational simulations from development demos; future Mock Exams are out of scope.

Follow [CA-02.4 Lesson Architecture](../engineering/modules/learning/lesson-architecture.md). A lesson should answer what, why, how and how to apply knowledge in testing. Start with introduction and objectives. Interleave theory with relevant examples, visuals, diagrams, code and simulations immediately at the concept being taught; do not separate theory and examples into two distinct blocks. Include tester perspective and common mistakes when useful. End the body with takeaways, then references, Knowledge Check, related Practice and previous/next links in the approved order. Do not force empty sections, fixed length or unnecessary simulations.

Vietnamese learning prose must be natural and readable, retaining necessary English professional terms and immediately following them with the Vietnamese meaning/explanation in parentheses rendered in a smaller, legible text size. Apply when introducing a term and where clarification is useful; avoid redundant repetition that impedes reading. English learning prose uses normal English terminology without compulsory Vietnamese glosses. Do not replace approved product navigation labels with technical architecture terms. Preserve the existing explicit Vietnamese fallback for unavailable translations. Exact reusable inline markup/component and typography token are pending implementation; glosses remain accessible text, not hover-only or image text. Define jargon before use; distinguish examples from standards, approximations from guarantees, symptoms from proven root cause. Use short paragraphs, headings and comparison tables; no walls of text or decorative images. Avoid claiming that completion equals professional seniority.

## 3. Authoring and relationships

Follow [CA-06 Versioning & Internationalization](../engineering/modules/content/versioning-i18n.md): stable IDs across locale, semantic versions only for substantive changes, current assessment version for module scope, question needs-review, no historical regrading. VI canonical learning content first; optional EN reviewed against current version, explicit coherent VI fallback. Preserve quiz assignment/version and compatible practice state on locale switch.

Prefer .md for static content, .mdx for components. Target logical frontmatter follows [CA-02.2 Content Identity & Metadata](../engineering/modules/content/content-metadata.md): id, moduleId, slug, title, description, order, status and optional fields as applicable. Existing phaseId/lessonId conventions remain implemented legacy until approved refactor; exact physical schema follows implementation. Stable IDs link questions and practices, not duplicated prose. Add lesson, local assets, references, question data and practice metadata/component if needed; navigation derives from metadata. A question or lab may not reference unpublished/nonexistent material unless isolated demo fixtures. Avoid broken links, duplicate IDs and unapproved publication.

## 4. Visual Learning

Follow [CA-05 Media, References & PDF Resources](../engineering/modules/learning/media-references-pdf.md): static Git/Astro assets, external videos, shared logical references and learner-facing Lesson PDF summaries. Follow the latest CA-05 amendment for repository storage and scope; final publication requirements and generation pipeline are subject to the separately approved checkpoint.

Follow [CP-QG01–10](cp/content-production-workflow.md#po-amendment--hard-learning-experience-gates-2026-12-22-ict) and [CA-02.5](../engineering/modules/learning/interactive-content-architecture.md). Every newly admitted or expressly refined substantive lesson needs a worked example, meaningful non-prose representation and embedded learner decision/action with feedback beside the concept. Use native predict-and-reveal when suitable or a functioning model if exploration matters. Reuse existing contracts; typed islands require accessible static fallback and isolated state. No new tracking, submission or completion effect, or arbitrary executable CMS/config.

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

[Learning Content Framework](../curriculum/learning-content-framework.md) governs each module. Lesson content and lesson quiz required; Question Bank is the only source for Learn and Review, logically organized by domain and classified by lesson. Each module begins with a combined Module Overview/knowledge summary and references/links to its lessons, followed by ordered lessons, and ends with a cumulative Module Quiz (Module Review); no separate trailing Module Summary. Every lesson ends with a small random completion quiz from the centralized Question Bank filtered by domain/module/lesson (default 5, configurable per CA-03). Module Quiz samples the same bank by domain/module across its lessons and evaluates module completion. Overview and module quiz are not ordinary lessons. Optional internal practice and references/external practice remain unchanged. The centralized question bank target is DB-backed and CMS-administered; exact schema, CMS timing and authoring/import path remain open. Lesson completion requires the full assigned lesson quiz >=50%; module completion requires all published lessons completed and designated module quiz >=50%. Quiz access not gated on all lessons; practice optional. Follow [CA-03 Question Bank & Assessment](../engineering/modules/quiz/question-bank-assessment.md): Module Quiz default 10 configurable, at least one question per published lesson; random without duplicates, fixed assigned sets, no publication with insufficient eligible questions. Target authoring inventory 10–15 per lesson when count is 5, not a mandatory quota. Physical persistence/API/version rules remain open. Each question has a unique ID, clear stem, options, correctAnswers and an explanation. Distractors should test misconceptions, not tricks. Match question difficulty to learning objective. Add relevant verified further-reading links in quiz explanations where available, and in lessons. Multiple-choice must make selection instructions clear; do not use ambiguous single-choice. Single Choice and Multiple Choice only in MVP; safe limited Markdown and exact-match equal-weight grading. Custom Quiz may show per-question feedback; designated Lesson/Module Quiz feedback follows full submission. Validated import or minimal Question CMS first; no full CMS prerequisite. Quiz is self-study, not secure examination.

Follow [CA-04 Practice Architecture](../engineering/modules/practice/practice-architecture.md): developer-authored FE features grouped by simulator/sandbox/editor/project, canonical Git definition, allowlisted typed registry, reuse actual components and no Practice CMS Builder. Automatic account grading is independently backend-validated; self-assessment and unassessed exercises accurately labeled. Internal practice is optional. When absent, provide relevant external practice or reference links; do not create an artificial lab or claim completion from clicking a link. Flag missing suitable resources rather than invent links. Practice requires a defined objective, requirement, task, example data and reset when stateful. Include hint/solution or rubric when useful. Intentional defects are isolated and documented in solutions, not in core site. A learner may discover a valid unexpected defect: accept evidence rather than assuming the seeded list is exhaustive. No real credentials, production requests or personal data. Link back to relevant lessons; explain limitations of simulations.

## 7. Content Quality Gate

[CA-08 Content Validation & Acceptance](../engineering/modules/content/validation-acceptance.md) is the agreed five-gate acceptance policy. Review actual learning quality, question pedagogy, interactive accuracy, applicable technical/security regression and publication readiness. Record evidence and N/A reasons, no waivers for blocking defects. First selected slice Newbie/N01; no authoring until explicit scope approval.

Follow [CA-07 Content Publication Pipeline](../publication/content-publication.md): generated manifest, derived registry, validated bank import and eligible assessment coverage, reviewed incremental release, no automatic hosted PROD writes from build, explicit PO release approval. Physical tooling and cutover remain pending.

Before publishing, verify:
- Facts against credible sources; terminology and examples correct for level.
- Introduction, objectives, theory, summary, references complete.
- Worked example, meaningful representation and embedded learner feedback at the point of need; resolve located density issues without removing necessary explanations. No decorative or shell/quiz substitute.
- Vietnamese natural prose retains professional English terms with immediately following smaller, legible Vietnamese parenthetical explanations; English prose normal.
- Tester Perspective where appropriate, common misconceptions corrected.
- Images clear, attributed/licensed, accessible and responsive; links verified.
- Every lesson has a random question-bank quiz scoped to its domain/module/lesson; every module has combined overview/summary and cumulative module completion quiz; quiz answers/explanations and relevant links independently checked; optional internal lab requirements/tasks/reset sound, or relevant external resources supplied.
- No missing assets, duplicate IDs, broken internal links or unapproved scope; learner-facing product terminology and localization correct; no development fixtures or unfinished features in official navigation.
- Independently inspect actual full pages and files on exact candidate, desktop/mobile, applicable themes/locale and fallback, keyboard/focus; exercise each changed interaction and record outcomes and MP evidence alongside actual PDF. Missing required verification blocks handoff.
- After acceptance and explicit activation, validate current approved Summary identity/version/locale with Lesson work; no binary PDF required. N01 completeness remains deferred until PDF-07.

Complete independent stage QA and AR-08 review before PO/Architect handoff. PO decides material scope, educational choices and acceptance, not routine layout QA. Preserve evidence for approved changes. WEB-01 only tests capability using explicit demos. Full authoring UI helpers and published course content come later.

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

Follow repository-root docs/curriculum/newbie/n01/n01-content-production.md v1.0, immutable blob 9f843c3e059174ab6493e866f82e0bd7e7d4ef36, and origin/dev queue. N01 only, six approved lesson objectives, three separate sequential PRs Lesson/Quiz/Practice. Keep all normal builds unpublished until separate coordinated activation approval; use disposable local preview/validation. Each part stops IN_REVIEW for Architect/PO acceptance before merge and next part, no Mít self-merge. Existing actual canonical contracts supersede older illustrative paths. No hosted operations or other modules. See execution protocol.

## Environment-based content visibility

Follow [Content Visibility v1.0](../publication/content-visibility.md).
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

## PO decision — N01 Content Delivery v1.1 (2026-12-13 ICT) — historical

Completed N01 checkpoint-specific approval and evidence: [original record](https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/engineering/content-authoring-guide.md). For current module work use [Module Delivery v2.0](module-delivery/content-module-delivery-workflow-v2.0.md); N01-specific publication/operator authority and remaining acceptance are preserved in the exact queue/approval records. Do not re-admit old authoring work from history.

## PO decision — non-blocking module implementation and parallel review (2026-12-13 ICT) — historical

Completed N01 checkpoint-specific approval and evidence: [original record](https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/engineering/content-authoring-guide.md). For current module work use [Module Delivery v2.0](module-delivery/content-module-delivery-workflow-v2.0.md); N01-specific publication/operator authority and remaining acceptance are preserved in the exact queue/approval records. Do not re-admit old authoring work from history.

## PO decision — DEV-first N01 acceptance and simplified module delivery (2026-12-13 ICT) — historical

Completed N01 checkpoint-specific approval and evidence: [original record](https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/engineering/content-authoring-guide.md). For current module work use [Module Delivery v2.0](module-delivery/content-module-delivery-workflow-v2.0.md); N01-specific publication/operator authority and remaining acceptance are preserved in the exact queue/approval records. Do not re-admit old authoring work from history.

## Practice UI authoring and visual acceptance — PO amendment 2026-12-15 ICT

Follow [Practice UI Design System v1.0](../engineering/ui/design-system.md) for every new/materially changed Practice in an authorized task. Define expected learner output and assessment before workspace; reuse existing shared primitives/Practice layouts, document exceptions, use internal gallery when available. Assigned children inspect and test the browser candidate, capture screenshots, fix findings and independently retest in their respective roles. Mít coordinates and checks evidence. Browser-based visual acceptance is mandatory; new Playwright visual regression/screenshot comparison is optional. Retain existing automated tests, CI and business/persistence/security gates. [System Observation refinement](../curriculum/newbie/n01/n01-system-observation-refinement.md) is the approved first reference design, not yet an implementation admission. This scoped amendment supersedes any earlier generic no-screenshot requirement for Practice; no change to existing task queue, release permissions or other content workflow.


## Standing Lesson UI and visual authoring amendment — 2026-12-15 ICT

[Lesson Content Design System v1.1](../engineering/standards/component-standards.md) is mandatory for every authorized new or materially revised Lesson/Module Overview across all phases, not just N01. Immutable approved revision `07eae7a61f9934ad2891645872490cf02bd43ce6`. Choose presentation from learning objective/content semantics; check existing shared components and internal Learning Component Gallery before writing MDX; reuse/extend typed variants rather than authoring local CSS. Native Markdown primary, one-column Objectives/Takeaways, neutral Definition, optional Scenario, meaningful illustrated/compact cards, comparison pattern for paired contrasts, native tables and connected diagrams only when they add meaning. Never imply fixed sequence for parallel roles or repeat diagram/list without distinct information. Common Mistake shared layout must have at least 16px title-to-content, 8px subgroup-label-to-body and 16px group separation (rem equivalents). Preserve typography, theme tokens, responsive container layout, equal natural height/card edges, current shell and exact business contracts; no Stitch mock runtime or external libraries. Body → references → Knowledge Check → related Practice → previous/next is the authoritative order, superseding any older guide wording. Actual browser-based visual acceptance and screenshot evidence required, automated visual regression optional, existing CI/logic tests retained. Gallery isolated from public build. Visual-only changes do not change semantic content/version or canonical Summary. No blanket retrofit or new implementation authority from this guide alone. N01 first reference candidate follows the separately approved PR #33 amendment.

## Content Production Workflow v1.0 — scoped N01 delegation (PO 2026-12-16 ICT)

Follow [LS-01–LS-07](../curriculum/newbie/n01/n01-lesson-standardization.md) for this admitted N01 Lesson 02–06 batch. Supersedes Architect-commits-Summary-first wording only for this task: Mít may prepare candidate Knowledge Summaries from verified research, current approved objectives and the Golden Reference, internally verify and freeze knowledge, then elaborate MDX on the same feature branch. Formal PO/Architect knowledge and visual acceptance remains at joint review of all five in one PR. Lesson 01 Summary v2 and existing source unchanged; no changed knowledge scope/semantic version/assessment without separate PO decision. Internal Playbook and research/agent/QA reports live outside learner content and deployed artifacts. Follow PDF Pipeline v2.1 integrated validator, identity/version/locale and lazy download; no binary PDF or new global completeness gate. The method is reusable in separately authorized modules, not independent authoring authority.

## PO-approved Content Production Workflow v2.0 (2026-12-16 ICT)

Follow [CP-01–09 / CP-R01–12](cp/legacy-entrypoint.md) in all separately admitted lessons. Required envelope and existing design system retained; body follows topic, not a fixed order or L01 outline. No forced length, heading/page/component inventory or repeated examples; scoped CP-QG teaching minima still apply. Research mechanisms/prerequisites/relationships, instructional design, standalone Summary, semantic presentation/gap analysis and distinct Educational and Technical QA. Use AR roles and KG verification; maintain approved scope. N01 candidate Summary then MDX exception retained in same #42, five together under [LS v1.1](../curriculum/newbie/n01/n01-lesson-standardization.md). No change to formal knowledge approval, runtime or publication. New reusable components only after justified proposal and explicit approval. Historical introduction/example wording does not require separate headings; approved outer order remains.

## Question Production — PO-approved QP v1.0 (2026-12-17 ICT)

Follow [QP index](qp/README.md) and linked QP-01–06 standards for all explicitly admitted question authoring/refinement. Shared verified CP knowledge, taught lesson/objective alignment and no independent competing research. Canonical root question-bank/<domain>/<module>/<lesson>.json; existing schema, stable IDs/version, CA-03/06/08, SYNC-02 CLI and actual runtime contracts. Independent non-author educational QA and exact integrated technical/CI gates; no new engine/schema/validator. Module Delivery v2.0 applies from N02: one module PR, PO approval and guarded publication. Scope-specific evidence compact, no duplicate research notes or bank. This supersedes outdated CMS/physical-path examples only where conflicting with implemented and approved QI/QP rules; no hosted authority.

## CP documentation organization v2.2 — 2026-12-17 ICT

Use [Lesson Production index](cp/README.md) and its role-specific standards for current CP assignments. This reorganizes the approved CP v2.1 rules and shared-knowledge amendment without changing CP-01–09, authoring requirements, existing approval exceptions, validation, or publication. The previous CP path remains a navigation entry and pinned historical revisions remain intact.

## Practice Production — PO-approved PP v1.0 (2026-12-17 ICT)

Use [PP index](pp/README.md) and role-specific standards for separately admitted Practice. Shared CP knowledge, skill/observable outcome first, realistic synthetic tasks, feedback before score, client-first sandbox and demand-driven feature reuse. Existing assessment methods and completion/persistence contracts unchanged: FE learning feedback does not confer server-verified AUTOMATIC results. IndexedDB may persist sandbox state; no learner SQL/code/HTTP against Supabase or server. Existing CA-04/ENG-03/PL and module delivery gates remain authoritative. No blanket retrofit, dependency, runtime change, new task or hosted authority.

## PO-approved Module Delivery v2.0 — 2026-12-17 ICT

[One module, one PR](module-delivery/content-module-delivery-workflow-v2.0.md), approved immutable blob `1082239a8c950e6969c184d23ebbd7b70126af2c`, governs N02 and future explicitly admitted modules. It supersedes previous separate Lesson/Quiz/Practice parent/branch/PR and mandatory prior Practice specification wording for new module delivery only. One module parent, one branch, one content PR by default; CP/QP/PP internal workstreams, verified shared knowledge, independent non-author QA/review, exact candidate CI and explicit PO merge. PP-01 independently decides Practice need/count/form (none, one, several, inline, external); Assigned independent QA checks rationale and Mít checks evidence; no routine per-exercise PO approval; explicit PO requirements and material scope/architecture/dependency/component approval gates remain. No mandatory Practice, separate workstream merge or child PR. Broad-impact shared change only via separately approved exception. DEV publication retains separate operational gates and minimal reviewed source activation PR only if actually required. No automatic hosted authority, pipeline activation, PROD, new scheduler or N01 retrofit. Historical approvals and existing active claims preserved.

## F01 learning-experience calibration — PO-approved 2026-12-22 ICT

Use the existing [CP workflow](cp/content-production-workflow.md) and applicable role standards for future admissions. Anti-patterns from F01: writing long prose first then adding a generic table/disclosure to pass a gate; using the same reveal pattern regardless of learning need; hiding essential teaching diagrams to count interactions; accepting PDF generation without reviewing final pages. Design comprehension and presentation before implementation, use meaningful examples/representations/actions with feedback, inspect actual initial and revealed states and all affected PDF pages, and route located material findings to the responsible owner for independent retest. A sparse but readable PDF tail or naturally long lesson is not automatically a material failure. No new count targets, component/runtime/DB changes, mandatory artifact, retroactive reopening or automatic module admission. Mít coordinates only; existing independent QL/CP/MP gates remain binding.
