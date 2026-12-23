---
name: testerlab-astro-react
description: Implement or review Astro, Starlight, React and TypeScript architecture, islands, state, routing, hydration and performance.
---

# testerlab-astro-react

Read [AGENTS](../../../AGENTS.md), [Project Architecture](../../../docs/engineering/standards/project-architecture.md), [Coding Standards](../../../docs/engineering/standards/coding-standards.md) and approved feature contracts. Inspect website/package.json and actual APIs.
- Astro/Starlight owns static route, layout and reading content; React owns coherent interactive state. No SSR, Next.js conventions, dependency or framework swap.
- Reuse UI and public framework APIs; shared UI never imports feature logic. Keep resolver/data ownership separate from presentation. No duplicated taxonomy or server truth.
- Prefer derived state, narrow effects, cleanup, stable keys and explicit async cancellation/identity fences. Avoid speculative memoization or global state.
- Verify deterministic SSR/hydration, canonical VI/EN routes, history, loading geometry, font stability, no unnecessary islands/client JS or unexpected network writes.
- Test affected pure logic, typecheck and browser smoke. Measure performance before claiming gains.
References: https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices (React-only rules), https://docs.astro.build/ and https://starlight.astro.build/.
