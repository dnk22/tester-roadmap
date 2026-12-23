# Media, References & PDF Resources v0.1

<!-- docs-graph -->
```json
{
  "id": "MEDIA-REFERENCES-PDF",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Date: 2026-12-12. PO approved the logical resource architecture. Applies to Newbie/Foundation module slices and subsequent approved domains. This resource contract grants no implementation or release authority. Existing Content Authoring Guide quality/licensing/accessibility rules remain binding.

## 1. Media

| Type | Target storage/representation | Use |
|---|---|---|
| Illustration | Git assets, WebP for raster/photos | Explain concepts |
| Diagram | Git SVG, original drawings or Mermaid exported SVG | Flow, sequence, architecture, state, ERD |
| Screenshot | Git WebP or PNG as appropriate | Tool UI, workflow, sanitized evidence |
| Code | Markdown code blocks | Technical example |
| Interactive Simulation | Registered Astro/React component with typed configuration per CA-02.5 | Explore concepts inline |
| Video | External reference; optional user-initiated embed | Supplement/demo, no autoplay |
| PDF Summary | Generated on demand from approved lesson Summary Markdown | Offline review |

Use Astro Assets and Git for static lesson resources; no separate Object Storage or Media CMS required initially. Illustrative layout relative to website/src/assets: learning/<domainId>/<moduleId>/<lessonId>/ and shared/. Stable IDs and descriptive filenames; exact filesystem convention and question media delivery/path resolution for DB-backed content to settle in bounded implementation. Do not require duplicate independent assets or assume Git assets in DB question content are already publicly resolvable. Prefer original visuals, readable labels, alt text, captions, attribution/license where applicable; mobile and light/dark legibility, appropriate compression and lazy loading. No unauthorized course images, hotlinks or real private data/secrets. Distinguish synthetic examples from actual evidence. Interleave meaningful media/simulations with the corresponding concept per CA-02.4/05; no artificial illustrations or arbitrary executable CMS content.

## 2. Shared logical Reference Model

Lesson, Question (explanation/feedback) and Practice use the same reference contract, not a new centralized Reference Management subsystem. Core fields: title, url, type, provider, language, access, importance, description. Exact field requiredness and physical storage pending; optional existing metadata durationMinutes/author/publishedAt/verifiedAt only when verified.

- type: documentation, article, video, course, book, practice-resource, internal.
- access: free, paid, mixed, unknown.
- importance: required, recommended, optional.
- Prefer authoritative official docs/standards and credible sources; explain why each reference helps. Verify URL, relevance, language, access, version and authorized use before publishing; internal references use stable IDs/routes. Core material accessible without paid courses; paid supplemental resources optional/recommended. Link/paraphrase/cite rather than copying proprietary materials or question banks. Avoid inventing missing sources. Do not make all builds depend on flaky external networks.
- Internal practice optional; when absent supply relevant external practice or reference resource where available. External link clicks do not imply tracked practice completion. Flag missing suitable resources for review.

## 3. Lesson PDFs and resource boundaries

The website remains the primary detailed learning resource. Follow the [Lesson PDF Pipeline](lesson-pdf-pipeline.md) for on-demand learner download and source/delivery/version rules, and the [CP Summary](../../../content-production/lesson/knowledge-summary.md) and [binding CP gates](../../../content-production/lesson/workflow.md#binding-gates-cp-qg0110) for approved lesson scope and acceptance. Earlier optional, aggregate and committed-binary proposals are superseded; no generated PDF in Git or deployed artifacts. Architecture and specifications remain Markdown. No separate media service, CMS, new component family or release authority is introduced.

Historical policy evidence: [immutable pre-cleanup wording](https://github.com/dnk22/tester-roadmap/blob/d163348646682133a2eb9a88101b47f5272d50a1/docs/learning/media-references-pdf.md#L35-L39).
