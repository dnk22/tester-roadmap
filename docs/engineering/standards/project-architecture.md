# Project architecture

<!-- docs-graph -->
```json
{
  "id": "WEBSITE-ARCHITECTURE",
  "kind": "specification",
  "requires": [
    "TECHNOLOGY-STACK",
    "CODING"
  ]
}
```
<!-- /docs-graph -->

TesterLab is a static-first learning site with Learn, Quiz and Practice areas. User content is Git-owned; backend integration is governed by the data and module contracts. Navigation and metadata use a single validated content registry.
- `website/src/pages` owns routes and page composition; `components/layout` owns common shell; `components/ui` owns business-independent shared UI.
- `features/<domain>` owns feature components, model, hooks and services. Retain existing paths until an authorized code change; place new feature-specific code with its feature. Shared UI must not depend on feature code. Feature services and data core own persistence, not presentation.
- `features/data-core` owns storage, identity and synchronization. `content`, `assets`, `i18n`, `styles`, `config`, `utils` have their named responsibilities. No new empty scaffolds, generic renderers or duplicate registries.
- Astro shell and reading remain usable before hydration. React owns interactive state within its island; use shared typed interfaces across roots. Prefer native semantics. Env differences are configuration/data only; no alternate product implementations.
- See [Technology stack](technology-stack.md), [Coding standards](coding-standards.md), [Component standards](component-standards.md), [Data architecture](../data/data-architecture.md) and [Content architecture](../modules/content/content-architecture.md).
