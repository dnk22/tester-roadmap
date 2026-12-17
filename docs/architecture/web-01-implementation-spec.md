# WEB-01 — Implementation Specification v1.0

**Tester Roadmap | WEB-01.0 Engineering Handoff | 11/12/2026**

## 1. Baseline và trách nhiệm

Roadmap Architecture v1.0 và Website Architecture v1.0 là baseline đã chốt. Tài liệu này đặc tả triển khai WEB-01.1–01.6 và bổ sung các quyết định Content Architecture được duyệt sau Website Architecture v1.0. Không thay đổi 5 level, 12 phase hay phạm vi MVP. Khi có mâu thuẫn chưa giải quyết, báo cáo để Product Owner quyết định, không tự sửa baseline.

Product Owner phê duyệt yêu cầu, scope và merge. ChatGPT phụ trách kiến trúc, specification, review PR và nội dung đào tạo. Mít là Primary Developer chịu trách nhiệm code, test, commit, push và PR. Codex chỉ hỗ trợ khi có blocker hoặc validation thực sự cần thiết; không mặc định giao lại công việc.

WEB-01 là technical foundation; Web Core Base hoàn chỉnh sau WEB-06. WEB-07 và chương trình đào tạo chi tiết chưa triển khai.

## 2. WEB-01.1 — Technology & Dependency Setup

Khởi tạo project độc lập trong website/; không thêm monorepo workspace. Astro + Starlight + React + TypeScript, static output, ESM, strict TypeScript. Node.js 24 LTS và pnpm. Xác minh phiên bản stable thực tế từ registry, engines, peer dependencies và release documentation trước khi chọn exact versions. Pin runtime/package manager nhất quán với CI; commit pnpm-lock.yaml. Không dùng prerelease, bỏ qua peer conflict hoặc ép version chỉ để build.

| Dependency | Scope |
|---|---|
| astro, @astrojs/starlight | Core documentation |
| @astrojs/react, react, react-dom | Interactive islands |
| typescript, @astrojs/check | Type safety |
| prettier, prettier-plugin-astro | Formatting |
| lucide-react | Chỉ khi có sử dụng |
| Fontsource fonts | WEB-02 |
| vitest | Khi có logic cần unit test |
| Playwright test suite | WEB-06; smoke test nhẹ có thể dùng sớm |

Scripts tối thiểu: dev (astro dev), build (astro build), preview (astro preview), check (astro check), format, format:check. Thêm validate:content hoặc test khi có logic tương ứng. Tất cả lệnh chạy từ website/ trừ khi chỉ định khác. Build không phụ thuộc secret hoặc backend. Ghi phiên bản đã chọn và lý do trong báo cáo PR, không giả định version ở specification.

## 3. WEB-01.2 — Project Structure & Conventions

Tuân thủ AGENTS.md và [Coding Conventions](../workflows/development/coding-conventions.md). Astro-first: Astro/HTML cho shell, static content, navigation; React chỉ cho state và interaction, hydrate theo nhu cầu (client:load hoặc client:visible phù hợp). Không global store mặc định. Không Next.js, Tailwind, CMS, server API hoặc framework UI lớn.

```text
website/
  public/
  src/
    assets/learning/
    components/layout/
    components/common/
    components/learning/
    content/docs/learn/
    content/questions/
    content/practices/
    config/
    labs/
    pages/review/
    pages/practice/
    styles/
    types/
    utils/
    content.config.ts
  astro.config.mjs
  package.json
  pnpm-lock.yaml
  tsconfig.json
```

Đây là cấu trúc định hướng, chỉ tạo thư mục có file được sử dụng. Root docs/ chỉ PDF; docs/ chứa specification và nguồn PDF; docs/ chứa Markdown nội bộ và prompt, không phải học liệu. website/src/content/docs/ là convention Starlight, khác root docs/.

## 4. WEB-01.3 — Routing & Navigation Foundation

