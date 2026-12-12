# WEB-05.2 — Practice Registry

WEB-05 v1.1, approved blob `7ab2610dfbe1efccb3b78d7225f2d7c5701b8953`, section 10. This checkpoint adds a pure registry API; the main build never reads official or fixture practice definitions through it.

- A code-owned allowlist maps exact `componentKey` and `engineVersion` to a declared type, assessment method and config schema. An optional typed loader is a function supplied by the registration, never a file path from content. Validation and catalog lookups do not invoke it.
- Validated definitions derive their domain from the primary module. Only published definitions with validated ancestry are exposed by ID, standalone slug, domain, module and related lesson. Lists sort deterministically by canonical slug; locale changes presentation, not identity or order.
- WEB-05.4 will wire the first real allowlist entries. This checkpoint has synthetic test entries only; it adds no active content collection, routes, DB, persistence or runtime.

From `website/`, run the standard frozen install, check, format, content sync, full test and build gates. Focused tests: `node --test tests/practice-registry.test.ts`.
