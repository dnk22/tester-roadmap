# CA-02.3 — Navigation & Routing v0.3

Date: 2026-12-12. AGREED: NAV01–NAV25, including product terminology. Design approval only; CONTENT-ARCH remains DRAFT for implementation. Public copy follows [Product Terminology](product-terminology.md). Internal Domain/Module/Lesson names and IDs remain unchanged.

## 1. Global navigation and homepage

Preserve Astro/Starlight, existing header/layout, shared components, search, theme, VI/EN UI preference, account controls and responsive navigation. Three main areas: Bài học / Lessons, Ôn tập / Quizzes, Thực hành / Practice. No exam menu until a later approved feature is available. Keep homepage, progress, login/register paths. PO amendment: remove /getting-started/ and /roadmap/ and associated links/cards; hero and nested resume/discovery card retained. Exactly three hero CTAs in order Bắt đầu học -> /learn/, Ôn tập -> /quizzes/, Thực hành -> /practice/; locale-aware. Preserve existing homepage layout and progress section; replace Level/Phase content with topic/chapter content, use Software Testing rather than Manual Testing-only branding. Continue learning uses last relevant published lesson, or a suitable first published lesson. Domain cards and question counts use published data for learning availability; planned inventory must be clearly distinguished from progress denominators. Retain playground entry when actual practice is available; no dead or fake controls.

## Area overview (PO amendment)

First sidebar item in each area is Tổng quan / Overview, linking to root /learn/, /quizzes/, /practice/. Visual domain cards with localized titles/descriptions and accurate availability/counts. Learn click opens canonical domain overview; Quizzes and Practice click opens matching domain-scoped filter at existing root, not a second route hierarchy. Use meaningful empty states and no dead links for unavailable content. Practice only actual published exercises; no forced empty branches. Optional relevant filter/start actions, no fake stats. Retain header and design system. Full quiz/practice data and workspace owned by respective engines. Root VI and /en/ EN per ENG-01, shared identity and explicit fallback.

## 2. Lessons

Sidebar: area overview -> expandable topic -> topic overview -> expandable chapter -> combined chapter overview -> ordered lessons -> chapter quiz. No separate chapter summary or nested Learn/Review/Practice under each lesson. Use human-readable localized titles, not technical IDs or internal taxonomy labels. Chapter overview summarizes knowledge and links corresponding lessons. Lesson ends with embedded Knowledge Check, references and related practice before quiz. Previous/next follows published content order, with last lesson next to chapter quiz. Overview and chapter quiz are not lessons; no learning-access gate based on progress. Show current route and expand ancestors on direct navigation/refresh. Preserve existing Starlight desktop/mobile behavior and accessibility; keep scroll/context where feasible. Right-side TOC remains available on suitable long content.

## 3. Canonical route contract

| Route | Purpose |
|---|---|
| / | Learning dashboard |
| /progress/ | Progress |
| /login/, /register/ | Existing authentication |
| /learn/ | Topics |
| /learn/:domainSlug/ | Topic overview |
| /learn/:domainSlug/:moduleSlug/ | Chapter overview |
| /learn/:domainSlug/:moduleSlug/:lessonSlug/ | Lesson including Knowledge Check |
| /learn/:domainSlug/:moduleSlug/quiz/ | Chapter Quiz |
| /quizzes/ | Central question bank and practice filters |
| /quizzes/?domain=newbie | Topic filter |
| /quizzes/?domain=newbie&module=n01 | Chapter filter |
| /quizzes/?lesson=n01-l003 | Lesson filter |
| /practice/ | Internal exercise catalog |
| /practice/?domain=foundation&module=f04 | Catalog filter |
| /practice/:practiceSlug/ | Independent exercise workspace |

