# Lesson Content Design System v1.4

<!-- docs-graph -->
```json
{
  "id": "LESSON-CONTENT-DESIGN-SYSTEM",
  "kind": "standard"
}
```
<!-- /docs-graph -->

PO-approved 2026-12-15 ICT, extends v1.2 with approved Overview Layout OL-01–OL-12; retains v1.2 lesson rules. Standing standard for all authorized Domain Overview, Module Overview and Lesson work across Newbie, Foundation and later domains/phases. N01 Overview and Lesson 01 are the first reference implementation, not the limit of applicability. Approved after comparing first-pass Lesson screenshot with Stitch HTML; Stitch is visual inspiration, not a runtime, content or architecture source. Complements CA-02.4, CA-02.5, CA-05, CA-06 and [N01 content review](../curriculum/newbie/n01/n01-content-review-overview-lesson-01.md). Implementation only within separately approved tasks; this document alone does not admit blanket refactors or publication.

## 1. Principles and scope

Documentation-first, Markdown-first, accessible Visual Learning. Start with approved knowledge/objective, then choose the representation that best teaches it. Native prose is the primary reading surface; interleave relevant examples, visuals, diagrams, code and simulations where useful. No compulsory card, icon, diagram or simulation per concept/section, no decorative nesting. Avoid duplicating the same explanation in a diagram and adjacent list unless the second representation adds information or necessary accessible equivalent. Preserve intro, measurable objectives, substantive content, takeaways, references and established Knowledge Check, related Practice and navigation contract. Preserve existing app shell, Account Popup, Sidebar, Breadcrumb, TOC, Lesson Header (metadata left, PDF right, bookmark near title) and footer ordering: body → references → Knowledge Check → related Practice → previous/next. Do not copy Stitch HTML/CSS/JS, mock data or actions; no change to Quiz Engine (5 questions per designated Lesson Quiz when defined that way; actual assessment definition authoritative; current pass threshold 50%), PDF runtime, storage, persistence, auth, publication or version guards. Unavailable Quiz state is a separate review, not remedied with mock questions or unrelated UI change.

Existing Component First: audit shared components, style contracts and gallery before authoring. Reuse or extend a narrow typed variant before creating a duplicate. Astro-first static content and native Markdown, React islands only for real interactions. Follow the [System Color Foundation v1.0](ui-color-foundation.md) for all color roles, including icon tiles and Example backgrounds. Existing Starlight, Be Vietnam Pro, JetBrains Mono, Lucide and semantic theme tokens. No Tailwind CDN, new fonts/icon pack/dependencies, separate theme, generic diagram/form/learning renderer, new CMS, or per-lesson CSS to reproduce a shared pattern. Shared components may not import feature-specific lesson content. Scope rules to authored learning content; preserve app shell, quiz/practice UI, unaffected content, search and routes.

## 2. Content Foundation

880px existing maximum content width, existing desktop shell padding and 16px mobile horizontal padding. All size targets are rem equivalents at default 16px root; honor zoom and wrapping. Do not shrink lesson prose to Stitch's 13–14px density. Maintain existing theme and semantic roles (neutral knowledge, accent for illustrative emphasis, warning for pitfalls, error/success only for specifically labeled incorrect/correct or actual outcome). No literal palette replacement; use token contrast in both themes.

| Element | Size / line height (px) | Weight |
| --- | --- | --- |
| H1 | 30 / 40 | 700 |
| H2 | 24 / 32 | 700 |
| H3 | 20 / 28 | 600 |
| H4 | 18 / 26 | 600 |
| Body and lead paragraph | 16 / 28 | 400 |
| Concept card title | 16 / 24 | 600 |
| Concept card description | 15 / 24 | 400 |
| Table content | 14 / 22 | 400 |
| Caption | 13 / 20 | 400 |
| Inline code | 14 / 22 | 400 |

Paragraph spacing 16px; H2 before/after 40/16px, H3 before/after 24/12px; lists 8px between items; figure before/after 24px. Use existing spacing scale 4/8/12/16/24/32/40px. Avoid additive Starlight descendant/sibling margins; container owns spacing. Preserve single H1, heading levels/IDs/TOC and native lists, links, code and emphasis, Starlight highlighting/copy. Native Markdown tables: subtle header fill, semibold header, soft outer/row borders (no heavy vertical grid), radius 8px, 12px padding, cell top alignment, readable text; ordinary tables fill width, genuinely wide tables scroll locally with accessible semantics. No arbitrary column widths per author, no page overflow, no ComparisonTable solely for styling.

## 3. Shared content blocks

### LearningBlock

