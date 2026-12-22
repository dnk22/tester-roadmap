# TesterLab · Manual Tester Roadmap

Chương trình đào tạo Manual Tester từ Newbie đến Middle.

## Tài liệu

- [Documentation index — tài liệu theo chức năng](docs/README.md)

- [Current curriculum and module tree](docs/curriculum/foundational-knowledge.md)

- [Website Architecture v1.1 (Markdown)](docs/engineering/standards/project-architecture.md)

- [WEB-01 Implementation Specification v1.0 (Markdown)](https://github.com/dnk22/tester-roadmap/blob/0c96df1e2c5962c2c6beb5984ba5bfc682bc7359/docs/architecture/web-01-implementation-spec.md)

- [WEB-02 Implementation Specification v1.0 (Markdown)](https://github.com/dnk22/tester-roadmap/blob/0c96df1e2c5962c2c6beb5984ba5bfc682bc7359/docs/architecture/web-02-implementation-spec.md)

**Website:** Web Core triển khai cấu trúc Học tập / Ôn tập / Luyện tập trên nền Astro tĩnh. Nội dung chính thức chỉ được xuất bản qua manifest đã duyệt; nếu chưa có, website hiển thị trạng thái trống. Các trang Demo và lộ trình thử nghiệm cũ đã được gỡ khỏi bản build Web Core. Việc tích hợp DEV và phát hành Production tuân theo quy trình riêng.

Guest lưu dữ liệu bằng IndexedDB trên từng origin. Account dùng Supabase khi URL và publishable key được cấu hình; đăng ký mới có thể nhập dữ liệu Guest một lần theo xác nhận, còn đăng nhập không nhập. Ôn tập yêu cầu ngân hàng câu hỏi đã công bố và kết nối để chấm bài; câu trả lời đúng không nằm trong bản build. Website không đọc dữ liệu học tập LocalStorage cũ.

## Chạy website

Cài Node.js **24.24.0** (theo `website/.node-version`) và **pnpm 11.29.1** (theo `website/package.json`). Đọc và học ở chế độ khách, CI và static build không cần file `.env` hoặc dịch vụ backend.

```sh
cd website
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm dev
```

- `/`: trang chủ; `/progress/`: tiến độ.
- `/learn/`: các chủ đề và bài học đã xuất bản.
- `/quizzes/`: ôn tập theo phạm vi và chế độ.
- `/practice/`: danh mục thực hành đã xuất bản.
- `/en/`: giao diện tiếng Anh; bài học chưa có bản dịch hợp lệ hiển thị nội dung tiếng Việt.

Trên desktop, hai nút ở thanh đường dẫn thu gọn sidebar và bảng thông tin độc lập; lựa chọn nhớ riêng theo khu vực. Dưới 1024 px, menu chung chứa cả điều hướng chính và cây nội dung. Đổi giao diện Sáng/Tối/Hệ thống ngay trên header. Bấm Ctrl/Cmd + K để tìm bằng Pagefind.

### Kiểm tra

```sh
pnpm check
pnpm format:check
pnpm validate:content
pnpm test
pnpm build
pnpm verify:artifact
pnpm preview
```

`validate:content` đồng bộ và kiểm tra schema Astro. `build` kiểm tra quan hệ và định danh giữa collections, sau đó quét link nội bộ và ảnh trong HTML đã tạo. Để chạy smoke trong trình duyệt từ một terminal khác, chạy `pnpm exec playwright install chromium` một lần rồi chạy `pnpm smoke` trong `website/`. Smoke mặc định dùng preview ở cổng 4321; có thể chỉ định `SMOKE_URL` cho một preview khác. Smoke kiểm tra desktop, mobile và bố cục 320 px; không cần ảnh nghiệm thu.

### Vercel: project `tester-lab`

Import GitHub repo `dnk22/tester-roadmap` và đặt:

| Setting | Giá trị |
| --- | --- |
| Framework Preset | Astro |
| Root Directory | `website` |
| Node.js Version | `24.x` |
| Package Manager | pnpm, pin `11.29.1` trong `packageManager` |
| Install Command | `pnpm install --frozen-lockfile` |
| Build Command | `pnpm build` |
| Output Directory | `dist` |
| Production Branch | `main` |

Website build HTML/CSS/JS tĩnh, không adapter Vercel, SSR, Functions, biến môi trường bắt buộc hay domain hardcode. Không commit `dist/` hoặc `.vercel/`. Không cần `vercel.json`. Vercel Production theo `main`, Integration Preview theo `dev`; feature branch không tự build Preview. Cả hai dùng cùng project. Mỗi origin có dữ liệu Guest local riêng. Auth Preview chỉ kết nối Supabase DEV. Build có cùng runtime trên mọi môi trường; không cấu hình hay triển khai Production trong BE-02.10.

Database CI kiểm tra ba đường migration (database trống và nâng cấp từ 11/12 migration), cùng một bài kiểm thử trình duyệt trên Supabase Auth/PostgREST cô lập. Fixture chỉ được xuất bản vào stack dùng một lần; không đưa vào artifact chính, DEV hoặc Production.

### Supabase Auth và Data Core

- [Thiết lập Supabase Local, DEV và Vercel Preview](docs/data/runbooks/be-01-auth-setup.md)
- [Data runtime và kiểm thử BE-02.10](docs/data/runbooks/be-02.10-data-runtime.md)
- [Lịch sử BE-01 — bằng chứng và giới hạn](https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/engineering/be-01-implementation-report.md)

## Engineering & handoff

- [AGENTS.md](AGENTS.md)
- [Coding Conventions](docs/engineering/standards/coding-standards.md)
- [Development Workflow — Git, CI & Release](docs/workflows/development/development-workflow.md)
- [Implementation Status — execution queue](docs/workflows/development/implementation-status.md)
- [Mít — scheduled execution protocol](docs/governance/harness/context-loading.md)
- [Content Authoring Guide](docs/content-production/shared-authoring-standards.md)
- [Lịch sử WEB-01 — Implementation Prompt](https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/engineering/prompts/web-01-implementation.md)
- [Lịch sử WEB-01 — Implementation Report](https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/engineering/web-01-implementation-report.md)
- [Lịch sử WEB-02 — Implementation Prompt](https://github.com/dnk22/tester-roadmap/blob/043cbf8a4a04c2c2e2174833d13754777d37f03b/engineering/prompts/web-02-implementation.md)

Mít là primary developer; Codex hỗ trợ khi cần. Website là nội dung giảng dạy chi tiết; PDF kiến thức là summary. Tài liệu kiến trúc, đặc tả và hướng dẫn nội bộ lưu Markdown theo chức năng tại docs/. Các entrypoint vận hành giữ đường dẫn ổn định như được ghi tại Documentation Index. PDF dành riêng cho tài liệu kiến thức bài học.

## Quy trình

Thảo luận → PO duyệt → ChatGPT commit Markdown Summary tại `website/src/content/summaries/<domain>/<module>/<slug>.<locale>.md` và specs tại `docs/` lên dev → Mít triển khai MDX trên branch riêng → CI validate → PO review/merge. Không sao chép Summary hoặc commit PDF. Xem [Lesson PDF Pipeline v2.0](docs/engineering/modules/learning/lesson-pdf-pipeline.md): TypeScript Node/browser generator, PoC và implementation pending; PDF-06/07 deferred.

WEB-02.13: Shared UI primitives, compact homepage header, VI/EN application UI preference and icon-only theme dropdown. Existing routes and Vietnamese learning content remain canonical; English curriculum is deferred. Locale/theme changes preserve guest progress.
