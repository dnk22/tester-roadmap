# Website Architecture v1.1

**TesterLab | Specification đã chốt | 11/12/2026**

> **Applicability notice (2026-12-12):** Historical WEB-01/02 baseline. Later BE-01/BE-02/BE-02.10 approved specifications and Implementation Status govern current auth/data and milestone scope. [CONTENT-ARCH v0.1](specifications/content-architecture.md) records the provisional skill-oriented curriculum target; the existing Level/Phase route and metadata conventions below are not the target design for future content. Runtime changes require separate approved implementation scope.

## 1. Mục tiêu và phạm vi

TesterLab (repository tester-roadmap) là website tự học Manual Testing công khai, từ Newbie đến Middle, kết hợp tài liệu, câu hỏi ôn tập và môi trường thực hành. Roadmap Architecture v1.0 (5 level, 12 phase) tiếp tục là baseline đào tạo; tài liệu này chỉ đặc tả nền tảng website, không thay thế syllabus.

Ba khu vực độc lập nhưng liên kết: Học tập (Learn), Ôn tập (Review), Luyện tập (Practice). Không đăng nhập, phân quyền, CMS, LMS, database hay backend riêng cho MVP. Không yêu cầu công nghệ nổi bật; ưu tiên đọc dễ, thao tác rõ, thêm bài học đơn giản, tái sử dụng component và static deployment. Các lab cần HTTP API thật hoặc database sẽ được quyết định ở phase đào tạo tương ứng.

## 2. Technology stack

| Thành phần | Quyết định |
|---|---|
| Framework | Astro + Starlight |
| Tương tác | React + TypeScript; hydrate khi cần |
| Content | Markdown/MDX, Astro Content Collections |
| Dữ liệu quiz/lab | JSON và metadata có schema |
| Styling | Starlight CSS + CSS variables/custom CSS |
| Icons | Lucide outline |
| Package manager | pnpm, lockfile commit |
| Hosting | Vercel, static output |
| Source control | GitHub dnk22/tester-roadmap |

Không Next.js, Tailwind, Redux, Zustand, TanStack Query hoặc UI framework lớn nếu chưa có nhu cầu. Chọn exact version tương thích tại WEB-01, không khóa phiên bản giả định trong specification. Starlight cần prototype để kiểm chứng Header/Sidebar theo route và custom Practice layout; ưu tiên override tối thiểu, không fork framework. Nếu prototype không đáp ứng, review kiến trúc trước khi đổi stack.

## 3. Navigation và routing

Header dùng chung: logo TesterLab, Học tập, Ôn tập, Luyện tập, Search, Light/Dark/System, GitHub. Active menu theo route. Header cố định cao 60px. Logo dẫn về trang giới thiệu. Không có menu Tiến độ, Thử thách, Tóm tắt riêng trong MVP.

| Route | Mục đích |
|---|---|
| / | Learning Dashboard: giới thiệu ngắn, bắt đầu học, phase hiện có, Review/Practice, roadmap |
| /roadmap/ | Roadmap tổng thể, pin tài liệu chương trình |
| /getting-started/ | Hướng dẫn học |
| /learn/ | Danh mục học tập |
| /learn/phase-01/ | Overview Phase 01 |
| /learn/phase-01/01-01-computer-software/ | Bài học |
| /learn/phase-01/review/ | Tổng kết phase nếu có |
| /review/ | Ngân hàng câu hỏi |
| /review/phase-01/ | Ôn tập tổng hợp phase |
| /review/phase-01/01-01-computer-software/ | Ôn tập theo bài nếu có |
| /practice/ | Danh mục bài luyện tập |
| /practice/phase-01/ | Danh mục lab theo phase nếu có |
| /practice/phase-04/04-05-boundary-value/ | Ví dụ lab theo bài |

Các URL trên là convention và ví dụ, không đồng nghĩa nội dung đã được viết. ID phase, lesson, question và practice ổn định; slug rõ nghĩa, không dùng hash router. Practice có ID riêng nếu một lesson có nhiều lab. Khi chuyển menu ưu tiên chủ đề tương ứng nếu có, nếu không về trang danh mục phù hợp. Có link xem lý thuyết, ôn tập, luyện tập hai chiều; không tạo broken link tới nội dung chưa xuất bản.

