# Learning Component Gallery

Run from `website/` with the pinned toolchain:

```sh
pnpm exec astro build --config tests/fixtures/learning/astro.config.mjs
pnpm exec astro preview --config tests/fixtures/learning/astro.config.mjs --host 127.0.0.1 --port 4384
```

Open `/__fixtures/learning/gallery/light/` and `/__fixtures/learning/gallery/dark/`.
The fixture-only routes render synthetic Markdown and real components without learner state or a backend.
Check wrapping at narrow widths as well as the constrained Vietnamese fallback sample.
For ConceptComparison, use two ConceptCards in a ConceptGrid, with meaningful labels rather than color alone.
Use Markdown paragraphs directly in slots: HTML paragraph tags around multiline Markdown can create nested paragraphs and stray margins.
Check real lessons in the normal preview too. The normal build must not contain these routes or sample text.
