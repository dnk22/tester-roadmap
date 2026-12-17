# CA-05 — Media, References & PDF Resources v0.1

<!-- docs-graph -->
```json
{
  "id": "MEDIA-REFERENCES-PDF",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Date: 2026-12-12. PO approved the logical resource architecture. Applies to Newbie/Foundation module slices and subsequent approved domains. Design only; CONTENT-ARCH remains DRAFT for execution. Existing Content Authoring Guide quality/licensing/accessibility rules remain binding.

## 1. Media

| Type | Target storage/representation | Use |
|---|---|---|
| Illustration | Git assets, WebP for raster/photos | Explain concepts |
| Diagram | Git SVG, original drawings or Mermaid exported SVG | Flow, sequence, architecture, state, ERD |
| Screenshot | Git WebP or PNG as appropriate | Tool UI, workflow, sanitized evidence |
| Code | Markdown code blocks | Technical example |
| Interactive Simulation | Registered Astro/React component with typed configuration per CA-02.5 | Explore concepts inline |
| Video | External reference; optional user-initiated embed | Supplement/demo, no autoplay |
| PDF Summary | Approved PDF resource | Offline review |

Use Astro Assets and Git for static lesson resources; no separate Object Storage or Media CMS required initially. Illustrative layout relative to website/src/assets: learning/<domainId>/<moduleId>/<lessonId>/ and shared/. Stable IDs and descriptive filenames; exact filesystem convention and question media delivery/path resolution for DB-backed content to settle in bounded implementation. Do not require duplicate independent assets or assume Git assets in DB question content are already publicly resolvable. Prefer original visuals, readable labels, alt text, captions, attribution/license where applicable; mobile and light/dark legibility, appropriate compression and lazy loading. No unauthorized course images, hotlinks or real private data/secrets. Distinguish synthetic examples from actual evidence. Interleave meaningful media/simulations with the corresponding concept per CA-02.4/05; no artificial illustrations or arbitrary executable CMS content.

## 2. Shared logical Reference Model

Lesson, Question (explanation/feedback) and Practice use the same reference contract, not a new centralized Reference Management subsystem. Core fields: title, url, type, provider, language, access, importance, description. Exact field requiredness and physical storage pending; optional existing metadata durationMinutes/author/publishedAt/verifiedAt only when verified.

- type: documentation, article, video, course, book, practice-resource, internal.
- access: free, paid, mixed, unknown.
- importance: required, recommended, optional.
- Prefer authoritative official docs/standards and credible sources; explain why each reference helps. Verify URL, relevance, language, access, version and authorized use before publishing; internal references use stable IDs/routes. Core material accessible without paid courses; paid supplemental resources optional/recommended. Link/paraphrase/cite rather than copying proprietary materials or question banks. Avoid inventing missing sources. Do not make all builds depend on flaky external networks.
- Internal practice optional; when absent supply relevant external practice or reference resource where available. External link clicks do not imply tracked practice completion. Flag missing suitable resources for review.

## 3. PDF policy

Website is the primary detailed learning resource including interactions; PDF is a concise offline knowledge summary, not a copy of the entire lesson. Lesson PDF not required. Module Summary PDF encouraged; link approved resource at combined Module Overview when available, not a separate trailing Summary page. Domain Summary PDF after domain completion; full curriculum PDF deferred. Current PDF source, delivery and version conventions follow [Lesson PDF Pipeline](lesson-pdf-pipeline.md); the earlier storage and aggregate proposals in this section are superseded where they conflict. PDF not a new release prerequisite for every lesson/module. Keep terminology and facts consistent with approved website content; omit interactive behavior from PDFs or describe the relevant concept.

## 4. Boundaries

Agreed: static Git assets, shared Reference Model, external video links, website-first and optional PDF summary policy. No additional media service, full CMS, mandatory PDF per lesson, new component family or code/DB/release authorization. CA-04, CA-06/07/08 remain pending as applicable; exact schema, URL resolution, asset delivery/licensing verification and final publication validation will be finalized with the relevant slice.

## 5. PO amendment — lesson-only PDF repository policy (2026-12-14 ICT)

Supersedes conflicting PDF storage/output scope in sections 3–4 and earlier repository conventions. Keep architecture, implementation specifications and engineering instructions as Markdown only; remove their generated PDF copies and retire the two legacy export workflows. Only approved lesson knowledge summaries are PDF deliverables in the current scope. The original static-file storage proposal is superseded by the on-demand pipeline in section 7; see the [immutable pre-cleanup wording](https://github.com/dnk22/tester-roadmap/blob/d163348646682133a2eb9a88101b47f5272d50a1/docs/learning/media-references-pdf.md#L35-L39) for historical approval evidence. Use the current canonical Summary path and locale/version rules; do not track or deploy generated PDF files. Preserve all source Markdown and Git history. Module/domain PDF aggregation is deferred. Lesson-specific generation, version validation, locale conventions and LL-09 download UI remain separate implementation work; this cleanup does not authorize a new publication gate, PDF generation or hosted release.

## 6. PO amendment — developer-side Lesson PDF pipeline (2026-12-14 ICT)

The approved [Lesson PDF Pipeline v1.0](lesson-pdf-pipeline.md) supersedes conflicting optional lesson PDF, aggregate PDF, locale/path and generation workflow provisions in sections 3–5. PDF-01–05 design approved, implementation and acceptance pending. Use locale-suffixed Markdown/PDF paths, approved Markdown as knowledge source, and developer-side package commands; commit generated PDF and metadata with Lesson work, read-only CI validation only. No CI export/commit, runtime generator or additional storage service. Stage draft resources outside public. Mandatory completeness is activated only for approved scope after acceptance; existing N01 backfill (PDF-07) and download UI (PDF-06) deferred. Preserve reference/media rules and CA-06/CA-07 version/publication contracts. No new task admission, hosted mutation, merge or release authority.

## 7. PO amendment — on-demand TypeScript PDF (2026-12-14 ICT)

[Lesson PDF Pipeline v2.0](lesson-pdf-pipeline.md) supersedes sections 3–6 where they specify PDF storage, source paths, Python generator or CI export/validation of binaries. Approved Summary is stored once under website/src/content/summaries/<domain>/<module>/<slug>.<locale>.md; implementation specs remain in docs/. Shared TypeScript Node/browser generator and on-demand browser download are the target, pending renderer PoC and implementation. No generated PDF in Git or deployment, no staging or binary manifest, no server/runtime service, no CI/build export. Preserve ordinary content visibility, media/reference and versioning rules. PDF-06/07 deferred to later refactor.
