# TesterLab · Manual Tester Roadmap

Chương trình đào tạo Manual Tester từ Newbie đến Middle.

## Tài liệu

- [01 — Roadmap Architecture (Markdown)](sources/01-roadmap-architecture.md)
- [01 — Roadmap Architecture (PDF)](docs/01-roadmap-architecture.pdf)

- [Website Architecture v1.1 (Markdown)](sources/website-architecture.md)
- [Website Architecture v1.1 (PDF)](docs/website-architecture.pdf)

- [WEB-01 Implementation Specification v1.0 (Markdown)](sources/web-01-implementation-spec.md)
- [WEB-01 Implementation Specification v1.0 (PDF)](docs/web-01-implementation-spec.pdf)

- [WEB-02 Implementation Specification v1.0 (Markdown)](sources/web-02-implementation-spec.md)
- [WEB-02 Implementation Specification v1.0 (PDF)](docs/web-02-implementation-spec.pdf)

**Website:** WEB-02 đã merge vào `main`, bổ sung dashboard và khung Học tập / Ôn tập / Luyện tập trên nền static WEB-01. Ba bản Demo vẫn hoạt động; chưa xuất bản bài học chính thức. **Chương trình đào tạo:** tạm dừng ở 01 Roadmap Architecture; 02 Competency Matrix và các mục 03–07 sẽ tiếp tục sau khi Web Core được nghiệm thu.

Data Core là mặc định: Guest học và lưu tiến độ bằng IndexedDB trên từng origin; Account dùng Supabase khi có URL và publishable key hợp lệ. Đăng ký thử nhập dữ liệu IndexedDB của Guest một lần; đăng nhập tài khoản đã có không nhập. Dữ liệu Demo không tính vào tiến độ chính thức. Không đọc hoặc di chuyển dữ liệu LocalStorage learning cũ.

## Chạy website

Cài Node.js **24.24.0** (theo `website/.node-version`) và **pnpm 11.29.1** (theo `website/package.json`). Đọc và học ở chế độ khách, CI và static build không cần file `.env` hoặc dịch vụ backend.

```sh
cd website
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm dev
```

- `/`, `/getting-started/`, `/roadmap/`: dashboard, hướng dẫn học và lộ trình 5 level / 12 phase.
- `/learn/` và `/learn/demo/`: lộ trình dự kiến, ví dụ nội dung và React island.
- `/review/` và `/review/demo/`: câu hỏi từ Question Bank (JSON).
- `/practice/` và `/practice/demo/`: bài mô phỏng cục bộ, có kết quả và đặt lại.

Trên desktop, hai nút ở thanh đường dẫn thu gọn sidebar và bảng thông tin độc lập; lựa chọn nhớ riêng theo khu vực. Dưới 1024 px, menu chung chứa cả điều hướng chính và cây nội dung. Đổi giao diện Sáng/Tối/Hệ thống ngay trên header. Bấm Ctrl/Cmd + K để tìm bằng Pagefind.

### Kiểm tra

```sh
pnpm check
pnpm format:check
pnpm validate:content
pnpm test
pnpm build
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

Website build HTML/CSS/JS tĩnh, không adapter Vercel, SSR, Functions, biến môi trường bắt buộc hay domain hardcode. Không commit `dist/` hoặc `.vercel/`. Không cần `vercel.json`. Vercel Production theo `main`, Integration Preview theo `dev`; feature branch có thể có preview riêng. Cả hai dùng cùng project. Mỗi origin có dữ liệu Guest local riêng. Auth Preview chỉ kết nối Supabase DEV. Build có cùng runtime trên mọi môi trường; không cấu hình hay triển khai Production trong BE-02.10.

### Supabase Auth và Data Core

- [Thiết lập Supabase Local, DEV và Vercel Preview](engineering/be-01-auth-setup.md)
- [Data runtime và kiểm thử BE-02.10](engineering/be-02.10-data-runtime.md)
- [Bằng chứng và giới hạn BE-01](engineering/be-01-implementation-report.md)

## Engineering & handoff

- [AGENTS.md](AGENTS.md)
- [Coding Conventions](engineering/coding-conventions.md)
- [Development Workflow — Git, CI & Release](engineering/development-workflow.md)
- [Implementation Status — execution queue](engineering/implementation-status.md)
- [Mít — scheduled execution protocol](engineering/prompts/mit-scheduled-execution.md)
- [Content Authoring Guide](engineering/content-authoring-guide.md)
- [Mít — WEB-01 Implementation Prompt](engineering/prompts/web-01-implementation.md)
- [WEB-01 Implementation Report](engineering/web-01-implementation-report.md)
- [Mít — WEB-02 Implementation Prompt](engineering/prompts/web-02-implementation.md)

Mít là primary developer; Codex hỗ trợ khi cần. Website là nội dung giảng dạy chi tiết; PDF kiến thức là summary. PDF specification vẫn đầy đủ. Markdown hướng dẫn nội bộ đặt tại engineering/; root docs/ chỉ PDF.

## Quy trình

Thảo luận → chốt nội dung → cập nhật Markdown → xuất PDF → kiểm tra → commit. Markdown là nguồn chính. Markdown tập trung tại `sources/`; `docs/` chỉ chứa PDF. Mỗi mục sử dụng cùng tên file có tiền tố thứ tự trong hai thư mục. Không tự thay đổi nội dung đã chốt mà không ghi changelog.

WEB-02.13: Shared UI primitives, compact homepage header, VI/EN application UI preference and icon-only theme dropdown. Existing routes and Vietnamese learning content remain canonical; English curriculum is deferred. Locale/theme changes preserve guest progress.
