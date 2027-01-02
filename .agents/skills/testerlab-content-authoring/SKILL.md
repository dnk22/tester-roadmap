---
name: testerlab-content-authoring
description: Author and review lessons, overviews, quiz bank, practice content, bilingual terminology and PDF summaries.
---

# testerlab-content-authoring

For authored or substantively reviewed learner-facing content, read docs/content-production/shared-authoring-standards.md and applicable [Learning Vocabulary](../../../docs/content-production/vocabulary/README.md) groups (not every group) and applicable content architecture, lesson, question bank, practice, terminology, validation and module specs; read lesson-pdf-pipeline.md for summaries. For a purely mechanical implementation of reviewed content, follow the exact stage route and compare input/output for parity. Load full applicable authoring/design standards before any substantive judgment or change; if uncertain, include them. Keep LANG and CP-QG binding.
- Confirm authorized module, objectives, prerequisites, stable IDs and publication status. No unapproved curriculum/activation.
- For Lesson assignments read the [CP router](../../../docs/content-production/lesson/README.md), applicable standards and Quick Guide below; preserve Vietnamese/English identity and fallback. CP-QG gates and exact-candidate evidence apply.
- Use approved content blocks/components, no per-lesson CSS or decorative filler. Align examples, mistakes and interactions with objectives.
- Apply canonical LANG-01/03/04/06 to all learner-facing text, captions and feedback; see the voice examples below, canonical Vocabulary, and ALIGN. Quiz stems/options/rationale must remain valid and answer-hidden; Practice tasks verifiable with approved fixtures. Preserve exact source IDs, version, grading and approved teaching.
- Summaries contain standalone core lesson knowledge, not implementation/architecture docs. Validate content/PDF/manifest and applicable browser acceptance; follow module delivery/publication gates.
Report paths, objective coverage, validation, evidence and limitations.

## CP Quick Guide

Intake pins complete lesson briefs and applicable policy. CP-01 verifies available presentation capabilities. CP-03A chooses by learning need, resolves material gaps; CP-03B finalizes storyboard (payload, placement, complement, action/probe). CP-04 writes; CP-05 produces; CP-06 confirms actual feasibility. Keep essential visuals visible; simplify/annotate before dropping useful diagrams; no weaker substitution.

| Avoid | Prefer |
| --- | --- |
| Abstract jargon / literal translation | Established English term with adjacent plain Vietnamese gloss + concrete example when useful (Test Coverage: cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) |
| Paragraph listing request steps | Labeled flow with a real request/result |
| Prose repeating two states | Paired values and labeled difference |
| Stacked boxes or unexplained arrows | Meaningful shape, alignment, concise labels (e.g. parallel timelines or a real V) |
| Invented shorthand or vague referent | Name the thing and action: “kết quả kiểm thử giúp xác định lỗi ban đầu đã được sửa hay chưa”, not “bằng chứng phải chạm đúng lỗi” |
| Compound exercise | Small answerable prompts with feedback |
| Screenshot without context | Annotate exact input, action and observed result |
| Reveal repeating prose | Predict a result, reveal evidence and reasoning |

### Vietnamese Voice & Readability

Quick application of [LANG-01/03/04/06](../../../docs/content-production/shared-authoring-standards.md#learner-facing-voice-and-meaning) and [PED-04](../../../docs/content-production/lesson/instructional-design.md):

- Concise but coherent; don't fragment connected ideas to satisfy a count.
- Keep professional terms; use one clear adjacent gloss with abbreviation if needed, and canonical Vocabulary case.
- Name actors, actions and concrete examples; avoid literal translation and match voice to purpose.
- Place necessary qualifications beside the relevant evidence; avoid repeated generic warnings while keeping independent context.
- Takeaways reinforce memorable knowledge, not a routine list of commands.

Apply the existing voice rules with examples from N03/N05/N06 review (illustrative edits, not fixed wording or banned terms):

| Avoid report-style teaching | Prefer beginner-facing teaching |
| --- | --- |
| “... bằng chứng được phép xem từ chính lần trao đổi dữ liệu của lượt thử đó.” | “Muốn biết nơi nào kiểm tra, hãy xem tài liệu ứng dụng hoặc dữ liệu gửi đi nếu bạn được phép.” |
| “Dùng quy tắc và dữ liệu ở từng mốc để chọn lời kết luận có thể bảo vệ được.” | “Từ những gì đã thấy ở thời điểm này, bạn có thể kết luận điều gì?” |
| “Vòng đời được định nghĩa bằng hành vi quan sát được.” | “Ở mỗi trạng thái, người dùng có thể làm gì?” |
| “Sai lệch nằm ở hai kết quả được ghi rõ.” | “Theo yêu cầu, tài khoản chưa xác minh không được đăng nhập. Nhưng trong ví dụ P, hệ thống vẫn cho đăng nhập và tạo phiên mới.” |
| “Hai dòng đang mang hai mã sản phẩm khác nhau.” | “Hai dòng này thuộc hai sản phẩm khác nhau.” |

Teach the concept first, then use authentic test-report language where the learner is actually writing evidence. Let figures, tables and interactions carry their own information: nearby prose adds meaning or guidance instead of repeating the result; keep answer-hidden feedback and complete no-JS/print/standalone Summary context. Put actions/conditions/results in ordinary Vietnamese, preserve essential qualifications and professional distinctions. Neither word frequency (e.g. lượt, phiếu, đối chiếu) nor a preferred heading format is a gate. These examples apply existing LANG/PED rules prospectively to new work; already admitted tasks retain their pinned policy and separately approved corrections.

Cut duplication, not depth. CP-04 edits language/meaning after drafting; independent EDU-02/06/10 reviewers locate material ambiguous wording, term/gloss gaps and learner impact in actual text/feedback/standalone Summary, verify correction and AR-08 checks integrated consistency. Material comprehension obstruction fails existing gate; no separate score or workflow. Check desktop layout/mobile readability; density and repetition trigger review, not quotas. Expert reviews use pinned criteria, actual non-author evidence; no blind context or repeated baseline lock. CP-08: AR-06 pins outcome criteria, verifies render support and facts independently. Optional diagnostic: if AR-06 selects it, lock probes/key and Mít launches Fresh-context Learner (`fork_turns=none`) with sanitized render/probes only under OPT-03. No mandatory launch/retry; record access/contamination limits, never substitute learner evidence for expert review. Use OPT-01 risk checkpoint packaging only as approved; CP-08/09 remain independent. Missing expert evidence/material gaps block.

## QP Quick Guide

Follow [QP](../../../docs/content-production/question/README.md) and [Question Quality](../../../docs/content-production/question/question-authoring.md): use approved domain objectives, clear learner-visible organization rather than word limits, credible options and teaching feedback. QED independent answer-hidden solving, actual complex render and bank-level coverage checks remain mandatory as applicable.