Objectives and Key Takeaways retain two typed variants of one component, neutral soft surface without heavy border, one column for coherent sequential reading (also desktop), clear localized heading, consistent icon/list indentation. Objectives use small native accent-colored dot markers aligned to the first text line, never check icons, pseudo-element overlays, interactive checkboxes or completed progress. Wrapped text uses a hanging indent without marker overlap. Takeaways use consistent meaningful list markers. Heading-to-list gap 12px; list items 8px; padding 16px (responsive and token-based). Preserve accessible native list/heading semantics. Do not break individual objectives into separate bordered cards or default two-column takeaways.

### Term and Definition

Term.astro retains existing contract: English technical term weight 600; Vietnamese parenthetical gloss 0.875em, readable contrast, actual text, correct lang; introduce once and repeat where useful, no compulsory gloss in EN. Preserve existing imports. Definition.astro remains dedicated separate reusable component; required term and semantic definition slot, optional gloss, localized Definition/Định nghĩa label with restrained neutral book icon. Neutral soft surface (no accent rail competing with Example), radius 12px, padding 12–16px, label → term → definition on same aligned content edge; no additional indentation on explanation. Clear term emphasis, restrained 4–8px internal gaps and ordinary readable definition body. Maintain term/definition semantics and native Markdown slot. Reuse Term logic, not duplicate renderer. Simple definitions may stay prose; do not force every term into block.

### LearningCallout

One shared typed component; localized labels/icons and variant-specific semantic treatment mapped centrally. Content remains flexible native Markdown slot; optional narrow typed fields/slots only when useful. Do not introduce one duplicate component per variant or arbitrary author CSS/color.

- Scenario: optional introduction or contextual situation, neutral subtle surface/outline, meaningful optional contextual Lucide icon in compact accent tile; localized title where helpful, icon and localized title share one header row; the body starts below and spans the full inner width at every viewport, aligned with the header's leading edge. Use an 8px header icon gap and 12px header/body gap. Plain lead paragraph remains valid/default when no meaningful scenario.
- Example: accent left rail, subtle accent surface, compact icon and label followed by readable body, clear heading/body separation; use emphasis for the actual illustrative distinction. Do not turn ordinary prose into repeated colored panels.
- Tester Perspective: subtle neutral outline and flask icon, localized label and flexible content. Use a side-by-side contrast when the content benefits from comparison (see section 4); not all perspectives require a pair.
- Common Mistake: warning semantic label/icon, subtle neutral or warning treatment; not an error-red container. Optional structured misconception/correction sections use explicit labels with a red CircleX and green CircleCheck respectively, decorative 18px icons aligned beside the labels with an 8px gap. The green icon identifies an appropriate check, not an observed successful outcome. Keep label/body text neutral and do not add these icons to a simple unstructured callout or an unverified hypothesis. **Mandatory spacing**: at least 16px between callout header/title row and first content group; at least 8px between each subgroup heading (e.g. “Nhầm lẫn”, “Cách kiểm tra phù hợp”) and its body text; at least 16px between misconception and correction groups, with optional divider within that gap. Maintain label/body alignment, no glued bold inline label followed immediately by long body. If using simple single body slot, still apply header-to-body gap. Use explicit shared layout gaps, normalize nested Markdown margins so spacing remains correct at every viewport/locale/theme; no empty spacer markup or per-lesson overrides. These rem-equivalent minimums are normative, not screenshot-dependent. In other callouts keep 8–12px header/body separation and consistent icon alignment.

## 4. Visual learning components

### ConceptGrid / ConceptCard

Static noninteractive cards for parallel concepts, not links/buttons unless there is real navigation outside this contract. Existing grid owns natural row stretch, all child margins, spacing and column sizing; use minmax(0,1fr), min-inline-size:0, adaptive container width and one column when narrow. Keep all cards in same row aligned at top and bottom with equal natural height; no fixed heights, truncation, arbitrary viewport-only breakpoints or extra sibling margin from Starlight. Optional footer/example can align at bottom when appropriate; no forced footer in all cards. Keep internal title/gloss/body alignment and consistent icon size. Subtle border/radius 12px, padding 16px, gap 8–12px, shared theme tokens. Three narrowly typed visual variants on same ConceptCard:
- default: plain content with optional meaningful icon when appropriate.
- illustrated: icon above title in compact accent tile, 32–36px tile and 18–20px icon, for concrete objects (desktop/laptop/smartphone).
- compact: icon adjacent to title/gloss, for classification, parallel roles or comparisons.

Icon, gloss and example are optional. Follow approved Term language conventions without repeated clutter. Preserve existing props/imports when feasible; extend narrow variants, not a parallel card family. No decorative icon mandatory, no CSS override per MDX file. Ensure longer VI/EN titles wrap without clipping or shifting sibling top edges.

### ConceptComparison

