# Manual Tester Roadmap

Chương trình đào tạo Manual Tester từ Newbie đến Middle.

## Tài liệu

- [01 — Roadmap Architecture (Markdown)](sources/01-roadmap-architecture.md)
- [01 — Roadmap Architecture (PDF)](docs/01-roadmap-architecture.pdf)

- [Website Architecture v1.0 (Markdown)](sources/website-architecture.md)
- [Website Architecture v1.0 (PDF)](docs/website-architecture.pdf)

- [WEB-01 Implementation Specification v1.0 (Markdown)](sources/web-01-implementation-spec.md)
- [WEB-01 Implementation Specification v1.0 (PDF)](docs/web-01-implementation-spec.pdf)

**Website:** WEB-01.0 Engineering Preparation đã chốt; Mít triển khai WEB-01.1–01.6 trên feature branch, chưa bắt đầu code. **Chương trình đào tạo:** tạm dừng ở 01 Roadmap Architecture; 02 Competency Matrix và các mục 03–07 sẽ tiếp tục sau MVP website.

## Engineering & handoff

- [AGENTS.md](AGENTS.md)
- [Coding Conventions](engineering/coding-conventions.md)
- [Content Authoring Guide](engineering/content-authoring-guide.md)
- [Mít — WEB-01 Implementation Prompt](engineering/prompts/web-01-implementation.md)

Mít là primary developer; Codex hỗ trợ khi cần. Website là nội dung giảng dạy chi tiết; PDF kiến thức là summary. PDF specification vẫn đầy đủ. Markdown hướng dẫn nội bộ đặt tại engineering/; root docs/ chỉ PDF.

## Quy trình

Thảo luận → chốt nội dung → cập nhật Markdown → xuất PDF → kiểm tra → commit. Markdown là nguồn chính. Markdown tập trung tại `sources/`; `docs/` chỉ chứa PDF. Mỗi mục sử dụng cùng tên file có tiền tố thứ tự trong hai thư mục. Không tự thay đổi nội dung đã chốt mà không ghi changelog.
