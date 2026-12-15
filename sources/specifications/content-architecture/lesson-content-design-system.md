# Lesson Content Design System v1.0

PO approved design, 2026-12-15 ICT. Applies to Module Overview and Lesson content, initially N01 Overview and Lesson 01; reusable across later domains. Complements [CA-02.4](lesson-architecture.md), [CA-02.5](interactive-content-architecture.md), [CA-05](media-references-pdf.md) and [N01 content review](../n01-content-review-overview-lesson-01.md). Design approved, implementation not yet admitted. No new execution-queue entry or authority to change website source, publish or import content.

## 1. Principles and scope

Documentation-first, Markdown-first, accessible visual learning. Interleave relevant examples/visuals with concepts. Native prose should remain the primary reading surface; no compulsory cards, diagrams, or simulations per section. Intro, measurable objectives, substantive content, takeaways and references remain required by CA-02.4. Preserve established Lesson Header, references, Knowledge Check, Practice, and previous/next layout and behavior. Reuse Starlight, Astro, existing React islands, Lucide and semantic theme tokens; no new design library, dependencies, content engine or CMS. Scope CSS to authored learning content so that app shell, quizzes, practice and unrelated pages do not regress.

## 2. Content Foundation

Use Be Vietnam Pro and JetBrains Mono, existing 880px maximum content width, existing desktop padding and 16px mobile horizontal padding. Values below are approved targets in CSS rem-equivalent units at default 16px root; preserve zoom/user font scaling and responsive wrapping.

| Element | Size / line height (px) | Weight |
| --- | --- | --- |
| H1 | 30 / 40 | 700 |
| H2 | 24 / 32 | 700 |
| H3 | 20 / 28 | 600 |
| H4 | 18 / 26 | 600 |
| Body and lead paragraph | 16 / 28 | 400 |
| Table content | 14 / 22 | 400 |
| Caption | 13 / 20 | 400 |
| Inline code | 14 / 22 | 400 |

Paragraph spacing 16px; H2 before/after 40/16px, H3 before/after 24/12px; list item spacing 8px; figure before/after 24px. Avoid additive Starlight margins, preserve heading IDs/TOC hierarchy and single H1. Lead paragraph uses regular typography, not a mandatory callout. Native lists, headings, links, emphasis and code; Starlight syntax highlighting/copy retained. Native Markdown tables: subtle header fill, outer border, 8px radius, 12px cell padding; small tables fill available width, wide tables scroll within their own region with readable headers and accessible semantics, never cause page overflow. No ComparisonTable component solely for styling.

## 3. Learning blocks

- **LearningBlock**: typed Objectives and Key Takeaways variants (localized heading, icon, native list slot), soft semantic surface, no border, consistent spacing. Static objectives are not interactive completion checklists. Preserve meaningful heading semantics and accessible lists.
- **Term.astro**: improve existing inline component, English term weight 600; Vietnamese parenthetical gloss 0.875em, readable contrast, actual text and language attributes; introduce once and repeat where useful. English locale has no compulsory Vietnamese gloss. Preserve existing imports/contract unless coordinated migration is needed.
- **Definition.astro**: dedicated reusable public component explicitly approved for later phases; required term and definition content, optional gloss and localized label. Neutral subtle border, radius 12px, padding 12–16px; label Definition/Định nghĩa, prominent term, readable body slot. Keep semantic term/definition relation and support native Markdown content. Ordinary simple definitions may remain prose; no requirement to wrap all terms. Do not duplicate inline Term rendering logic.
- **LearningCallout.astro**: one shared typed component with Example, Tester Perspective and Common Mistake variants, common structure (icon, localized title, content slot), variant-specific semantic styling. Example: accent left rail and soft surface; Tester Perspective: subtle outlined box and flask icon; Common Mistake: warning label/icon and, where useful, clearly labeled misconception/correction with error/success markers. Content stays flexible; do not require every misconception to have two slots or every example to use a card. Use wrappers only if actual authoring ergonomics or semantic differences justify them, not three duplicated implementations. Variant labels/icons mapped centrally, no arbitrary author CSS/colors, no runtime business logic.
- Use existing semantic tokens and shared primitives. Reserve color for purpose; ensure text conveys meaning without color and icons are decorative when labels exist. No card nesting for decoration.

## 4. Visual and interactive learning

- ConceptGrid/ConceptCard: reusable noninteractive static cards for parallel concepts; subtle border, adaptive grid based on available content width (one column where narrow), optional icon/title/gloss/description. No button/link semantics without a real action.
- Figure: reusable semantic figure/figcaption, centered image or diagram, responsive size, optional caption, meaningful alt/accessible description, intrinsic dimensions where applicable; no universal Diagram Engine. Use existing SVG/assets, original diagrams and relevant attribution, readable labels in light/dark and mobile, no clipping. Large diagrams may scroll locally or have a readable fallback. Avoid extra borders around every visual.
- Inline simulation: reuse typed CA-02.5 registry and existing feature-specific components; React island only when interaction requires hydration; label synthetic observations, provide static explanatory fallback, local state/reset only. No Practice Attempt, grading/progress or business effects. Resource-usage mock in discussion is illustrative only, not an approved new simulator or model; no linear app-count-to-resource claims. Decide exact simulation needs per lesson.
- Module lesson list: single ordered list derived from canonical registry, numeric order, title, description and navigation affordance; replace duplicate authored table/generated grid when implementing N01 Overview. Optional guiding question only from an approved source, no duplicate catalog. Exact registry contract to verify during implementation.

## 5. Component boundaries and authoring

Prefer Astro static components and native Markdown. Suggested grouping under features/learning/content/: LearningBlock.astro, Definition.astro, LearningCallout.astro, ConceptGrid.astro, ConceptCard.astro, Figure.astro and lessonContent.css; reuse current Term.astro path unless a deliberate migration is warranted. Inspect existing components before adding files, prefer actual reuse and typed props/slots rather than a generic renderer, giant variant system or parallel component libraries. Preserve MDX imports, Starlight public APIs, pagefind and anchor navigation. Localize component labels via existing VI/EN dictionary using actual content locale, preserve explicit VI fallback. Use no inline user-generated HTML.

Approved Summary remains canonical knowledge under existing PDF path; author in supported plain Markdown, not Astro/MDX components. Web presentation elaborates the approved knowledge; PDF generator is not changed to evaluate components. Preserve semantic version rules (visual-only changes do not bump lesson versions), verified reference metadata and all Quiz/Practice relationships.

## 6. Review and acceptance (not an execution checkpoint)

Review actual N01 Overview and Lesson 01 manuscript before implementation handoff. Verify native tables, blocks, terms, figure, focus/keyboard, heading structure and anchors, content locale, themes, 320–1440px responsive layout, no overflow or duplicated lesson list. Verify scoped styles do not change existing Quiz/Practice/Header behavior. Follow existing frozen install, check/format/test/validate/build and targeted browser smoke; do not claim device acceptance without evidence. No task/checkpoint numbering, queue admission, source edits, hosted changes or release from this design approval alone.