Kiểm chứng phương án A: Starlight component override, StarlightPage hoặc route middleware qua public API tương thích version đã chọn. Dùng chung Header, theme và shell tối đa; sidebar riêng theo Learn, Review, Practice. Không sửa node_modules, fork framework, dùng private import không ổn định hoặc tạo ba hệ thống layout trùng nhau. Nếu không thể triển khai với customization hợp lý, báo blocker và phương án B (custom layout) để review, không tự đổi stack.

| Route prototype | Yêu cầu |
|---|---|
| / | Entry và link tới ba khu vực |
| /learn/ | Danh mục học, 5 level và 12 phase planned |
| /learn/demo/ | Lesson kỹ thuật minh họa |
| /review/ | Danh mục câu hỏi có dữ liệu |
| /review/demo/ | Quiz demo từ cùng nguồn dữ liệu |
| /practice/ | Danh mục lab có dữ liệu |
| /practice/demo/ | Workspace tương tác và reset |

Route trực tiếp và refresh phải hoạt động trên static preview; dùng URL thường, không hash. Active menu và sidebar đúng khu vực; link chỉ tới route tồn tại. Learn hiển thị phase planned không tạo bài học giả; Review/Practice chỉ hiện nội dung tương ứng. Prototype có nhãn demo rõ, không tính vào syllabus. URL chính thức về sau theo /learn/phase-XX/lesson-slug/, /review/phase-XX/lesson-slug/ và /practice/phase-XX/practice-slug/. ID ổn định, slug duy nhất trong scope; lab có ID riêng nếu nhiều lab liên kết một lesson.

## 5. WEB-01.4 — Content Architecture

### 5.1. Curriculum và Collections

Curriculum Registry quản lý level, phase, order, title, status theo Roadmap Architecture; không duplicate danh sách lesson. Lesson Collection lấy từ Starlight docs loader/schema mở rộng hoặc API công khai tương thích. Question và Practice Collection dùng JSON có schema. Tất cả metadata lấy từ Git tại build time, không database. Navigation/cross-link lấy từ registry và collections, tránh sửa nhiều file khi thêm bài.

| Entity | Metadata tối thiểu |
|---|---|
| Level | id, title, order |
| Phase | id, level relationship, title, order, status |
| Lesson | lessonId, phaseId, title, description, order, status; references nếu có |
| Question set | lessonId hoặc phaseId; questions[] |
| Question | id, type, question, options[{id,text}], correctAnswers[], explanation |
| Practice | id, phaseId, lessonIds[], title, type, componentKey, status |

ID lesson ví dụ 01-03, question 01-03-Q001, practice 01-03-P001. Prototype sử dụng ID demo riêng và không chiếm ID syllabus. Status planned/published cho nội dung thật; demo được nhận diện riêng (status demo hoặc flag rõ ràng). Draft/planned không xuất bản thành bài chính thức. Starlight frontmatter cho trang giới thiệu/overview phải không bị schema lesson bắt buộc sai. Schema tối thiểu triển khai WEB-01; chi tiết quiz và practice tiếp tục ở WEB-04/05.

Validate ID trùng, phase/lesson reference không tồn tại, answer không thuộc options, option ID trùng, số đáp án theo type khi hỗ trợ, practice component key không đăng ký, internal link tới nội dung không tồn tại. Fail build hoặc prebuild với message chỉ rõ file và field. Không dùng assertion ép kiểu để bỏ qua dữ liệu lỗi. Tối thiểu test một dữ liệu hợp lệ và một trường hợp lỗi cho validator thực sự triển khai. Kiểm tra schema của demo không thay cho full schema acceptance ở WEB-04/05.

### 5.2. Nội dung website và PDF