Reusable paired comparison pattern for contrasting two concepts or examples: equal natural height, meaningful labels, optional icons, Markdown content, neutral/contrast/misconception-correction semantics. One column on narrow container, clear reading order. Reuse ConceptGrid/Card and shared primitives; if existing typed components satisfy the entire pattern, document their composition as ConceptComparison rather than inventing an unnecessary wrapper. If a wrapper is needed use ConceptComparison.astro, no duplicate card CSS. Do not conflate a plausible unverified hypothesis with an error: label unsupported conclusion versus observed evidence accurately. Use success/error markers only where right/wrong is actually established; accent or neutral for evidence. Examples: vague vs reproducible Bug Report, incomplete vs complete Test Case, status-only inference vs response verification, unclear vs testable requirement. No replacement for native attribute tables.

### Figure

Existing Figure owns semantic figure/figcaption, centering, responsive dimensions, caption, accessible description/alt, intrinsic dimensions where applicable. Relationship or causal/sequence arrows must convey an actual relationship, not mere decorative grouping. Use asset/lesson-specific semantic diagrams or original SVG, no universal Diagram Engine. Readable labels, meaningful fallback, theme contrast, local overflow if inherently wide; no clipping, tiny raster text or extra frames by default. For Camera ↔ OS ↔ Hardware use clear icons, meaningful bidirectional connectors and simplified-model caveat; adapt layout to narrow available width without losing relationship. For parallel roles (Input, Processing, Output, Storage) use unnumbered compact role grid rather than numbered linear sequence; retain caveat that roles may overlap/repeat or differ in order. A true ordered procedure may still use native ordered list or diagram with justified arrows.

### Inline simulation / module list

Preserve CA-02.5 typed registry and local-only interaction/reset, label synthetic data, static explanatory fallback; no Practice Attempt/grade/progress effect. No new Lesson 01 simulator or linear app-count-to-resource model. Module Overview single canonical registry-derived ordered lesson list (numeric order, title, description, navigation); no duplicate authored table/cards/catalog. Guiding question only if approved source supplies it.

## 5. Authoring and component selection contract (all phases)

| Knowledge need | Default representation |
| --- | --- |
| Explanation | Native Markdown, Term |
| Important definition | Definition |
| Parallel objects/types/roles | ConceptGrid + ConceptCard |
| Two meaningful contrasting examples | ConceptComparison pattern |
| Multiple properties or tabular comparisons | Native Markdown table |
| Real relationship, ordered process or visual | Figure / native ordered list |
| Context or example | LearningCallout scenario/example |
| Misconception / correction | LearningCallout common mistake |
| Testing implications | LearningCallout tester perspective, paired comparison if appropriate |
| Meaningful interaction | Approved CA-02.5 feature-specific simulation |

Inspect existing shared components and gallery first. Author content, not layout CSS. State component reuse, variant selection and justification of genuinely new component in PR; fix shared alignment at owning layer, not local lesson markup. Preserve semantic headings/anchors, Pagefind, actual content locale and explicit VI fallback, typed i18n, actual alt/label text. Existing shared location features/learning/content and Term path preferred; use established UI Foundation rather than second design system. No inline user-generated HTML.

Canonical approved Summary stays independent plain Markdown, no Astro evaluation or duplicated content source; visual-only changes do not bump lesson or assessment version, rewrite Summary meaning, reference metadata, stable IDs or relationships. Web elaboration remains faithful to approved knowledge. Maintain actual PDF lazy download and exact-version matching. Future new/changed lessons follow v1.3 within their authorized scope; no mandate to retrofit unrelated lessons all at once.

## 6. Learning Component Gallery (internal)

Provide a small isolated development/test fixture using actual shared components and native Markdown, not duplicated mock implementations. Include Definition, Term, both LearningBlock variants, all four callouts (including simple and structured Common Mistake), default/illustrated/compact cards and mixed-length equal-height rows, paired neutral/contrast patterns, table, Figure with connectors and native prose; long VI/EN/fallback text, narrow/wide containers and both themes. Reuse existing isolated fixture infrastructure and shared UI conventions; coordinate with Practice gallery but no dependency on PR #34 or duplicated production route. No Storybook, dependency, public catalog/search/manifest/static production output, database access or learner state. Use synthetic text, accessible navigation as needed. Gallery helps developers inspect patterns; it never replaces actual Lesson browser review.

## 7. Browser-based visual acceptance and release gates

