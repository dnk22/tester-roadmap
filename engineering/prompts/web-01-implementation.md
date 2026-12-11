# Mít — WEB-01 Implementation Handoff

Triển khai WEB-01.1–WEB-01.6 cho tester-roadmap. Mít là primary developer; Codex chỉ hỗ trợ khi thực sự có blocker. Dùng GPT-6.2 High nếu môi trường có hỗ trợ, không phụ thuộc model selector để thực hiện công việc.

Repository: https://github.com/dnk22/tester-roadmap.git. Nếu đã clone, fetch và kiểm tra working tree, checkout/pull main mới nhất; nếu chưa, clone repo. Không ghi đè thay đổi ngoài scope. Tạo branch feat/web-01-foundation từ main, hoặc tiếp tục branch đó nếu đã tồn tại và kiểm tra trạng thái trước khi thay đổi.

Đọc đầy đủ:
- AGENTS.md
- sources/01-roadmap-architecture.md
- sources/website-architecture.md
- sources/web-01-implementation-spec.md
- engineering/coding-conventions.md
- engineering/content-authoring-guide.md
- engineering/prompts/web-01-implementation.md

Áp dụng skills/docs liên quan Astro, Starlight, React, TypeScript, pnpm, testing và clean code nếu môi trường hỗ trợ. Specification là scope đã duyệt; báo blocker nếu mâu thuẫn, không tự đổi framework.

Thực hiện liên tục:
1. WEB-01.1 — Audit exact stable dependency versions, Node.js 24 LTS, pnpm; scaffold website/, strict TS, static output, lockfile và scripts.
2. WEB-01.2 — Structure, Astro-first/React islands, formatter, gitignore, coding conventions; chỉ tạo file thực sự dùng.
3. WEB-01.3 — Shared header/theme và prototype sidebar theo /learn/, /review/, /practice/ bằng Starlight public API. Kiểm chứng phương án A trước; không fork/đổi stack.
4. WEB-01.4 — Curriculum Registry đủ 5 level/12 phase, Lesson/Question/Practice Collections, ID/schema/reference validation; local image, diagram, reference links và MDX interactive demo. Website content chi tiết hơn PDF summary; không tạo lesson thật.
5. WEB-01.5 — Learn demo (Markdown + MDX, TOC, table/code, ảnh/sơ đồ, link), Review demo đọc cùng JSON question bank, Practice demo có input/result/reset. Dữ liệu giả lập, label Demo.
6. WEB-01.6 — Clean frozen install, typecheck, formatter check, validation/helper tests, static build, production preview smoke, CI, README/CHANGELOG và final diff review.

Bắt buộc: không auth/backend/database/CMS/Tailwind/global state; không full Design System, Quiz Carousel, Practice Shell, PDF sync, deployment hay lesson chính thức; không làm WEB-02+. Giữ root docs/ chỉ PDF, sources/ chứa Markdown specification/summary, engineering/ tài liệu nội bộ. Không sửa baseline và PDF workflows ngoài scope. Không giả test evidence. Nếu browser smoke không chạy được, ghi rõ gate chưa kiểm chứng, không báo pass.

Commit theo milestone (Conventional Commits), push branch và tạo một PR vào main, không merge. Báo cáo tiếng Việt: summary, dependency versions/compatibility, implementation theo subphase, test commands/results và smoke evidence nếu có, blockers, deferred scope, commit SHA, PR URL. Nếu gặp blocker, làm phần độc lập an toàn, báo nguyên nhân và phương án cần review; Codex chỉ hỗ trợ khi cần.
