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

For v1.2, verify the Scenario icon/title share one row with full-width prose below, native objective dots do not overlap wrapped text, Definition has a common leading edge, and structured Common Mistake labels display red X / green check icons while preserving 16/8/16px spacing. Compare subtle accent backgrounds and icon tiles in both themes. The same components are used in the normal site.

The overview links open one example per page to preserve the single H1 and
real shared layout. Check zero, one unmounted and multiple chapter rows,
empty and mixed-language lesson lists, optional metadata and the first
published lesson link. For the available Chapter Quiz card use the linked
canonical chapter in this isolated build, when present. Synthetic chapters
must not invent a quiz destination.