Assigned qualified children operate the browser on the exact candidate; AR-07 independently verifies and Mít coordinates and checks evidence: full Overview and Lesson screenshot, representative unchanged lesson, gallery variants, 320/390/768/1024/1440px, actual container widths with sidebar/TOC open/closed where applicable, Light/Dark, VI/EN or honest VI fallback. Check visual hierarchy, readable text, token use, no overflow, equal row card heights/top/bottom alignment with unequal content lengths, required Common Mistake gaps (header 16, label/body 8, groups 16), no clipped diagram labels, appropriate native tables, one H1, stable anchors, keyboard/focus, no duplicate list or content, no shell/quiz/practice regressions. Check actual lazy matching-version PDF download; no stale/mismatched download, no mock state. Provide screenshot evidence of key blocks and full pages; describe viewport/theme/locale/state/SHA and actual limitations, fix in-scope defects and recheck. PO/Architect final independent review before merge.

Browser-based visual acceptance is mandatory for new/materially changed Lesson work. Automated visual regression/new Playwright screenshot comparison optional, not a per-lesson requirement. Retain current CI, existing browser smoke/geometry assertions, security/data/business tests; add targeted automated coverage only where meaningful. Existing frozen install, check, format:check, test, validate:content, pdf:validate, build, artifact verification and relevant smoke remain. Verify gallery not shipped, exact version and unchanged manifest/business contracts for visual-only correction. No claim of real device tests without evidence. For CP-QG lessons, require exact-candidate full-page and interaction outcomes in [CP-07/09](../workflows/cp/lesson-technical-validation.md) and MP; gallery or source alone does not count. If authorized browser or evidence is unavailable, report NOT_RUN/BLOCKED and leave acceptance pending. No self-merge or hosted mutation merely from design approval.

## 8. PO-approved v1.2 corrective acceptance (2026-12-15 ICT)

Real iPhone Safari findings after PR #33 integration: Scenario uses a single header row and full-width body; Objectives native dot markers replace overlapping circle checks; structured Common Mistake uses red X and green check icons beside its two labels, preserving 16/8/16px gaps. Definition label, term and body align on the same leading edge, including Starlight `dd` margins/padding. Example and icon tiles use the subtle accent surface in both themes; preserve neutral prose and accent rail. Validate all affected shared variants in gallery and real pages, including mobile Safari where available, 320/390/768/1024/1440px, both themes, no overflow, no clipped labels or marker overlap. Capture actual screenshots; report missing device evidence separately. UI-only: no lesson/summary/PDF/version/manifest or business changes.

## 9. PO-approved v1.3 Overview Layout amendment (2026-12-15 ICT)

[Overview Layout Architecture v1.0](overview-layout-architecture.md), original design blob `8e35e35bad7755871630dc1ed6c5f261461b992c`; current execution-admitted blob `586ad7c57299e543335d8d08ae21613da711e842`, defines OL-01–OL-12 and is binding for future authorized overview work. Apply the same learning-content foundation to Domain and Module, single shared header presentation, canonical ordered chapter/lesson link-card lists, meaningful optional progress only from existing confirmed owner-scoped data, actual Chapter Quiz CTA, existing adaptive breadcrumb and Starlight TOC/anchors, footer links, single SSR ownership, and isolated gallery/browser acceptance. Preserve all v1.2 lesson content, component and visual rules. Reuse actual shared components from Practice PL-01/02/08 after PR #34 is merged; do not create parallel header/breadcrumb/card implementations. The dependency applies specifically to LEARN-OVERVIEW-01; existing independent gallery and Practice work remains authorized only by its own task. Design approved; both prior execution HOLD conditions were satisfied on 2026-12-15 ICT: PR #34 merged at `5866be22b4d3359eecc00aba8d83999a0642dffa` and PO explicitly assigned LEARN-OVERVIEW-01 to Mít. Implementation Status governs claim and scoped implementation; this documentation amendment itself does not change application source. No manuscript, PDF, manifest, data, publication or CL catalog scope authorization.

## 10. Content-first / Component-standardized amendment (2026-12-16 ICT)

Follow [CP v2.0](../workflows/cp/legacy-entrypoint.md) CP-R01–12. Standardize visual/semantic contracts of the existing shared blocks, typography/tokens, tables/code/figures and shell/mandatory envelope; do not standardize Learning Content narrative, heading order/count, scenario, length, examples or component inventory. L01 design and quality reference only. Objectives at beginning; takeaways at end of knowledge; references, Knowledge Check, related Practice and navigation retain approved v1.3 order and actual relationships. Topic-specific instructional design first; choose representation per concept while meeting scoped [CP-QG03–06](../workflows/cp/lesson-presentation-standard.md) minima. Shell, icons and decorative content do not qualify; native action and meaningful feedback can serve without a simulator. If existing Markdown/component cannot express recurring semantic content, submit Component Gap Proposal with consumers, reuse rationale, contract/design/accessibility/gallery/regression; one-off conceptual figure may stay asset. Implementation requires explicit approval, no per-lesson CSS or new shared UI in N01 #42. Educational QA required separately from visual/technical acceptance. Existing v1.3 visual measurements, variants and contracts remain unchanged; no blanket retrofit.