PO acceptance of the immediately preceding proposal is interpreted as adopting /quizzes/ instead of /review/; internal Review feature names may remain. No duplicate route architecture or compatibility layer for disposable development content. Before release, check public links/indexed URLs and handle actual external dependencies under existing release policy. Use one canonical route builder, slug uniqueness within parent (practice slug globally unique), reserve quiz within a chapter, validate direct URLs and filter ancestry; IDs are stable filter values, not path-derived relations. Invalid content route returns 404; exact invalid-filter UI and URL normalization to settle with implementation. No new router/framework. Language changes must not change identity or progress; exact content localization/version routing remains CA-06.

## 4. Quizzes

Single filtered question-bank experience, no static page for every combination. Cascading optional topic/chapter/lesson selection, using centralized bank and canonical parent relations. [CA-03](question-bank-assessment.md) agrees random/all/incorrect/unanswered/bookmarked modes; count selection 5/10/20/30/50 or All bounded by API cap, fixed assignments, Guest local/Account server-authorized, feedback after full submit for designated quizzes and optional per-question feedback for flexible quizzes. Exact caps/batching/assignment lifecycle and history UI remain OPEN. Designated lesson/chapter completion quizzes are distinct from flexible practice quizzes, share bank and reusable engine where appropriate. Flexible quizzes may update question progress/history but not lesson/chapter completion. Completion follows CA-02.1.

## 5. Practice and cross-navigation

Catalog/sidebar lists only published internal exercises with published relevant scope; do not copy empty lesson branches. Group by topic/chapter; independent workspace slug can serve related lessons. Link from lesson to related exercise, from exercise to relevant lessons, from lesson to scoped quizzes, from quiz feedback to relevant lesson/reference, from chapter quiz to overview and relevant lessons. Hide unavailable internal practice links; external exercises/references belong with the learning content and are not internal completion events. Exact relation/engine contracts CA-04. No mandatory practice gate.

## 6. Publication and product language

Only published content with published ancestors enters official learning navigation, search, assignment and current progress denominators. Draft/archived content not publicly routable for learning. Area overview may show approved planned names with Coming Soon label; no draft lesson content, misleading links or fake completion counts. No development fixtures, demo panel, raw internal error, unfinished feature or internal taxonomy/IDs in production learner UI. This is a content publication policy, not branch/host-dependent product logic. Use real learning simulations only when pedagogically relevant, not development fixtures. Preserve explicit Vietnamese fallback when translation unavailable. User-facing language and i18n follow Product Terminology.

## 7. Decision register

| ID | AGREED decision |
|---|---|
| NAV01 | Preserve header/layout and three main areas |
| NAV02 | Homepage topic/chapter replacing Level/Phase |
| NAV03 | Lessons sidebar follows Domain/Module/Lesson |
| NAV04 | Combined overview first, chapter quiz last |
| NAV05 | Hierarchical slugs |
| NAV06 | Embedded lesson Knowledge Check |
| NAV07 | Dedicated chapter quiz route |
| NAV08 | Filtered Quizzes area |
| NAV09 | Flexible quizzes distinct from completion |
| NAV10 | Published internal exercises only in Practice |
| NAV11 | Independent practice URL |
| NAV12 | Cross-navigation |
| NAV13 | SUPERSEDED: standalone roadmap removed; approved planned names may appear in area overview |
| NAV14 | Published-only learning/search/progress |
| NAV15 | Retain Astro/Starlight/shared components |
| NAV16 | No navigation access gates |
| NAV17 | VI Bài học / Ôn tập / Thực hành |
| NAV18 | EN Lessons / Quizzes / Practice |
| NAV19 | Domain = Chủ đề / Topic |
| NAV20 | Module = Chương / Chapter |
| NAV21 | Descriptive titles, no technical codes |
| NAV22 | Future Thi thử / Mock Exams |
| NAV23 | One bank for all quiz/exam purposes |
| NAV24 | No dev fixtures/unfinished features/internal terms on PROD |
| NAV25 | Consistent existing i18n for learner copy |

Mock Exams is future scope only; certification blueprint, time limits, eligibility and scoring not designed/authorized. Next CA-02.4 Lesson Architecture. Physical router implementation, route tests, exact layout, question and exercise contracts, publishing and release acceptance remain pending.
