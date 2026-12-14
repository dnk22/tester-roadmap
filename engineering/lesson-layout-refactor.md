# Lesson layout UI refactor — PO decision 2026-12-14 ICT

Reference: Stitch HTML `cpu_ram_v_b_nh_l_u_tr_testerlab.html` and PO amendments. PR #30, branch fix-UI-Component. Scope is visual layout and presentation only. LL-01, existing global header/sidebar/toolbar/breadcrumb/TOC, body typography and fonts, MDX, Lesson Quiz (LL-07), engine/persistence/routing and PDF generation stay unchanged.

- LL-02/03/04/09: header owns ordinary-lesson H1 (`_top`) and description. Borderless difficulty/duration/status at left; PDF control at right; divider below; bookmark icon beside title. Responsive stacking when content width insufficient. No mock status or bookmark toggle. Existing runtime hooks, draft guard, hidden/disabled/pressed states and retry/error feedback retained. A presentation-only status data attribute drives theme styling.
- LL-05: a single bordered reference list with clickable rows, real title/provider/language/description, external icon only for external links. Keep selection, accessible link names and href/target behavior unchanged.
- LL-06: related-practice interactive row cards, preserve catalog and navigation.
- LL-08: Previous/Next navigation with top divider and no individual borders, one column on small screens. Preserve current routes and chapter-quiz destination.
- LL-09: reuse DownloadLessonPdf and existing async generation; FileText + Download icons, compact unavailable description remains accessible and via desktop title, no fake success. PDF-F03 candidate UI correction; PDF-F01/F02/F04 and PDF-07 remain deferred, no new Summary.

Validation: preserve canonical lesson/quiz markup and existing test suite. Extend PDF fixture checks for unique H1 and accessible disabled explanation. CI and visual/browser acceptance must be verified against exact resulting candidate. No independent test claim from this design note. Do not merge PR #30 without PO.

## LL-07 — PO-approved follow-up (2026-12-14 ICT)

The new Stitch lesson-quiz reference replaces the earlier deferral for LL-07 only. Keep one existing quiz session/workspace, native single/multiple-choice inputs, bookmark persistence, submit completeness, grading, retries, explanations and locale resume. Lesson-only compact start card, header count and one horizontal navigator, question body, semantic feedback, combined footer. No new dependencies, question data, flag store or scoring behavior.

Use the same bordered frame for start/resume, runtime unavailable, loading, errors, pending and active/results. Reserve initial state and feedback space; variable question content can grow naturally, not clip. Show two ordinary filtered Custom Quiz links after confirmed results/history: same lesson and same module via the existing filteredAreaPath helper, with localized route and canonical ancestry. Do not automatically create a Custom Quiz or broaden its filter. Keep Chapter/Custom Quiz layout unchanged.

Add fixture assertions for compact navigator, footer, initial frame, confirmed feedback and exact filtered hrefs. Exact candidate CI/browser evidence remains required; local-only start failure remains a separate unresolved investigation. Do not merge without PO.

## LQ-FIX-01 — Quiz presentation reliability (PO approved, 2026-12-14 ICT)

Investigation report from Mít: confirmed at PR head `d548acc` and pre-LL-07 `origin/dev` `5c60512`. Guest assignment and IndexedDB creation/restoration succeed in development; lazy import fails before parsing because Vite dev bundle of `@astrojs/markdown-remark` accesses Node's `process.env.ASTRO_PERFORMANCE_BENCHMARK`. Same-SHA preview succeeds. No LL-07 revert.

Corrective scope: browser-safe adapter using existing pinned unified/remark-parse/remark-gfm; direct MDAST projection to the existing QuizMarkdownNode contract, including safe reference links, local images, lists, tables and code. Keep raw HTML excluded and reuse URL allowlist. No new dependency, runtime global polyfill, grading/session/storage or backend change. Distinguish import and projection failures; safe dev diagnostic only; re-run projection without new assignment or reload document for failed module import. History no longer silently substitutes unformatted text for parser failure.

Validation required: frozen install, check, format, tests, content validation, build, existing production fixture and new `pnpm smoke:quiz-dev` (same isolated fixture, Dev Server instead of preview). Unit assertions include Markdown structure and unsafe links/assets. Candidate browser execution and device/real Account acceptance are not established by this document. Do not merge before evidence and PO approval.

## LL-07.10 — Workspace refinement (PO approved, 2026-12-14 ICT)

