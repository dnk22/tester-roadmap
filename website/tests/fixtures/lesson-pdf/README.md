# Lesson PDF fixture

Synthetic Vietnamese Markdown, SVG, PNG and JPEG. Not official TesterLab
curriculum. The normal Astro build does not serve any fixture, pre-generated
PDF, or Summary without an eligible lesson and current version.

Run under `website/`:

```sh
pnpm pdf:validate
pnpm pdf:generate --lesson <lesson-id> [--locale vi|en]
pnpm pdf:generate --module <module-id>
pnpm pdf:generate --all
pnpm exec playwright install chromium
node tests/fixtures/lesson-pdf/smoke.mjs
```

The CLI writes ignored files only under `test-results/lesson-pdf/`. It fails
if the explicit selector matches no Summary. The isolated smoke seeds a
separate technical curriculum, verifies static resource/MDX identity, blocks
external traffic, and exercises the same download feature in Chromium. Set
`TESTERLAB_PDF_EVIDENCE_DIR` to an external or ignored directory to retain the
browser and Node fixture PDFs for review. `pdftotext -layout`, `pdffonts`,
`pdfinfo -url`, and `pdftoppm` are useful independent checks.

Standalone SVGs may contain simple drawing/text primitives and local-fragment
references, not scripts, raw HTML/foreign objects, stylesheets or external
resources. Export any Mermaid drawing as a supported static SVG; no Mermaid
runtime is loaded by the generator.
