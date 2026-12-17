# Product Terminology — v0.3

Date: 2026-12-12. PO approved as part of CA-02.3. Applies to all learner-facing FE (header, sidebar, page titles, dashboard, roadmap, progress, quiz/feedback, practice, empty/loading/error states, accessibility labels). Use existing typed i18n keys; avoid duplicated literal labels. This glossary is a product-copy contract, not a rename of database fields, IDs or internal architecture. Technical subject-matter terminology such as code review, authentication, HTTP and software domain concepts remains legitimate within educational content.

| Internal term | Vietnamese UI | English UI |
|---|---|---|
| Learn | Bài học | Lessons |
| Review | Ôn tập | Quizzes |
| Practice | Thực hành | Practice |
| Mock exam (future only) | Thi thử | Mock Exams |
| Domain | Chủ đề | Topic |
| Module | Chương | Chapter |
| Lesson | Bài học | Lesson |
| Domain Overview | Tổng quan | Overview |
| Module Overview | Tổng quan chương | Chapter Overview |
| Lesson Quiz | Kiểm tra kiến thức | Knowledge Check |
| Module Quiz | Kiểm tra cuối chương | Chapter Quiz |
| Custom Review | Ôn tập kiến thức | Quizzes |
| Question Bank | Ngân hàng câu hỏi | Question Bank |
| Internal Practice | Bài thực hành | Exercise |
| External Practice | Thực hành bên ngoài | External Exercise |
| Reference | Tài liệu tham khảo | References |
| Learning Progress | Tiến độ học tập | Learning Progress |
| Completed | Đã hoàn thành | Completed |
| In Progress | Đang học | In Progress |
| Not Started | Chưa bắt đầu | Not Started |
| Planned | Sắp ra mắt | Coming Soon |
| Resume Learning | Tiếp tục học | Continue Learning |
| Guest learning | Học không cần tài khoản | Learn without an account |

## Initial topic titles

| Stable internal ID | VI title | EN title |
|---|---|---|
| newbie | Kiến thức IT và phần mềm | IT & Software Fundamentals |
| foundation | Kiến thức nền tảng kiểm thử | Software Testing Fundamentals |

Chapter/lesson titles describe actual knowledge; localize naturally, retain useful English technical terms with explanations. Do not show N01/F01, n01-l003, technical IDs, enum names, assessment versions or architecture terms as learner labels. Human-readable chapter/lesson ordinal is fine. Exact localized title list verified during module authoring; sidebar prototypes were illustrative, not finalized lesson tree. Never claim a fallback Vietnamese lesson/question is translated English.

## Learning-content language (CA-02.4)

Vietnamese learning prose must be natural and readable, retaining necessary English professional terms and immediately following them with the Vietnamese meaning/explanation in parentheses rendered in a smaller, legible text size. Apply when introducing a term and where clarification is useful; avoid redundant repetition that impedes reading. English learning prose uses normal English terminology without compulsory Vietnamese glosses. Do not replace approved product navigation labels with technical architecture terms. Preserve the existing explicit Vietnamese fallback for unavailable translations. Exact reusable inline markup/component and typography token are pending implementation; glosses remain accessible text, not hover-only or image text.

This is an instructional typography convention, separate from the localized product navigation glossary. See [Lesson Architecture](../../learning/lesson-architecture.md).

## Locale fallback (CA-06)

Vietnamese is initial canonical learning language; EN UI remains localized. Unavailable or stale English learning content uses coherent current Vietnamese content with a clear localized notice. Quiz assignments preserve assigned version and selected answers; use matching translation only. Never expose internal version numbers as learner labels. See [CA-06](versioning-i18n.md).

## Professional UI copy

| Avoid | Prefer VI | Prefer EN |
|---|---|---|
| Select Domain | Chọn chủ đề | Select topic |
| Select Module | Chọn chương | Select chapter |
| Module completed | Đã hoàn thành chương | Chapter completed |
| Question Bank empty | Chưa có câu hỏi ôn tập | No questions available yet |
| Engine unavailable | Bài thực hành hiện chưa khả dụng | This exercise is currently unavailable |
| Sync failed | Chưa thể đồng bộ tiến độ | Couldn't sync your progress |
| Demo Data / Feature not implemented | Do not expose development fixtures or unfinished controls | Do not expose development fixtures or unfinished controls |

Use concise actionable messages, accurate facts and recovery guidance as appropriate; no raw database/API errors, stack traces, credentials or implementation jargon. Do not falsely claim progress was saved. Hide unfinished features rather than presenting a misleading product. Approved roadmap names may be labeled Coming Soon without exposing draft learning material. Demo fixtures are development/test artifacts; learning simulations are valid instructional content, describe them clearly as simulations rather than real system behavior. No environment-specific legacy UI to hide unfinished official content; use agreed publication rules. Internal debugging/authorized admin interfaces may use accurate technical terminology where needed.

## Future exams

Reuse centralized Question Bank when suitable, with later exam-specific eligibility/blueprint; do not assume every question qualifies for certification practice. No Exam Engine, exam-specific schema or menu now. No claim of official certification/accreditation. See [Navigation & Routing](navigation-routing.md).
