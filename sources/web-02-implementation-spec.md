# WEB-02 — Implementation Specification v1.0

**TesterLab | UI Foundation | 11/12/2026 | Approved scope**

## 1. Objective and precedence

Complete the website UI shell and navigation before detailed menu functionality. The final PO decision supersedes earlier detailed UI proposals: build a usable visual foundation, not the complete learning, review, practice or account systems. Reference: Website Architecture v1.1, WEB-01 specification and Roadmap Architecture v1.0. Keep the 5 levels and 12 phases unchanged.

Brand: TesterLab. Repository: dnk22/tester-roadmap. Homepage reference: https://learnsystem.design/ (layout inspiration, not asset or pixel copy); Algo Lab remains workspace inspiration. Orange replaces Blue as brand accent. Backend and Firebase are deferred, not approved implementation decisions.

## 2. Engineering preparation

- Start after PO accepts and merges WEB-01 PR #1. Fetch/pull latest main, verify clean working tree; create feat/web-02-layout-navigation.
- Read AGENTS.md, both architecture sources, WEB-01 and WEB-02 specifications, engineering conventions and authoring guide, WEB-01 report.
- Reuse WEB-01 implementation: SiteHeader.astro, foundation.css, navigation.ts, starlightRoute.ts, siteContent.ts, StarlightPage, registry/collections and three working demos. Audit the actual merged files and public Starlight API before overrides.
- Keep installed compatible Node 24.x, pinned pnpm, Astro/Starlight/React/TS strict and static output. No broad dependency upgrades, no Tailwind, global store, SSR, framework fork or duplicate shell. New dependencies only for a concrete in-scope need (e.g. fonts/icons).
- Maintain existing content validation, static output validation, tests and CI. Do not weaken gates.

## 3. WEB-02.1 — Shared App Shell

| Part | Target |
|---|---|
| Global Header | Sticky, 60px desktop |
| Content Toolbar | About 40px, only on content pages |
| Left Sidebar | 280px, independent scroll |
| Learn / Review Main | Centered max width 880px |
| Learn / Review Right Panel | 220px |
| Practice Main | Flexible width |
| Practice Right Panel | 320–360px, target 340px |
| Content padding | 24–40px article, 16–24px lab, mobile 16px |

Use document scroll; sticky header/sidebar/right panel with local overflow as needed. No page-wide body scroll lock except modal overlay. Both panels collapsible independently on desktop, no remount of interactive island. Persist panel preference by area; responsive hiding must not overwrite it. Render panel only when it serves content. Home and 404: no sidebar or toolbar. Reuse Starlight layout rather than duplicate. No drag-resize, tabs or fullscreen engine.

## 4. WEB-02.2 — Header Navigation

Logo Book Open + TesterLab, link home; Học tập / Ôn tập / Luyện tập; search, Light/Dark/System, GitHub. Native links, URL-driven active state, subtle orange active background. Contextual cross-links use stable metadata: lesson match first, phase route if it exists, then area index. If multiple labs exist, link existing phase/list rather than guessing. Avoid fabricated routes. Reuse existing cross-link logic, improve only as needed. Search via Starlight/Pagefind; Ctrl/Cmd+K, Escape and keyboard support where supported. No custom search engine, no mandatory area filters. One mobile drawer combines primary navigation and content tree. Toolbar contains breadcrumbs/panel toggles where needed. No login/avatar/account menu until functional in later scope.

## 5. WEB-02.3 — Sidebar Navigation

Level → Phase → Lesson/Lab; build from existing registry and collections. Learn shows all 5 levels and 12 phases with Coming Soon for unpublished phases; no draft content or broken links. Review/Practice show actual published content only, technical demos in separately labeled group. Question counts only if available from existing data. Expand/collapse independent, auto-open active branch, retain preference per area when practical. Long titles wrap; no horizontal sidebar overflow. Collapse to 0px with accessible reopen control. Active route wins over stale preferences. Optional sidebar filter only if trivial; not acceptance blocker. Reuse renderer for desktop/drawer; no custom navigation engine unless essential.

## 6. WEB-02.4 — Learn Layout

Phase Overview and Lesson Detail share shell. Overview: title, description, objectives, lesson list and actual counts when available. Lesson: breadcrumb, title/ID/description when available, readable article, TOC from H2/H3, anchors, sticky and responsive panel, previous/next links from ordered published metadata when applicable. Preserve Markdown/MDX and existing hydration. Use Starlight styling for tables, code, images and asides. Article max 880px even collapsed. Demo content only; no fake official lessons. PDF summary pin on Phase Overview, small link from lesson, references, quiz at end and related practice are layout destinations for later milestones; show only real data/working links. Full PDF sync, Figure/ReferenceList and content helpers WEB-03; quiz WEB-04. No requirement to generate absent phase/lesson routes.

