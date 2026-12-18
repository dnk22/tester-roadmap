# QA-PATROL — Feature & Screen Coverage Register v2.0

Operational branch qa/patrol; Mít sole writer. Inventory derived from actual source routes/components at dev fc35b55150475d5695f267d1faf735b96d48e099, not a claim all listed surfaces are currently deployed/available. Verify actual READY deployment, and mark unavailable or blocked with reason. VI/EN variants share stable screen IDs. Historical QA evidence preserved in [findings](patrol-findings.md); cumulative v2 counters start at 0 and must reflect actual new sessions, not backfilled guesses. Read [coverage standard](coverage-tracking-standard.md). Coverage status is not PASS/FAIL.

## Inventory

| ID | Feature / screen / flow | Source route or consumer | Sessions | Last actual session | Tested deployed SHA | Status | Covered dimensions / context / gaps |
| --- | --- | --- | ---: | --- | --- | --- | --- |
| FT-01-01 | Application Shell / Homepage | / (HomePage) | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-01-02 | Application Shell / Header / sidebar / navigation / mobile drawer | SiteHeader, ShellFrame, ContentToolbar | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-01-03 | Application Shell / Search | HeaderSearch | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-01-04 | Application Shell / Account popup / locale / theme | AccountButton, LanguageSelector, ThemeSelector | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-01-05 | Application Shell / Not Found / recovery | /404/ (NotFoundPage) | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-02-01 | Learning / Learning overview / topic / chapter | /learn/... (CanonicalLearningPage, LearnLanding, LearningOverview) | 2 | 2026-12-19 QA-PATROL 06:00 ICT | `3e5428fefdf7effdb81de4c02261ddf0740d4469` | PARTIAL | Guest VI: Learn → Nền tảng CNTT và phần mềm → N03 Draft. |
| FT-02-02 | Learning / Lesson detail / TOC / breadcrumb / footer | /learn/... (LessonLayout, LessonHeader) | 2 | 2026-12-19 QA-PATROL 06:00 ICT | `3e5428fefdf7effdb81de4c02261ddf0740d4469` | PARTIAL | Guest VI: N03 Lesson 3 → Lesson 4 → Back; Draft notice and inline practice visible. |
| FT-02-03 | Learning / PDF download / references / related resources | LessonReferences, RelatedPractice, ResourceLinks, summary download | 2 | 2026-12-19 QA-PATROL 06:00 ICT | `3e5428fefdf7effdb81de4c02261ddf0740d4469` | PARTIAL | Guest VI: N03 Lesson 3 PDF download completed; contents not inspected. |
| FT-03-01 | Quiz / Embedded Lesson Quiz | Lesson Detail embedded Quiz | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-03-02 | Quiz / Chapter Quiz | /learn/.../quiz/ | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-03-03 | Quiz / Quiz setup & filters | /quizzes/ | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-03-04 | Quiz / Quiz workspace / question navigator | /quizzes/workspace/ (QuizWorkspace, QuizNavigator, QuizQuestion) | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-03-05 | Quiz / Quiz result & review | Quiz workspace result/review and lesson/chapter feedback | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-04-01 | Practice / Practice entry / detail / workspace | /practice/ and /practice/n01-system-observation/; catalog bypass as approved | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-04-02 | Practice / Practice result / records / artifacts | System Observation confirmed result, history and note surfaces | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-05-01 | Authentication / Login | /login/ | 3 | 2026-12-19 QA-PATROL 06:00 ICT | `3e5428fefdf7effdb81de4c02261ddf0740d4469` | RETEST_REQUIRED | Guest VI/EN Chrome: initial labels, both keyboard toggles and reload worked; independent closure pending. |
| FT-05-02 | Authentication / Register / guest import | /register/ | 3 | 2026-12-19 QA-PATROL 06:00 ICT | `3e5428fefdf7effdb81de4c02261ddf0740d4469` | RETEST_REQUIRED | Guest VI/EN Chrome: initial labels, both keyboard toggles, sibling isolation and reload worked; independent closure pending. |
| FT-05-03 | Authentication / Session / logout / return flow | Auth and AccountButton actual user flows | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-06-01 | Dashboard & Progress / Progress / dashboard | /progress/ (ProgressPage) | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-06-02 | Dashboard & Progress / History / bookmarks / progress details | Actual available ProgressPage user surfaces; verify deployed availability | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-07-01 | Shared Experience / Dropdown / select / popover | Dropdown, DropdownItem, Select; representative consumers | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-07-02 | Shared Experience / Modal / confirmation / focus | ConfirmDialog; representative consumers | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-07-03 | Shared Experience / Loading / feedback / error / empty | BusyButton, ToastHost, Alert, EmptyState; representative consumers | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-07-04 | Shared Experience / Typography / theme / responsive stability | Shared shell and representative route consumers | 0 | — | — | UNTESTED | v2 actual assessment pending |
| FT-07-05 | Shared Experience / Forms / action bars / navigation controls | FormField, Input, PasswordInput, FixedBottomActionBar; representative consumers | 0 | — | — | UNTESTED | v2 actual assessment pending |