Sidebar tổ chức Level → Phase → Lesson/Lab; có overview cho phase và phase review nếu phù hợp. Các nhánh mở/đóng, tự mở nhánh active, giữ trạng thái khi điều hướng trong cùng khu vực, scroll độc lập, có thể thu gọn. Học tập có thể hiển thị phase chưa có nội dung với trạng thái Coming soon; Ôn tập và Luyện tập chỉ hiện mục có nội dung. Không tạo bài giả. Giữ đủ 5 level và 12 phase theo roadmap baseline.

## 4. Learn System

Layout desktop: sidebar khóa học, article, table of contents (TOC) theo heading. Previous/Next theo thứ tự học. Trang Overview trình bày mục tiêu, prerequisites, danh sách lesson và tài liệu phase đã chốt. Phase Review (trong Learn) là trang tổng kết, learning gate và bài liên quan; khác với trang quiz tổng hợp trong Review.

| Section của lesson | Điều kiện |
|---|---|
| Learning Objectives | Bắt buộc |
| Prerequisites | Nếu có |
| Theory | Bắt buộc |
| Examples | Nếu có |
| Real-world Application | Nếu phù hợp |
| Common Mistakes | Nếu có |
| Summary | Bắt buộc |
| Review Questions | Nếu có |
| Related Practice | Nếu có |
| References | Bắt buộc |

Content convention linh hoạt; không render section rỗng. Tiếng Việt, giữ thuật ngữ chuyên ngành tiếng Anh. Bài lý thuyết dùng .md; bài có component dùng .mdx. Diagram, bảng, code block, note/tip/warning/example giúp giải thích kiến thức, không trang trí dư thừa. Interactive simulator nhỏ có thể inline để minh họa; bài thực hành nghiệp vụ hoàn chỉnh đặt tại Practice và liên kết từ lesson. References gồm title, URL, loại (video/bài đọc/official), nguồn, ngôn ngữ và mô tả ngắn khi có; chỉ hiển thị thời lượng đã xác minh. Nội dung và nguồn từng lesson được thảo luận/chốt khi tới phase; không sao chép nội dung trả phí.

## 5. Review System và Quiz Carousel

Review là khu vực riêng dùng chung layout: sidebar Level/Phase/Subphase, quiz ở giữa, session info bên phải (tổng số câu, số đã trả lời, đúng/sai). MVP hỗ trợ Lesson Review và Phase Review. Phase Review tổng hợp câu hỏi các lesson và câu riêng của phase nếu có, deduplicate bằng ID. Level Review, All Questions, Random Review và Incorrect Answers để sau.

Quiz Carousel dùng chung tại cuối bài Learn và trang Review. Mỗi lần chỉ render một câu; có số thứ tự, tổng số, progress, Previous/Next và nút chuyển nhanh tới câu. Không autoplay. Chọn đáp án rồi submit; hiển thị đúng/sai, đáp án đúng, giải thích, khóa chỉnh sửa câu đã submit trong phiên. Giữ đáp án khi chuyển câu, cho phép bỏ qua rồi quay lại. Khi tất cả câu đã submit, có thể xem tổng số đúng/sai và tỷ lệ đúng, xem lại đáp án hoặc làm lại không giới hạn. Không timer, không gate điểm để học tiếp. Local state chỉ giữ trong phiên; không cam kết giữ phiên qua reload hoặc giữa hai route.

MVP: single-choice, multiple-choice, true/false. Multiple-choice chấm đúng khi tập lựa chọn khớp tập đáp án; không tính điểm một phần trong MVP. Scenario-based có thể dùng single/multiple-choice. Fill-in-the-blank, matching, ordering và các loại tự luận chuyên biệt để sau. Trạng thái option: default, selected, correct, incorrect, disabled; có text/icon cùng màu, keyboard navigation và focus rõ. Hiệu ứng nhẹ 150–200ms, tôn trọng reduced motion.

### Question Bank

