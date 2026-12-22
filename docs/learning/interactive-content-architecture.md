# CA-02.5 — Interactive Content Architecture v0.1

<!-- docs-graph -->
```json
{
  "id": "INTERACTIVE-CONTENT-ARCHITECTURE",
  "kind": "specification"
}
```
<!-- /docs-graph -->

Date: 2026-12-12. PO approved INT01–INT16. Design only; CONTENT-ARCH remains DRAFT for implementation. Applies first to Newbie and Foundation. See [Lesson Architecture](lesson-architecture.md) and [Product Terminology](../architecture/content/product-terminology.md).

## 1. Learning experience

Read – Observe – Interact: interleave explanations, examples, visuals and meaningful interactive content immediately beside the concept. Interactions serve a specific objective. For newly admitted or expressly refined substantive lessons, [CP-QG04](../workflows/cp/lesson-presentation-standard.md) requires an embedded learner decision/action with feedback beside the concept, not a separate progress gate or simulator quota. A native predict-and-reveal may provide concealed feedback; use a functioning model when exploration materially aids understanding. Lesson prose and static explanation remain sufficient if JavaScript is unavailable. Clearly distinguish synthetic simulations from real system observations. Learner copy uses approved product language, never technical demo/engine labels.

Six candidate interaction families are architectural categories, not public menus or a mandatory implementation backlog:

| Family | Purpose | Examples |
|---|---|---|
| Interactive Diagram | Explore components/relationships | Frontend/backend/database |
| Step-by-step Flow | Observe processes | DNS, HTTP, login, deployment |
| Concept Simulator | Change inputs and observe behavior | RAM, BVA |
| Interactive Explorer | Explore structured data | JSON, HTTP response |
| Scenario Interaction | Analyze situations | Requirement review, severity/priority |
| Interactive Calculator | Calculate/interpret measures | Coverage, risk |

Candidate coverage, not approved individual lessons or simulator backlog:

- N01: hardware, CPU/RAM, processes, permissions; N02: DNS/client-server/IP/ports; N03: application architecture; N04: HTTP/API flow and status; N05: data/JSON/relationships; N06: authentication/session/token/permissions; N07: SDLC/Scrum; N08: user stories/roles; N09: build/deployment/environments/version.
- F01: error/defect/failure, principles/process; F02: levels/types/regression impact; F03: requirement review; F04: EP/BVA/decision tables/state transitions/coverage; F05: risk/prioritization/defect lifecycle/metrics; F06: tool selection/automation suitability; F07: testing workflow/test cases/defects/test runs. No programming prerequisite or external system required in Newbie.

## 2. Minimal technical contract

Reuse shared UI/design tokens and Astro-first rendering; React islands for genuinely interactive behavior. Prefer native static Markdown/Astro for noninteractive material. Layer shared UI -> reusable interactive components -> lesson-specific typed configuration -> Markdown/MDX composition. Specialized components are valid where models differ; do not create a universal simulator. Reuse pure domain logic with Practice where justified, without mixing lifecycle or persistence.

A small allowlisted internal registry maps known engineKey/engineVersion to component and typed config validation. Logical block fields: id (stable within lesson), engineKey, engineVersion, config. Validate IDs, known keys/versions and bounded config before publication/build. Exact TypeScript/Zod schemas, wrapper props, authoring syntax, file paths and first registry entries remain implementation decisions. Trusted Git MDX imports registered components; future CMS/config supplies data, not arbitrary JSX/JS, executable expressions or remote scripts. No plugin system, general script engine, visual builder or speculative runtime.

Default isolated local component state; no API, persistence, analytics/event stream or Practice attempt required for ordinary inline exploration. Reset where useful; deterministic examples where appropriate. No completion effect on lesson/module. Quiz/Practice keep distinct approved business contracts. Dedicated practice can reuse the simulation logic with a task and assessment, but not reuse inline interaction as a submission.

Use existing VI/EN UI preference, legible localized explanations, responsive shared styles and light/dark/system theme. Hydrate only interactive islands; defer below-fold hydration where appropriate and preserve readable static fallback. No hardcoded credentials, unsafe execution, unauthorized endpoints or real-user data.

## 3. Delivery and acceptance

Implement the minimum wrapper/validation and actual components required by each approved module slice. Expand only when an actual lesson requires it. N01 is an illustrative first slice; no first module or implementation task authorized here. Flow Explorer reuse across processes and a configurable range model for BVA are examples, not fixed engine specs. Future domains deferred.

Check pedagogical accuracy and stated assumptions, useful feedback not just animation, state/reset and edge cases, keyboard/focus/screen reader access, non-color-only meaning, mobile/desktop and themes, isolated instances, readable fallback and performance. Unit-test pure model logic and invalid config; integration/render checks appropriate to actual slice. Do not claim all interactions already exist.

## 4. Decision register

| ID | AGREED decision |
|---|---|
| INT01 | Read – Observe – Interact |
| INT02 | Interleave interaction with corresponding concept |
| INT03 | Six candidate interaction families |
| INT04 | Reuse shared UI |
| INT05 | Minimal allowlisted component registry |
| INT06 | Typed per-block configuration |
| INT07 | Specialized simulators when needed |
| INT08 | Local state by default |
| INT09 | No Practice attempt for inline interaction |
| INT10 | No lesson completion effect |
| INT11 | Share pure logic with Practice when useful |
| INT12 | No arbitrary executable CMS/config code |
| INT13 | Astro-first, selective hydration |
| INT14 | Responsive, theme and i18n |
| INT15 | Incremental implementation by module need |
| INT16 | Pedagogical and UX acceptance criteria |

CA-03 is being discussed separately by PO; no change to its decisions in this revision. Next discussion in this thread: CA-04 Practice Definition & Engine Registry. No app code, database, official authoring or release authorization.

For scoped CP-QG lessons, [CP-07/09 and AR-08](../workflows/cp/lesson-technical-validation.md) verify exact-candidate feedback, wrong response, reset/reload and static fallback as applicable, not only fixtures or screenshots.