## 7. WEB-02.5 — Review Layout

Index: bank overview, actual published counts, Level/Phase grouping or empty state. Detail: title, metadata, central quiz demo, session panel on right. Same question source as Learn. Basic styling and existing interactions preserved. Right panel layout anticipates count/progress, question navigation and reset, but only show actual supported values/actions. No full multi-question engine, scoring summary, aggregation, timers, history or analytics. Full Lesson/Phase Review, media renderer and session logic WEB-04.

## 8. WEB-02.6 — Practice Layout

Index: actual available lab list, phase grouping, cards or empty state. Detail: lab title, workspace, right instruction panel with available requirement/tasks and related links; flexible inner layout. Reuse existing input/result/reset demo. Design accommodates Simulator, Testing Sandbox, Documentation Editor and Project Lab; standard/split/project arrangements are future needs, not separate engines to implement now. No mandatory new labs, task tracking, automatic grading, evidence persistence, hints/solution engine or generic component registry beyond existing foundation. Keep lab logic isolated and intentional defects inside lab only. Full Practice Shell WEB-05.

## 9. WEB-02.7 — Design Tokens and Theme

| Token | Light | Dark |
|---|---|---|
| Accent | #C2410C | #FB923C |
| Accent hover | #9A3412 | #FDBA74 |
| Accent surface | #FFF7ED | #431407 |
| Accent foreground | #FFFFFF | #111318 |
| Background | #FFFFFF | #111318 |
| Sidebar | #F8FAFC | #191C22 |
| Surface | #F1F5F9 | #22262E |
| Text primary | #1E293B | #E5E7EB |
| Text secondary | #64748B | #9CA3AF |
| Border | #E2E8F0 | #303640 |

Semantic colors stay independent: success #15803D/#4ADE80, error #B91C1C/#F87171, warning #A16207/#FACC15, info #2563EB/#60A5FA, neutral #64748B/#9CA3AF (Light/Dark). Adjust contrast where necessary; pair state color with text/icon. Orange for brand, active navigation, links and primary actions, not all semantic blue. Use explicit accent foreground. Reuse Starlight theme engine, default System, persist choice and respond to OS. Avoid theme flash and remounts.

Be Vietnam Pro UI/body, JetBrains Mono code; self-host with Vietnamese subset and fallback where practical. Body 16px/1.75; headings 32/24/20/18px; UI 14px, caption 12–13px, code 13–14px. Spacing base 4px; radius 4/8/12px; buttons/inputs ~40px, mobile target 44px; minimal shadow, no decorative animation. Lucide outline 16/20/24px, native controls. CSS variables and scoped component CSS, no need for standalone design system or exhaustive token catalog. Respect reduced motion.

## 10. WEB-02.8 — Responsive and Accessibility

| Width | Target |
|---|---|
| >=1280px | Three columns when space permits |
| 1024–1279px | Left sidebar, secondary panel collapsed by default |
| 768–1023px | Drawer, collapsible secondary content |
| <768px | One column, shared drawer |

Support 320 CSS px; responsive behavior must not lose quiz/lab data. Mobile: Learn TOC at top, Review session info collapsible, Practice requirement before workspace. Lab complexity may warrant desktop recommendation. Keep wide tables/code local scroll, not hidden page overflow. Semantic HTML, skip link, accessible labels, visible focus, keyboard navigation, overlay focus management/Escape, sensible contrast and reduced motion. WCAG 2.2 AA is long-term target, not a compliance claim; WEB-02 basic smoke, full acceptance WEB-06.

## 11. WEB-02.9 — Homepage and Entry Pages

Homepage follows Learning Dashboard reference, not a marketing landing page. Compact left-aligned introduction; CTA Bắt đầu học (Getting Started or first published lesson via clear link) and Xem lộ trình; starting/current available phase and lesson list; Review/Practice entry; compact roadmap preview and footer. Keep layout ready for future personalization without implementing fake account/progress, or showing invented counts. No hero banner required. No personal history yet. Show genuine empty state when no official lesson exists, separately identify demos. Use data from curriculum registry, not duplicate hardcoded curriculum.

