# WEB-05.3 — Practice Workspace

Approved WEB-05 v1.1, blob `7ab2610dfbe1efccb3b78d7225f2d7c5701b8953`, section 10. Standard stacks requirements above the feature; Split places requirements left on wide containers and stacks them first on narrow screens. The shell composes existing tokens, buttons, cards and locale/theme controls. It has native focus and keyboard behavior, optional heading/navigation/action slots, contextual hints and references, and separate presentation and UI language.

The parent owns input, action availability, pending, result and reset. Submission and optional artifact actions are callbacks; the shell does not store, grade, claim persistence or own an attempt lifecycle. A result reports completion independently of assessment. Feature children, callbacks and async state remain isolated per island.

`tests/fixtures/practice/astro.config.mjs` adds five synthetic test scenarios only when invoked explicitly. The standard build publishes no new page, workspace bundle or fixture assets. From `website/`:

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm format:check
pnpm validate:content
pnpm test
pnpm build
pnpm preview
# In another terminal: pnpm smoke
pnpm exec astro preview stop

pnpm build --config tests/fixtures/practice/astro.config.mjs
pnpm preview --config tests/fixtures/practice/astro.config.mjs --port 4387
# In another terminal: node tests/fixtures/practice/smoke.mjs
pnpm exec astro preview stop
```

Set `SMOKE_CHROMIUM` when using an explicitly installed Chromium binary. WEB-05.4 owns the reusable exercise features; persistence, active routes and official content are out of scope.