Website là nội dung giảng dạy chính thức, chi tiết hơn PDF; không chuyển nguyên PDF sang HTML làm bài học. PDF kiến thức của phase là summary ôn tập offline, tập trung định nghĩa, trọng tâm, bảng/sơ đồ cô đọng và checklist khi phù hợp. PDF specification kiến trúc vẫn là đặc tả đầy đủ, không áp dụng quy tắc rút gọn này. Markdown nguồn của PDF ở docs/; bài học .md/.mdx ở website/src/content/docs/learn/. Không yêu cầu hai nội dung giống hệt, nhưng phải nhất quán về kiến thức và version. Pin tài liệu chương trình ở roadmap và tài liệu phase ở đầu Overview khi đã có; sync PDF ở WEB-03, không duplicate bản commit.

### 5.3. Content convention

| Section | Yêu cầu |
|---|---|
| Introduction và Learning Objectives | Bắt buộc |
| Prerequisites | Nếu có |
| Theory | Bắt buộc |
| Visual Explanation và Examples | Khi giúp hiểu kiến thức |
| Tester Perspective | Khi phù hợp, liên hệ công việc thực tế |
| Common Mistakes và Interactive Demo | Nếu có |
| Summary và References | Bắt buộc cho lesson chính thức |
| Review Questions và Related Practice | Nếu có |

Không render section rỗng; không áp dụng checklist máy móc cho demo, overview hoặc trang giới thiệu. Tiếng Việt, giải thích thuật ngữ English khi xuất hiện lần đầu. Ưu tiên Markdown, MDX khi cần component. Reference, quiz và practice về sau render từ metadata/lessonId; không duplicate dữ liệu.

### 5.4. Visual Learning và media

Hỗ trợ illustration, diagram, screenshot, comparison table, interactive visualization và video/reference. Ưu tiên sơ đồ SVG tự tạo hoặc Mermaid xuất SVG; không bắt buộc runtime diagram library. Ảnh local trong src/assets/learning/<phase-id>/<lesson-id>/; shared assets trong src/assets/shared/. public/ dành cho static asset không cần xử lý và PDF generated ở WEB-03. Ưu tiên WebP cho ảnh, SVG cho diagram, PNG khi screenshot cần nét. Tên file có nghĩa, alt text, caption khi cần, nguồn và license đối với tài sản bên ngoài. Không lấy ảnh/video trả phí trái phép; không hotlink ảnh tùy tiện. Responsive, lazy loading phù hợp, kiểm tra light/dark. Video ưu tiên link, embed khi có giá trị, không autoplay. Không cần video file trong Git cho WEB-01.

WEB-01 phải render thử ảnh local, diagram và link reference thật trong demo; không xây đầy đủ Figure/VideoEmbed/ReferenceList ở giai đoạn này. Có một component React nhỏ để chứng minh MDX hydration.

### 5.5. References

Frontmatter lesson chứa references[]: title, url, type, provider, language, access, importance, description (khi hữu ích). Type: documentation, article, video, course, book, practice-resource, internal; access: free/paid/mixed/unknown; importance: required/recommended/optional. Field tùy chọn: durationMinutes, author, publishedAt, verifiedAt, chỉ ghi dữ liệu đã xác minh. Không bắt buộc tạo registry reference riêng ở WEB-01. Nguồn chính thức và tài liệu miễn phí ưu tiên; kiến thức cốt lõi có thể học không mua khóa học. Link và nguồn chính thức mỗi bài sẽ chốt ở phase đào tạo tương ứng.

### 5.6. Content Quality Gate

Nội dung chính xác, phù hợp level, thuật ngữ được giải thích, ví dụ trực quan khi hữu ích, Tester Perspective khi phù hợp, nguồn đáng tin cậy, hình ảnh có quyền sử dụng/alt text, đáp án đúng và giải thích rõ, lab có requirement và task, không broken internal links, hiển thị tốt mobile/light/dark. Review nội dung trước publish; build check không thay thế review sư phạm. Chi tiết tại [Content Authoring Guide](../workflows/content-authoring-guide.md).