Required static routes: /, /roadmap/, /getting-started/, /learn/, /review/, /practice/, existing demo routes and custom 404. Phase/lesson/lab route convention per architecture; generate only when valid content exists. Roadmap shows all 5 levels/12 phases, Getting Started explains Learn → Review → Practice → Reflect, no extra Reflect menu. Include basic title, description, vi language, favicon and links; canonical/sitemap only if production config known, demo noindex where practical. PDF source link if real; document sync WEB-03. Do not add analytics/tracking. No artificial redirects for missing URLs.

## 12. WEB-02.10 — Validation and delivery

Run from website/: frozen install, pnpm check, pnpm format:check, pnpm validate:content, pnpm test, pnpm build. Reuse existing browser smoke script, updating assertions only for legitimate changed UI. Verify direct routes/refresh, active nav/sidebar, panel collapse, search, theme, desktop/mobile layout and three demos (hydration, answer, input/result/reset). Smoke representative 390px mobile and 1280/1440px desktop, basic keyboard and overflow; no exhaustive matrix or mandatory screenshot. Unit tests for meaningful new navigation/data logic; no coverage quota. Report commands/results, known issues and untested items.

Vercel project tester-lab: Astro preset, root website, Node 24.x, pinned pnpm, frozen install, pnpm build, dist, main production branch. Static output, no SSR/adapter/functions, no build secrets or hardcoded domain. Deploy feature branch preview and check real URL when access allows; report deployment blockers explicitly. No screenshot, screenshot manifest or visual evidence report. PO directly reviews UI in browser. Do not merge or promote production without authorization.

Update README/CHANGELOG with actual implementation, branch and relevant spec links; report PR URL, SHA, CI status, Vercel Preview URL and limitations. No unrelated root PDF workflow changes from implementation agent. Blocker/Critical/Major affecting shell or build must be fixed; minor cosmetic details can be accepted by PO.

## 13. Explicit out of scope and Definition of Done

WEB-02 is complete when shared UI shell, all three area frames, Homepage/entry pages, orange themes and navigation are usable on desktop/mobile; existing prototypes still work; CI/static build and Vercel preview are ready for PO review. No detailed menu workflow, complete engines, curriculum authoring or full accessibility/E2E suite. No screenshot acceptance.

WEB-03 Learning Infrastructure; WEB-04 Review Infrastructure; WEB-05 Practice Infrastructure; WEB-06 Web Core Acceptance. WEB-07+ is deferred: user account, simple email/password possibility, backend technology (Firebase is only a candidate), learning progress/history and analytics. Do not add Firebase SDK, DB, auth scaffolding, guest sync, backend interfaces or fake personal data in WEB-02. Maintain stable IDs for future evolution.

## 14. Approved WEB-02.12 amendment — UI refinement and Guest Learning

This amendment supersedes the earlier exclusion of auth UI and local guest progress only. Header follows the supplied Algo Lab markup: icon + label for Learn, Review, Practice, Progress; Search, Theme and Account; GitHub in footer. Homepage follows learnsystem.design's main/aside arrangement: Introduction, Resume Learning, Current Phase, Roadmap; Progress, Playground and Question Bank. Use actual published metadata and separate Demo counts; preserve Orange and Light/Dark/System. Mobile reflows to one column. Login/Register are bare layouts with testing-themed original illustrations, email/password, display name and confirmation on register; no real authentication, credential storage or provider. Guest learning uses versioned localStorage, stable IDs, distinct attempt IDs, explicit completion, actual answer/execution history and safe failure handling. Progress is available without account. Future BE: register new account imports guest data idempotently; login existing account never imports it; logout restores separate guest data; clear only successfully imported data. No backend adapter or import implementation yet. After WEB-02 merge, PO will establish dev/main and BE-01 separately. Existing branch/PR, no screenshot required.

## 15. Approved WEB-02.13 — Shared UI & Header Refinement

Homepage header omits section links; entry paths remain accessible in dashboard cards and CTA. Shared logo/search/language/theme/account controls; theme icon only, retain Light/Dark/System. Language dropdown VI/EN with stored preference; translate application UI and explicitly identify Vietnamese content fallback. For this foundation preserve existing URLs and Vietnamese content, no duplicate content IDs or guest storage migration; localized content routing and bilingual curriculum are future work. Shared UI primitives, semantic design tokens and CSS split. No BE, auth or engine changes. Verify desktop/mobile, locale persistence, theme, navigation and regression; update PR #2. No screenshot requirement.