## Coverage updates

Use one compact entry per actual session (ICT slot/date or manual unique ID), recording touched screen IDs, assessed dimensions and variants, actual deployed SHA, retest reasons, evidence/limits, targeted next gaps. Update inventory counts once per touched screen/session; blocked/NOT_RUN alone does not increment count. Do not duplicate prior entries. No updates for skipped slots. Use actual coverage even if zero findings; preserve historical evidence and cumulative counts. For source/deployment changes mark only affected dimensions RETEST_REQUIRED; no daily reset.

No v2 sessions executed at initialization.

- **2026-12-18 QA-0001 manual 10:02 ICT** — Hosted DEV READY `dpl_9biXbgScyuMQKRPXsJkoC22cPzch`, `685d5589553732e151f03c3fba905ce2ae039700`, Chrome desktop 1363 × 936, Guest VI/EN. FT-05-01/02: HTTP 200 server HTML showed 6/6 localized labels and disabled toggles before JS; browser 6/6 after hydration, 12/12 Enter/Space transitions including input type and pressed state, 6/6 reset after reload, both register pages kept the sibling unchanged. No form submit, credentials, mobile, screen reader or separate JS-disabled browser context; 0 new BUG/CR in scope. Independent non-author closure not confirmed; QA-0001 stays pending. Dot default, exact model identity not exposed.

- **2026-12-18 QA-PATROL 18:00 ICT** — Hosted DEV alias moved during the first pass; repeated the bounded checks on verified READY `dpl_4BCJcCcup2kXPndhnHqnspr9bngP`, `70bf62d7ed5e3a5f2734eb61983c9f1166991c67`, with the alias rechecked afterward. Chrome desktop, Guest. FT-05-01/02: VI/EN login/register 6/6 initial labels, first toggle on each page by Enter and Space (8 transitions), 6/6 reset after reload, other register field stayed masked. Original bug not reproduced; independent non-author closure not established, QA-0001 remains AWAITING_RETEST. FT-02-01/02/03: VI navigation Learn → subject → N02 → Lesson 4; Draft notice visible, no full-page horizontal overflow at 1348px. Lesson 4 PDF downloaded; contents not inspected. No new BUG/CR; no signed-in, form-submit, mobile, separate no-JS or screen-reader run. Dot default, exact model and effort not exposed.

- **2026-12-19 QA-PATROL 06:00 ICT** — Hosted DEV READY `dpl_ERuT1yApPWQeDopZRhw15x3i1pVw`, `3e5428fefdf7effdb81de4c02261ddf0740d4469`, confirmed before and after. Chrome desktop 1348 × 936, Guest. Retest First QA-0001 (FT-05-01/02): four VI/EN auth pages, 6/6 initial localized labels, 12/12 Enter/Space transitions with correct names/pressed/input types, 6/6 restored on reload, four registration field sibling checks unchanged; no original repro. AWAITING_RETEST remains because independent non-author closure was not established. Then FT-02-01/02/03: navigated Learn → subject → N03 overview → Lesson 3; Draft notice, inline practice and no horizontal page overflow (1348/1348); completed PDF download (contents not inspected); Next opened Lesson 4 and Back returned to Lesson 3. No new BUG/CR. No auth submission, grading, product writes, mobile/physical device, JS-disabled or screen-reader test. Dot default; model identity and reasoning effort not exposed. Next gap: N03 narrow viewport and eligible independent retest.
