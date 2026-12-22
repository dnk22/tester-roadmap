# CA-02.4 — Lesson Architecture v0.4

<!-- docs-graph -->
```json
{
  "id": "LESSON-ARCHITECTURE",
  "kind": "specification"
}
```
<!-- /docs-graph -->

Date: 2026-12-12. PO approved LES01–LES15 with amendments to interleaved explanation/illustration and bilingual terminology. Design only; CONTENT-ARCH remains DRAFT for execution. Applies to Newbie and Foundation first, reusable for later domains. Follow [Content Hierarchy](../architecture/content/content-hierarchy.md), [Content Metadata](../architecture/content/content-metadata.md), [Navigation & Routing](../architecture/content/navigation-routing.md), [Product Terminology](../architecture/content/product-terminology.md), and [Learning Content Framework](../curriculum/learning-content-framework.md).

## 1. Page structure

- Learning header: breadcrumb, descriptive title, short description, optional estimated duration/difficulty, bookmark and progress using existing shared UI.
- Introduction and learning objectives: orient learners and establish measurable goals; prerequisites only where useful.
- Learning content: ordered concepts with explanation, examples, images, diagrams, comparison tables, screenshots, pseudocode/code and inline interactive simulations interleaved at the point of instruction. Do NOT separate knowledge into a theory-only block followed by a separate examples/illustrations block. Place a relevant visual/example/simulator directly next to the concept it explains; prioritize immediate understanding and meaningful interaction. Tester perspective and common mistakes may be integrated here wherever relevant.
- Key takeaways: concise lesson summary.
- References and related practice: credible sources, further reading, internal exercise where applicable, otherwise suitable external practice/reference links.
- Knowledge Check: mandatory randomized lesson quiz from centralized DB Question Bank filtered by domain/module/lesson; rendered at the end, after content/resources, before previous/next navigation. Completion rule unchanged (answer entire assigned set, >=50%). No access gate on next lesson.
- Previous/next navigation: published curriculum order, last lesson next to Chapter Quiz. Module Overview already contains the chapter knowledge summary; no duplicate trailing summary page.

