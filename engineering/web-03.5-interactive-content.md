# WEB-03.5 — Interactive content

Scope: [Learning Engine v1.1](../sources/specifications/web-03-learning-engine.md#web-035-bounded-implementation-approved-in-v11), approved blob `f7f147d4f26a7c7223d4e7b589569afc4378e1aa`. WEB-03.3 and WEB-03.4 are integrated. Only two learning interaction families are included. No public routes, curriculum, quiz/practice attempts, completion, APIs, or persistent state.

## Authoring and validation

In trusted Git MDX, import `InteractiveBlock.astro` and pass a typed `definition` plus the effective language of that lesson. The plain-data definition contains a stable kebab-case `id`, `engineKey`, `engineVersion`, and `config`. See the isolated fixture examples in `website/tests/fixtures/learning/interactiveExamples.ts`.

- `step-flow` v1: localized title and 2–12 ordered steps, each with a localized title and description. Previous/next stay inside the list, preserve focus at boundaries, and announce the current step. The initial static page renders the full ordered list.
- `range-simulator` v1: localized title, effective capacity, maximum demand, and initial demand in whole GiB. The demand slider begins at 0, is capped at 64 GiB, and the configured maximum must be above capacity. The result is capacity minus demand, shown as remaining, or the magnitude of the shortfall. At capacity, remaining is 0. Reset restores the configured initial demand; every instance is independent. The static example explains this hypothetical model and shows its initial result. It does not measure the reader's device.

A discriminated, strict Zod schema admits only these two key/version pairs and their bounded data shapes. The Astro wrapper dispatches to static imports only. Duplicate block IDs fail while building the lesson page using request-local `Astro.locals`, never a shared cache. A translated route may have the same block IDs. Each block uses a namespaced heading ID; reserve the `learning-interaction-` prefix for the wrapper.

Astro hydrates only the React instances as they become visible. Initial markup is readable and has no inactive interactive controls; explicit static alternatives remain available when JavaScript is disabled. Browser state is local to the island and resets on reload. There is no network request, storage key, event stream, or completion integration.

## Verification and boundaries

Follow the [existing normal and isolated preview commands](web-03.3-learning-layout.md#validation-and-isolation). The seven-route fixture now covers VI/EN flows, both ends and the threshold of the range simulator, keyboard and boundary focus, reset, two simultaneous independent instances, reload, desktop/narrow light and dark themes, and no-JavaScript reading. Unit tests cover strict admission, unsupported versions, duplicate IDs, range inputs, and the model. No test fixture may ship in the normal website build or Pagefind. Public learner routes and actual locale/content integration remain outside this checkpoint.