## 6. WEB-01.5 — Technical Prototype

Learn: chứng minh cả Markdown lẫn MDX (có thể thêm một fixture Markdown riêng), heading/TOC, table, code block, ảnh local, diagram, reference link, React island. Review: một câu hỏi từ JSON và feedback đúng/sai; nguồn câu hỏi được dùng chung với Learn nếu hiển thị quiz demo ở lesson. Practice: một component nhận input, chạy logic local xác định, hiển thị result, reset. Có shared header, theme, sidebar riêng và workspace đủ linh hoạt cho practice. Dùng dữ liệu giả lập, nhãn Demo; không triển khai lesson thật hay full Quiz Carousel/Practice Shell.

## 7. WEB-01.6 — Validation & Documentation

| Gate | Evidence bắt buộc |
|---|---|
| Dependency | Exact versions, engines/peers, install thành công, không conflict chưa giải quyết |
| Reproducibility | pnpm install --frozen-lockfile từ checkout sạch hoặc CI |
| Static build | pnpm check, pnpm build, pnpm format:check thành công |
| Content | Markdown/MDX/JSON và schema, validation lỗi có thông báo rõ |
| Routing | 3 khu vực, deep links/refresh, active nav, sidebar riêng |
| Interaction | React hydration, quiz feedback, practice input/result/reset |
| Visual | Local image/diagram/reference, TOC, smoke desktop/mobile |
| Repository | Lockfile, AGENTS, hướng dẫn local, CI, changelog, diff review |

Kiểm tra từ production static preview, không chỉ dev server. Ghi lệnh và kết quả thực tế; smoke browser nếu môi trường cho phép, nếu không thì ghi gate chưa kiểm chứng (không giả evidence). Thêm unit test cho logic validation/helper nếu có. CI website riêng, PR và push main phù hợp; working-directory website, runtime/pnpm đúng pin, frozen install, check, format, content validation, test nếu có, build. Không sửa workflow PDF ngoài scope. Không commit .astro/, dist/, node_modules/, cache, secret, generated PDF copies trong website. Root docs/ là deliverable PDF được phép commit.

## 8. Scope và Git

WEB-01.1–01.6 thực hiện liên tục trên feat/web-01-foundation từ main mới nhất. Conventional Commits theo milestone; một PR vào main khi hoàn thành, không merge. Không thêm dev branch. README hướng dẫn cài/chạy/check; CHANGELOG cập nhật trạng thái. Mít báo cáo implementation, changed files, exact versions, test evidence, blockers, SHA, PR URL, scope deferred và khuyến nghị WEB-02.

Ngoài scope: Design System đầy đủ, fonts/theme customization chính thức, PDF sync/pin hoàn chỉnh, Quiz Carousel đầy đủ, Practice Shell/labs hoàn chỉnh, production deploy, progress/bookmark, tài khoản, backend/database, AI grading, Competency Matrix và lesson thật. WEB-02–06 xử lý lần lượt; WEB-07 sau MVP.

Nếu gặp blocker kiến trúc, giới hạn môi trường hoặc dependency conflict, thực hiện phần độc lập an toàn và báo cáo rõ, không đổi framework, không skip validation hoặc tự mở rộng scope. Codex chỉ được huy động nếu thật sự cần và được thống nhất.

## 9. Handoff

Tài liệu đọc trước khi code: AGENTS.md, https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/sources/01-roadmap-architecture.md, docs/architecture/website-architecture.md, docs/architecture/web-01-implementation-spec.md, docs/workflows/development/coding-conventions.md, docs/workflows/content-authoring-guide.md, [historical WEB-01 implementation prompt](https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/engineering/prompts/web-01-implementation.md). Các file này đủ để bắt đầu WEB-01; exact versions và kết quả prototype phải do implementation xác minh. Bản này là baseline bàn giao, không phải báo cáo đã hoàn thành code.