Một nguồn duy nhất; không duplicate câu hỏi giữa Learn và Review. JSON tổ chức theo phase/lesson, validate bằng Content Collections hoặc schema tương đương khi build. Mỗi question có id duy nhất, lessonId (hoặc phaseId cho câu tổng hợp), type, question, options (id/text), correctAnswers, explanation; difficulty/tags tùy chọn. Kiểm tra reference, option ID, đáp án hợp lệ, số đáp án tương ứng loại câu hỏi. Dùng QuizCarousel, QuestionRenderer, QuizFeedback, QuizSummary khi cần. Dữ liệu public bao gồm đáp án; không phải hệ thống thi bảo mật.

## 6. Practice System

Layout riêng: sidebar danh mục, workspace rộng ở giữa, instruction panel bên phải (320–360px), có thể thu gọn sidebar để dành diện tích cho lab. Dùng chung header và navigation; mỗi lab có layout nội bộ phù hợp. Practice Shell gồm tiêu đề, phase, độ khó (nếu có), workspace, requirement, nhiệm vụ, hint/solution (chủ động mở), result/notes, reset và link lý thuyết/ôn tập. Chỉ render panel có nội dung.

| Loại | Ví dụ định hướng |
|---|---|
| Simulator | Client–Server, HTTP, JSON, BVA, State Transition |
| Testing Sandbox | Login/Register, validation, responsive, bug hunting |
| Documentation Editor | Test case, checklist, RTM, bug report |
| Project Lab | E-commerce, API, SQL, Personal Finance |

Mỗi lab có metadata: id, phaseId, lessonIds, title, mô tả, loại, requirement, task và component key; hint, solution, difficulty, prerequisites tùy nhu cầu. Registry component nối metadata tới implementation. Không đặt logic nghiệp vụ lab vào shared shell. Có dữ liệu giả lập, reset xác định được trạng thái ban đầu. Bài mở có rubric/đáp án tham khảo, không tự động coi mọi kết quả khác đáp án là sai. Không nhập credentials thật, không gửi request tới hệ thống production hoặc API ngoài chưa được cho phép. Defect cài đặt sẵn chỉ tồn tại trong sandbox có chủ đích; không dùng dữ liệu cá nhân hoặc secret.

HTTP simulator client-side phải ghi rõ là mô phỏng, không thay cho API thật để học Postman/Network/CORS. SQLite in-browser là ứng viên SQL lab, chưa chốt. API/SQL lab hoàn chỉnh, project lab phức tạp và backend chuyên biệt hoãn tới phase liên quan.

## 7. Repository và tài liệu

Dùng repo hiện tại, không tạo workspace monorepo phức tạp. Root sources/ là Markdown specification đã chốt; root docs/ chỉ chứa PDF. Nội dung bài học thực tế ở website/src/content/docs/ theo convention Starlight, không phải root docs/. Không đưa file .md nguồn vào root docs/.

```text
tester-roadmap/
  .github/workflows/
  sources/
    specifications/content-architecture/module-tree/foundational-knowledge.md
    website-architecture.md
  docs/
    01-roadmap-architecture.pdf
    website-architecture.pdf
  scripts/
  website/
    public/images/
    scripts/sync-documents.mjs
    src/
      content/docs/learn/
      content/questions/
      content/practices/
      components/layout/
      components/common/
      components/learning/
      components/quiz/
      components/practice/
      labs/
      pages/review/
      pages/practice/
      config/
      styles/
      utils/
      content.config.ts
    astro.config.mjs
    package.json
    pnpm-lock.yaml
    tsconfig.json
  AGENTS.md
  README.md
  CHANGELOG.md
```

Cây là mục tiêu, chưa phải trạng thái hiện tại; chỉ tạo thư mục khi có nhu cầu. Shared component tách rõ trách nhiệm, không abstract quá sớm. Sidebar và routing lấy metadata từ nguồn chung để tránh drift. Build kiểm tra ID trùng, reference/link nội bộ, question schema, lab component key và asset cần thiết.