Use one scoped reviewHref for designated assessments: lesson scope for Lesson Quiz and module scope for Chapter Quiz. Show the confirmed-result Ôn thêm link beside Làm lại; no CTA for Custom Quiz. Remove separate dual-link row. Compact header shows the confirmed score and pass badge instead of a body banner. Compact navigator uses neutral/answered/correct/incorrect state colors, independent active indication and a bookmark star only. Keep native controls and localized accessible labels.

Separate footer validation from the action row; compact mobile carousel may use icon-only buttons with accessible names. Submit overlay covers the workspace while submitting, dispatcher SYNCING or preparing confirmed results; keep the existing content during result preparation, never cover indefinite PENDING or FAILED recovery. Shared feedback uses semantic red/green option borders, badges at the end, review title from runtime catalog and shared Lesson reference-row styling. No change to assessment, grading, storage, RPC, Markdown adapter or data payload. Chapter/Custom retain their wide sidebar layout. Update isolated dev/preview fixture assertions for CTA scope, navigator state, overlay, feedback and reference rendering. Physical device and real hosted validation remain outstanding until tested.

## LL-07.11 — Feedback reference deduplication (2026-12-14 ICT)

CA-03/CA-05/WEB-04 retain the shared Reference Model and lesson links. N01 questions each already include their canonical lesson as an internal reference. Presentation only: combine canonical lesson and valid resolved internal references under Xem lại, deduplicate by resolved href, prefer the canonical registry title for the matching lesson. One link inline, multiple links as a list. Tài liệu tham khảo in quiz feedback is reserved for distinct validated external HTTP(S) references and hidden when empty. Preserve the shared Lesson reference row styling, data schema, question payload and history semantics; no change to general Lesson References policy. Remove borders from answer feedback badges (Đã chọn/Đáp án đúng), use subtle semantic red/green fills, keep option-level feedback borders. Apply to active results and shared history resources. Regression fixture covers internal duplicate plus external link and an external-empty result. Browser and CI evidence required before merge.

## LL-07.12 — Lesson section order (PO approved, 2026-12-14 ICT)

Render the lesson body, references, knowledge check, related practice, and previous/next navigation in that order. This changes slot order only, not quiz or practice availability, prerequisites, completion rules, routes or persistence. Assert quiz precedes practice and practice precedes navigation in the existing integration fixture. No merge or browser acceptance implied.

## UI-04.3 — Compact navigation and preferences (PO approved, 2026-12-14 ICT)

Use the existing mobile/tablet breakpoint below 1024px. Canonical content pages move the drawer trigger from the logo to the sticky breadcrumb toolbar; the original drawer, sidebar and navigation remain unchanged. Retain the existing adaptive breadcrumb overflow. Show a TOC icon at the toolbar end on learning pages with a TOC and use the same Dropdown component as breadcrumb overflow. Relocate the single Starlight TOC into the popup on compact viewports and restore it on desktop; selecting a heading closes the popup, no inline disclosure or layout shift. Preserve desktop TOC state and a native details fallback without popup support. Noncanonical pages without a toolbar retain their existing navigation entry.

On compact viewports relocate the existing language and theme controls into the account popup, each a labeled item opening its existing choices, with divider before logout. Guest account popup retains login and both preferences; bare login/register retain their header controls because there is no account popup. Desktop remains unchanged. Preserve locale transition guards, theme persistence and auth behavior; avoid duplicated DOM IDs or native theme state. Shared dropdown handles nested focus and item clicks within their owning panel. Update mobile shell, canonical and Quiz integration smoke assertions. No merge without PO; actual browser/device evidence pending.

## UI-04.4 — Unified account popup and bare authentication (PO approved, 2026-12-14 ICT)

Supersedes the compact-only preferences placement in UI-04.3. Render language and theme directly within the single Account Dropdown on every viewport; no resize relocation or duplicate controls. Keep only search/account in header tools. The account popup top summary contains login CTA for Guest or identity for Account; preferences follow a divider, and authenticated sign-out follows another divider. Session initialization, retry and logout semantics, returnTo and locale/theme persistence remain unchanged. Login and Register share the bare AuthLayout with no shell header or reserved navigation height; retain the existing continue-guest link and auth-switch links. No change to auth/data contracts. Update responsive shell and routed-locale smoke tests; no merge or runtime acceptance implied.
