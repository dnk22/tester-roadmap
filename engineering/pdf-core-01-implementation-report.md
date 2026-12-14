# PDF-CORE-01 implementation evidence

Scope: Lesson PDF Pipeline v2.1, PDF-POC-01 and PDF-03–05, with bounded interim
PDF-06.1. Keep PR #31 as the only PR. The PO owns the merge, visual acceptance
and real iOS Safari and Android Chrome tests. Final PDF-06.2 placement and
PDF-07 N01 Summary content are not part of this checkpoint.

## Implementation

- Exact pins: pdfmake 0.3.16 (MIT, Node >=20.19.0), remark-parse 11.0.0 (MIT),
  remark-gfm 4.0.1 (MIT), unified 11.0.5 (MIT, parser composition) and
  @types/pdfmake 0.3.6 (MIT, TypeScript only). Local verification used Node
  24.24.0, pnpm 11.29.1 and the existing Astro 7.5.0. No unrelated upgrades.
- One TypeScript document definition maps Markdown to the A4 print template.
  Be Vietnam Pro 1.002 and JetBrains Mono 2.304 are unmodified upstream static
  TTFs, pinned by upstream commit and accompanied by OFL terms.
- The CLI validates authored source independently of output. It can generate a
  named lesson, module or all existing Summaries to ignored
  `website/test-results/lesson-pdf/`; it fails explicitly when nothing matches.
- Astro builds one versioned JSON for an eligible Summary, not one route per
  Markdown input. Authoring a Summary before its lesson is allowed; only the
  current version of an eligible lesson can enable a download. Vietnamese
  fallback is explicit. No PDF, fixture source, or download API is deployed.
- LessonLayout adds a reusable button beside metadata. An absent or stale
  Summary is announced and disables the button without requesting any PDF
  resource. The enabled action loads the renderer and selected static JSON on
  click. It prevents duplicate clicks, recovers after errors and releases
  each Blob URL. No DB, Vercel settings, main, Quiz or Practice changes.
  PR #30's later layout work should reuse the button; it may need to reconcile
  placement in LessonLayout if that file changes.

## Local evidence

- Frozen install, Astro check, Prettier check, normal content and PDF source
  validation, 239 unit tests, static build and artifact verification passed.
  The regular build emits 36 HTML pages; static scan validated 935 links and
  images. Five Chromium viewports (320–1440 px) passed the normal smoke,
  and the isolated content-visibility build preserved DEV/Production rules.
  No official N01 PDF or Summary has been added.
- On isolated Linux Chromium/Playwright, the synthetic Markdown produces an
  actual download on keyboard activation. It verifies no initial PDF/TTF/JSON
  requests, one eligible versioned resource, stale EN rejection, explicit VI
  fallback, 320 px wrapping, missing Summary disabled and retry after a
  failed request. Windows/macOS font layout is not assumed.
- A recorded fixture run with localized hierarchy created 5 A4 pages at
  55,563 bytes in Node and 56,238 bytes in Chromium. Poppler layout text matched exactly, including
  Vietnamese accents. Font inspection reported embedded subset Unicode fonts;
  URLs were PDF link annotations. Checked repeated table headers, image
  captions, wrapped code and page numbers on rendered pages.
- One observed desktop headless run: 427 ms cold and 149 ms warm from click
  to completed download. Chromium CDP used heap readings were 6,274 KiB
  before and 11,144 KiB after two downloads (not peak or device estimates).
  The initial lesson fetched no PDF assets in the browser test; the deferred
  renderer chunk was about 856 KB minified / 316 KB gzip, excluding fonts.
- Known limitations: supported SVG is static vector markup; raw HTML,
  executable markup, external SVG resources, WebP and direct Mermaid are
  not accepted. macOS CLI, actual iOS Safari and actual Android Chrome remain
  pending. Desktop Chromium results do not establish mobile download support.

Fixture reproduction is in
[`website/tests/fixtures/lesson-pdf/README.md`](../website/tests/fixtures/lesson-pdf/README.md).
No generated PDF is committed. Only promote or merge after the PO's review.
