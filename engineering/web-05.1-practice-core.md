# WEB-05.1 — Practice Core

Approved WEB-05 v1.1, blob `7ab2610dfbe1efccb3b78d7225f2d7c5701b8953`, section 10. This checkpoint is pure data validation; the website does not import it at runtime.

- `practiceSchemas.ts` defines stable identity, versioned definition and engine metadata, one VI canonical presentation and optional EN presentation for the same semantic version. Missing or stale EN falls back as a whole to VI; the resolver reports the requested/content locale and fallback explicitly.
- `validatePractices.ts` reuses the canonical index from `validateContent`, so draft and archived ancestry can be validated without exposing it. Practice IDs and standalone detail-route slugs are unique; every related lesson belongs to the primary module, and published work must reference published ancestry and lessons.
- The validator accepts an explicit component/version contract resolver. It rejects unsupported pairs, incompatible type/method and invalid config without loading UI. WEB-05.2 owns the static allowlist and lookups. The logical submission envelope validates identity, versions, UTC and JSON; feature-specific payloads/criteria are not inferred here.
- Completion and assessment remain separate; there is no global score threshold. No DB, data adapters, persistence, public routes, dependency changes or production exercises.

Run from `website/`, using the pinned versions:

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm format:check
pnpm validate:content
pnpm test
pnpm build
```

`node --test tests/practice-core.test.ts` exercises the new pure layer in isolation. A production preview uses the existing `pnpm smoke`; no practice fixture route is published by this checkpoint.