Introduction, objectives, substantive knowledge, key takeaways, relevant references and Knowledge Check required. For newly admitted and expressly refined substantive lessons, [CP-QG01–10](../workflows/cp/content-production-workflow.md#po-amendment--hard-learning-experience-gates-2026-12-22-ict) require a worked example, meaningful non-prose representation and embedded learner decision/action with feedback. Prefer a format that aids comprehension, not a mandatory simulator, component type or rigid length/heading count. Separate Practice remains optional.

## 2. Teaching and language

Build from simple to more complex explanations; define necessary jargon, use realistic testing-oriented examples, distinguish assumptions/simulations from real observations and proven root causes. Original content with credible sources, no copying proprietary courses/exam banks. Teach what, why, how, application and common misconceptions. Align quiz questions to taught objectives. Accessibility, keyboard usability, mobile and light/dark rendering, legible labels and alt text required.

Vietnamese learning prose must be natural and readable, retaining necessary English professional terms and immediately following them with the Vietnamese meaning/explanation in parentheses rendered in a smaller, legible text size. Apply when introducing a term and where clarification is useful; avoid redundant repetition that impedes reading. English learning prose uses normal English terminology without compulsory Vietnamese glosses. Do not replace approved product navigation labels with technical architecture terms. Preserve the existing explicit Vietnamese fallback for unavailable translations. Exact reusable inline markup/component and typography token are pending implementation; glosses remain accessible text, not hover-only or image text.

Example VI: **Boundary Value Analysis** (phân tích giá trị biên) — parenthetical Vietnamese gloss visually smaller than the main term, at normal readable contrast. EN: **Boundary Value Analysis** — ordinary English prose. This example is a content convention, not a finalized CSS implementation.

## 3. Rendering and authoring

Retain Astro/Starlight, Git Markdown (.md for static content) / MDX (.mdx where interactive components needed). Prefer native paragraphs, headings, tables, lists, images, code blocks and existing Starlight/shared components. Extract reusable enhanced blocks only where actual reuse warrants it: objectives, takeaways, tester perspective, common mistakes, interactive blocks and related resources. Reuse existing UI rather than creating custom components for every heading. Automatically resolve quiz, references and related practice via validated metadata/Content Registry, not duplicated author-entered IDs or per-lesson hardcoded question sets. Registry contains relationships/identity; question delivery uses DB bank, not compiled answers duplicated in lesson body.

Illustrative source layout under website/src/content/docs/learn/<domainSlug>/<moduleSlug>/ with index.md for overview and lesson-slug.md/.mdx; assets under website/src/assets/learning/ and learning components under website/src/components/learning/. ENG-01 [WEB-03 Learning Engine](web-03-learning-engine.md) agrees frontmatter kind, shared registry, flexible authored body with automatic header/resources/quiz/navigation, native Starlight and minimal components. Actual renderer/locale integration follows checkpoint approval. Official authoring after Web Core acceptance. No premature new runtime or component library.

## 4. Inline interaction versus practice

Inline simulation helps explore a concept freely, is embedded beside that concept, and does not automatically create Practice attempts, separate persisted progress or completion. Dedicated Practice has explicit learning objective/task/workspace and applicable result/history; optional, not a learning completion gate. Shared pure logic/components where appropriate. Keep simulations labeled, deterministic where useful, safe, responsive and accessible; do not imply synthetic data is real. CA-02.5 [Interactive Content Architecture](interactive-content-architecture.md) agrees minimal typed registry, six candidate families, isolated local state, selective hydration and incremental delivery. Exact component schemas and first-slice inventory remain open.

## 5. Decision register

| ID | State | Decision |
|---|---|---|
| LES01 | AGREED | Website is primary detailed learning material, not PDF viewer |
| LES02 | AGREED | Header, interleaved learning content, end Knowledge Check |
| LES03 | AGREED | Introduction, objectives, substantive knowledge and key takeaways required |
| LES04 | AGREED | Interleave relevant examples, visuals, diagrams, code and simulations at each concept; meaningful interaction |
| LES05 | AGREED | Tester perspective when useful |
| LES06 | AGREED | Relevant credible references |
| LES07 | AGREED | Internal practice optional; related external resources if absent |
| LES08 | AGREED | End-of-lesson quiz |
| LES09 | AGREED | Markdown/MDX |
| LES10 | AGREED | Native Markdown and existing Starlight/shared components first |
| LES11 | AGREED | Distinguish inline simulation from practice |
| LES12 | AGREED | Automatically resolve quiz/practice using validated content relations |
| LES13 | AGREED | Product Terminology and Authoring Guide; natural VI with English professional terms + immediate smaller Vietnamese parenthetical explanations, normal EN |
| LES14 | AGREED | No rigid section count/length, no empty sections |
| LES15 | AGREED | Tester-oriented learning goals |

CA-02.5 agreed. Next in this thread: CA-04 Practice Architecture; CA-03 discussed separately. Exact implementation, first lesson tree, schema, component contracts, styling and publication remain pending. No official authoring/code/DB/release authorization.

## 6. PO-approved content-first amendment (2026-12-16 ICT)

[CP v2.0](../workflows/cp/legacy-entrypoint.md) clarifies LES01–15: outer Lesson shell and required objectives/knowledge/takeaways/references/Knowledge Check/related Practice/navigation standardized; intellectual body freely organized by topic, not a template. Introduction may be contextual prose, not compulsory separate heading or scenario. Current Lesson Design System order (references -> Knowledge Check -> related Practice -> navigation) prevails over earlier generic resources ordering. Interleave meaningful teaching aids at the point of need; scoped CP-QG minima apply without fixed headings, component inventory or length. Research and topic-specific Instructional Design precede Summary and presentation; Educational QA complements technical QA. Shared visual components added only on real reusable need and explicitly admitted scope. Existing content/assessment/publication contracts unchanged.