Markdown specification là source of truth cho PDF; nội dung bài học chi tiết nằm ở content collection. Không tự động coi specification là lesson. Pin Roadmap Architecture ở /roadmap/; pin PDF và link Markdown chính thức tại đầu Phase Overview khi đã chốt, kèm version. Không hiển thị link giả khi chưa có tài liệu. Sync PDF từ root docs/ vào generated static assets khi build, không commit bản sao; thiếu PDF đã khai báo phải báo lỗi. PDF xem/tải, Markdown link GitHub. Các specification mới tiếp tục commit cả source và PDF. Roadmap Architecture v1.0 giữ nguyên.

## 8. UI/UX Design System

Minimal Documentation + Technical Workspace, tham khảo Algo Lab và Homepage Learning Dashboard của https://learnsystem.design/ nhưng không sao chép giao diện hoặc asset. Neutral Slate, accent Orange; một accent cố định, Light/Dark/System (mặc định theo hệ điều hành), lưu preference localStorage. Màu chỉ nhấn active nav, button chính, link, focus; không dùng màu như tín hiệu duy nhất.

| Token | Light | Dark |
|---|---|---|
| Background | #FFFFFF | #111318 |
| Sidebar | #F8FAFC | #191C22 |
| Surface | #F1F5F9 | #22262E |
| Text primary | #1E293B | #E5E7EB |
| Text secondary | #64748B | #9CA3AF |
| Border | #E2E8F0 | #303640 |
| Accent | #C2410C | #FB923C |
| Accent hover | #9A3412 | #FDBA74 |
| Accent surface | #FFF7ED | #431407 |
| Accent foreground | #FFFFFF | #111318 |

Semantic colors độc lập: success/passed #15803D, error/failed #B91C1C, warning/blocked #A16207, info #2563EB, neutral/not executed #64748B (light baseline). Dark variants và foreground trên button phải kiểm tra contrast thực tế; không áp dụng máy móc màu light cho dark. Status kết hợp label/icon, phân biệt validation error với test failed theo ngữ cảnh.

Be Vietnam Pro cho UI và nội dung, JetBrains Mono cho code, JSON/SQL/HTTP; ưu tiên self-host có Vietnamese subset và fallback. H1 30–32px/600–700, H2 24px/600, H3 20px/600, body 16px/400 line-height 1.7–1.75, sidebar/header 14px, caption 12–13px, code 13–14px. Icons 16/20/24px.

Spacing base 4px (4, 8, 12, 16, 20, 24, 32, 40, 48); radius 4/8/12px, border 1px, button 36–40px, input 40px, card padding 16–24px, section spacing 24–32px, minimal shadow. Touch target phù hợp trên mobile. Không gradient, glassmorphism, animation trang trí hoặc gamification.

| Layout | Desktop |
|---|---|
| Learn | Sidebar 280px, article max khoảng 800–880px, TOC 220px |
| Review | Sidebar 280px, quiz vừa chiều đọc, session info |
| Practice | Sidebar 260–280px, flexible workspace, instruction 320–360px |

Content padding 24–40px desktop. Từ 1280px ưu tiên 3 cột khi đủ không gian; 1024–1279px thu gọn panel phụ; 768–1023px sidebar drawer; dưới 768px một cột, drawer, TOC thu gọn. Kích thước là target, không ép fixed width gây overflow. Mobile phải đọc và làm quiz được; lab phức tạp có thể khuyến nghị desktop, vẫn hiển thị hướng dẫn. Chưa cần resize panel bằng drag.

Accessibility mục tiêu WCAG 2.2 AA: contrast, semantic HTML, keyboard, focus visible, label/aria, feedback trạng thái, reduced motion; kiểm tra trong acceptance, không tuyên bố đã đạt trước khi test. Search tích hợp Starlight/Pagefind; MVP ưu tiên nội dung học và trang danh mục có text indexable, không giả định mọi nội dung React client-side được index.

## 9. Implementation plan (WEB)

| Milestone | Nội dung |
|---|---|
| WEB-01 | Astro/Starlight/React/TS/pnpm, project foundation, prototype 3 route/sidebars và custom page |
| WEB-02 | UI Foundation: shared shell, header/sidebar/TOC, Orange theme, responsive, Homepage dashboard và khung ba khu vực; không phát triển engine chi tiết |
| WEB-03 | Learning content convention, Markdown/MDX, PDF pin/sync, references, lesson navigation |
| WEB-04 | Question Bank/schema, QuizCarousel, Lesson/Phase Review, liên kết Learn |
| WEB-05 | Practice Shell, metadata, demo simulator/sandbox, reset/hint/solution |
| WEB-06 | Test, CI, static build, Vercel deployment, acceptance |
| WEB-07+ | Sau Web Core: authentication, backend, progress, lịch sử, bookmarks và analytics; công nghệ và phân phase sẽ quyết định sau |

