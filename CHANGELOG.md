# Changelog

## WEB-02.12 — UI Refinement & Guest Learning

- Thiết kế lại Header, Dashboard và Login/Register; thêm Tiến độ với dữ liệu guest thật.
- Lưu lịch sử lesson, quiz, lab Demo qua localStorage có version và stable ID; không tính Demo vào tiến độ chính thức.
- Chưa tích hợp authentication, backend hoặc đồng bộ dữ liệu.

## WEB-02 — Layout & Navigation — 2026-12-11

- TesterLab có dashboard, hướng dẫn bắt đầu và lộ trình riêng; sidebar giữ nguyên 5 level và 12 phase từ registry.
- Dùng chung header, Pagefind và theme Sáng/Tối/Hệ thống; nhấn cam, font tiếng Việt tự host. Menu mobile kết hợp điều hướng chính và cây nội dung.
- Khung Learn, Review và Practice có panel phù hợp với nội dung. Giữ nguyên dữ liệu và tương tác Demo; không có tài khoản, backend, tiến độ, hoặc engine mới.
- Xem [spec WEB-02](https://github.com/dnk22/tester-roadmap/blob/0c96df1e2c5962c2c6beb5984ba5bfc682bc7359/docs/architecture/web-02-implementation-spec.md) và [hướng dẫn Preview](README.md#vercel-project-tester-lab).

## WEB-01 — Project Foundation — 2026-12-11
- Khởi tạo website tĩnh Astro/Starlight với React islands, header, theme và sidebar theo khu vực.
- Thêm registry 5 level / 12 phase, schema, kiểm tra quan hệ dữ liệu và ba bản Demo. Không xuất bản bài học chính thức.
- Bổ sung website CI, kiểm thử và hướng dẫn cấu hình Preview trên Vercel. Không thay đổi quy trình PDF.

## WEB-01.0 — Engineering Preparation v1.0 — 2026-12-11
- Chốt specification WEB-01.1–01.6, mở rộng Visual Learning, media, references và content quality gate; phân biệt web lesson và PDF summary.
- Bổ sung AGENTS.md, coding conventions, content authoring guide và prompt bàn giao Mít; Codex chỉ hỗ trợ khi cần.
- Thêm workflow xuất PDF WEB-01; chưa triển khai code website. Giữ nguyên hai baseline architecture.

## Website Architecture v1.0 — 2026-12-11
- Chốt Astro/Starlight/React, Learn/Review/Practice, Question Bank, Quiz Carousel, Practice Shell, UI/UX Blue và WEB-01–06 MVP.
- Giữ nguyên baseline đào tạo; tạm dừng Competency Matrix. Chưa triển khai website.

## v1.0 — 2026-12-11
- Chốt baseline Roadmap Architecture: 5 level, 12 phase, nguyên tắc đào tạo, gate sơ bộ, công cụ, dự án và nguồn tham chiếu.
- Khởi tạo cấu trúc tài liệu; các mục tiếp theo chưa triển khai.
- Tách Markdown vào `docs/`, PDF vào `docs/`; cập nhật README và quy trình xuất PDF, giữ nguyên nội dung tài liệu.

## WEB-02.13 — Shared UI & Header Refinement

- Shared UI controls and CSS tokens; compact homepage header, VI/EN UI preference and icon-only theme dropdown.
- Homepage navigation moves to dashboard actions. Existing route IDs and guest progress retained.
