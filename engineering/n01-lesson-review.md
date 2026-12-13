# N01-LESSON v1.0 — handoff for content review

Base approval: [N01 Content Production v1.0](../sources/specifications/n01-content-production.md), immutable blob `9f843c3e059174ab6493e866f82e0bd7e7d4ef36` at `de0dadb08b93a67471243b04c6b4b06d60f6e73c`. Lesson PR only. All authored entities are Vietnamese canonical drafts, version 1 for each lesson; EN uses the existing explicit VI fallback. No assessment, question bank, Practice, business code, migrations, dependencies or publication changes.

## Content review map

| Item | Source | Reviewed outcomes |
| --- | --- | --- |
| Newbie | [Domain](../website/src/content/docs/learn/newbie/_index.md) | No IT prerequisites; one module, no implied additional curriculum |
| N01 | [Combined Overview](../website/src/content/docs/learn/newbie/computer-os/_index.md) | Outcomes, six-step sequence and links from native registry, one evidence-writing heuristic |
| 1 | [Computers, hardware and software](../website/src/content/docs/learn/newbie/computer-os/_computers-hardware-software.mdx) | Device/OS/app/data, original capture-flow diagram, preview versus persisted image and observation versus inference |
| 2 | [CPU, RAM and storage](../website/src/content/docs/learn/newbie/computer-os/_cpu-ram-storage.mdx) | Execution, volatile/persistent data, reads/writes, capacity versus load, four explicitly illustrative observations |
| 3 | [Operating systems](../website/src/content/docs/learn/newbie/computer-os/_operating-systems.mdx) | Resource/work coordination, desktop and mobile examples, OS/app versions, compatibility and context |
| 4 | [Files, folders and paths](../website/src/content/docs/learn/newbie/computer-os/_files-folders-paths.mdx) | Names/extensions, metadata, two path conventions and a relative-path diagram, case/rights/space, safe read/save checks |
| 5 | [Programs, processes and resources](../website/src/content/docs/learn/newbie/computer-os/_programs-processes-resources.mdx) | Installed versus running, windows/instances/background, built-in read-only observation, slow/unresponsive/unexpected exit |
| 6 | [Permissions and system context](../website/src/content/docs/learn/newbie/computer-os/_permissions-system-context.mdx) | Read/write, standard vs admin, least privilege, three separate permission layers, synthetic environment report |

Each lesson has an introduction, objectives, concept-level examples, tester evidence, takeaways and typed references. Diagrams are original SVG files imported only by the draft article that uses them, with alt text and no script. The inline bilingual glossary uses existing `Term.astro`. No inline simulation was added: the concrete examples and diagrams cover the approved objectives without creating another interaction or pretending to run OS tooling. Microsoft and IBM references were checked against first-party documentation; Apple reference titles and relevant text were checked in source-index excerpts, but direct Apple requests from the runner were rate-limited (429). Recheck those links in a regular browser before publication.

## Reproduce the local review

From `website/` with Node 24.24.0 and pnpm 11.29.1:

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm format:check
pnpm validate:content
pnpm test
pnpm build
pnpm verify:artifact
pnpm exec playwright install --with-deps chromium
node tests/fixtures/n01-lessons/review.mjs
```

Run `pnpm preview --host 127.0.0.1 --port 4321` and `pnpm smoke` for the normal application. Set `SMOKE_CHROMIUM` to an existing tested Chromium executable if the runner does not use Playwright's bundled browser. The N01 script first checks the normal artifact and runs Pagefind against that artifact, then renders the same article bodies in an isolated loopback copy. Only the disposable copy changes status and supplies seven structural assessment descriptors required by the native published-route validator; there is no authored sample bank, no quiz acceptance and no database connection. The normal working tree stays draft. Screenshots are generated under ignored `website/test-results/n01-lesson-review/`, not committed or deployed.

Local evidence: frozen install, Astro/content diagnostics (393 files, zero diagnostics), formatting, 226/226 unit tests, static build (16 pages, 187 links/images), 322 normal artifacts scanned. Normal smoke passed 14 native VI/EN routes at each of 1440/1280/768/390/320px, plus retired-route 404 and no-JS shell. N01 smoke verified 18 VI/EN URLs return 404 in the normal build and draft paths, diagrams and search results are excluded. The isolated browser review passed all eight authored pages plus explicit VI content fallback at 1440/768px light, 390px dark, and 320px light without JS, including native module links, next links, optional resources and diagram rendering. Four desktop/mobile screenshots were captured. Chromium 160.0.8195.19; no claim of WebKit, physical device, Auth/DB, grading or hosted smoke. Normal build retains existing crypto externalization, chunk-size and local sitemap warnings.

## Merge blockers and boundaries

1. **The current managed initializer intentionally requires a structurally empty manifest.** Existing `website/scripts/content/managed-publication-plan.ts` rejects any draft domain/module/lesson array too. A local offline comparison with a schema-valid synthetic uninitialized snapshot succeeded for the empty baseline and returned `PUBLICATION_NORMAL_MANIFEST_NOT_EMPTY` for the exact N01 draft metadata (1 domain, 1 module, 6 lessons; 0 published and 0 assessments). Baseline digest `fb054c668053a16506ecf1f63a01d554c117fae5106737ddd467f00fabfdb858`; N01 normal digest `69ad90bc4cc12594f2db662d1e6aefbf477fb71bd26187b4efcddc46403ed354`. The mandatory Database browser job invokes the unchanged offline initializer on checked-in normal inputs; a green Website CI would not resolve this gate. Runtime compares that digest with the DB: draft exclusion from routes on its own does not preserve FE/DB compatibility.
2. **The existing canonical fixture overlays an assumed empty curriculum.** `pnpm smoke:canonical` reproduces a duplicate domain order (both the draft Newbie and the technical fixture are order 1). The test also expects its four own lesson states. Do not change authored curriculum order to fit technical fixture data. Isolate old fixtures in their local copy or scope their assertions to their fixtures, and keep the separate exact N01 exclusion and article tests. Do not remove or weaken registry validation.

Recommendation for Architect/PO review: keep the empty-manifest initializer and its real-stack rehearsal intact on an explicitly empty disposable baseline; verify N01 draft rejection and invisibility separately on the exact N01 candidate; keep the remaining real-stack contract tests mandatory. Define the eventual Hosted DEV empty-initialization and later draft-manifest compatibility policy explicitly before any affected merge/cutover. This is a proposed separate test/operational decision, not approval to alter the guard. Exact GitHub CI results belong in the PR check evidence. Do not merge, activate contents, deploy, or start N01-QUIZ/Practice while blocked.