MVP = WEB-01–06. Chỉ dùng ít nội dung demo có nhãn rõ để kiểm chứng platform; không xuất bản syllabus chưa được chốt như bài học chính thức. WEB-07+ là định hướng, chưa chốt Firebase hay backend khác; Email/Password đơn giản là ý tưởng sẽ review lại. Chưa triển khai persistence cá nhân hoặc guest sync trong WEB-02. Dữ liệu tiến độ không chứng minh năng lực nghề nghiệp. Không tài khoản, server grading, leaderboard, chứng chỉ, CMS, AI grading, timer/thi thử, backend/database chung trong MVP.

Git strategy website: feature branch → PR → review → merge; commit theo milestone, README/CHANGELOG và AGENTS.md khi triển khai. Không thay đổi nội dung đào tạo đã chốt ngoài scope. Tách website CI với tài liệu PDF khi cần.

## 10. Acceptance criteria MVP

- Static build và typecheck thành công; pnpm lockfile và CI reproducible.
- Ba khu vực truy cập trực tiếp URL, refresh/deep link đúng, active nav/sidebar đúng; previous/next và cross-link không lỗi.
- Markdown/MDX render đúng, TOC, search, theme, responsive, PDF pin/download và nguồn Markdown hoạt động.
- Cùng question ID và đáp án ở Learn/Review; phase aggregation không trùng; single/multiple/true-false, submit/feedback, back/next, summary, reset được kiểm thử.
- Demo lab tương tác đúng requirement demo, có reset/hint/solution khi cần; không dùng production data.
- Kiểm tra desktop/mobile, keyboard/focus/contrast, không horizontal overflow toàn trang; code/table/workspace có scroll cục bộ nếu cần.
- Deploy public Vercel thành công; không auth; không claim hoàn thành trước khi có evidence.

## 11. Quản trị và bước tiếp theo

Đây là Website Architecture v1.1: đổi brand TesterLab, Orange Accent, Homepage Learning Dashboard và tinh giản WEB-02. Roadmap đào tạo v1.0 không đổi. Các giá trị UI là target cần kiểm chứng; exact dependency versions, chi tiết lab, bài giảng và reference cụ thể còn mở theo phase. Quy tắc schema, route fallback và test gates ở đây làm rõ cách thực thi, không mở rộng tính năng MVP.

Sau khi WEB-01 được nghiệm thu và merge, thực hiện WEB-02 theo specification riêng. Sau khi MVP hoàn thành, quay lại Competency Matrix, Detailed Curriculum và các mục đào tạo tiếp theo. Không thay đổi Roadmap Architecture v1.0.

## 12. Revision v1.1 — WEB-02 UI Foundation

- Chi tiết thực hiện tại [WEB-02 Implementation Specification](web-02-implementation-spec.md). Nếu có khác biệt về scope WEB-02, tài liệu này ưu tiên specification WEB-02 mới nhất.
- Homepage không sidebar/toolbar; compact hero, CTA thực, current phase/lesson khi có, Review/Practice entry và roadmap preview. Progress/Account phụ thuộc milestone sau, không làm chức năng giả. Footer gọn.
- Hai panel thu gọn độc lập trên desktop; document scroll, panel scroll riêng. Preference theo khu vực, URL là nguồn active route. Mobile dùng một navigation drawer; panel phụ chuyển thành collapsible. Mục tiêu 320 CSS px, touch target chính 44px.
- WEB-02 chỉ dựng khung và dùng lại demo WEB-01; PDF sync, quiz engine, practice engine và nội dung chi tiết giữ ở milestone tương ứng. Không bắt buộc screenshot nghiệm thu; PO trực tiếp review Vercel Preview. Không chốt Firebase/BE, không cài SDK backend.
