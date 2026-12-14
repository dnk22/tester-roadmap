# Lesson layout UI refactor — PO decision 2026-12-14 ICT

Reference: Stitch HTML `cpu_ram_v_b_nh_l_u_tr_testerlab.html` and PO amendments. PR #30, branch fix-UI-Component. Scope is visual layout and presentation only. LL-01, existing global header/sidebar/toolbar/breadcrumb/TOC, body typography and fonts, MDX, Lesson Quiz (LL-07), engine/persistence/routing and PDF generation stay unchanged.

- LL-02/03/04/09: header owns ordinary-lesson H1 (`_top`) and description. Borderless difficulty/duration/status at left; PDF control at right; divider below; bookmark icon beside title. Responsive stacking when content width insufficient. No mock status or bookmark toggle. Existing runtime hooks, draft guard, hidden/disabled/pressed states and retry/error feedback retained. A presentation-only status data attribute drives theme styling.
- LL-05: a single bordered reference list with clickable rows, real title/provider/language/description, external icon only for external links. Keep selection, accessible link names and href/target behavior unchanged.
- LL-06: related-practice interactive row cards, preserve catalog and navigation.
- LL-08: Previous/Next navigation with top divider and no individual borders, one column on small screens. Preserve current routes and chapter-quiz destination.
- LL-09: reuse DownloadLessonPdf and existing async generation; FileText + Download icons, compact unavailable description remains accessible and via desktop title, no fake success. PDF-F03 candidate UI correction; PDF-F01/F02/F04 and PDF-07 remain deferred, no new Summary.

Validation: preserve canonical lesson/quiz markup and existing test suite. Extend PDF fixture checks for unique H1 and accessible disabled explanation. CI and visual/browser acceptance must be verified against exact resulting candidate. No independent test claim from this design note. Do not merge PR #30 without PO.
