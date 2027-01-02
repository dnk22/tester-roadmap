# Question Quality Standard — QP-03

<!-- docs-graph -->
```json
{
  "id": "QP-QUALITY",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Follow approved blueprint and ALIGN-R01–08, actual canonical JSON schema and CA-03/06. VI canonical, natural technical language; reviewed optional EN with coherent fallback and same IDs/answer semantics. No new question types, metadata, weights, or rendering contract.

## Question writing

- Choose the form that assesses the objective: direct recognition, comparison, scenario, evidence interpretation, misconception or tester decision. These are writing styles, not stored types: use SINGLE_CHOICE or MULTIPLE_CHOICE only. Apply the approved domain assessment profile; original exam-style questions are useful where called for, not a universal requirement.
- Stem: one clear assessment intent, complete relevant conditions and a specific question. Use natural Vietnamese and the taught concepts. Avoid invented prerequisites, irrelevant data, unclear referents, trick wording and double negatives. A long, coherent, necessary scenario is valid; a short ambiguous question is not. Never shorten for a word count or force a scenario. Prefer positive stems; when a negative is necessary, emphasize the single negation using supported Markdown (e.g. **không**, **ngoại trừ**) without giving a clue.
- Selection: for MULTIPLE_CHOICE normally state the number required (e.g. “Chọn 2 đáp án đúng”) because grading is exact-set, without partial credit. An unknown count is allowed only when the approved assessment target warrants it and the blueprint explains why. Do not author zero-correct or all-correct multiple-choice items. Each option must be independently decidable. SINGLE_CHOICE requires exactly one defensible key; for “most appropriate” supply enough criteria to establish why it wins.
- Options: plausible alternatives reflect actual misconceptions; all are distinguishable and comparable in scope, register and grammatical form. Avoid an obvious longest-answer cue, an opposite-pair giveaway, unqualified absolutes used as tricks or a pattern of obviously absurd distractors. Do not pad options or make them uniformly long. Never depend on option order: no “all/none of the above”, “A and B”, previous/next option references or positional clues. Legitimate absolute statements or contrast pairs may remain when the knowledge requires them and they do not give away the answer. Preserve stable option IDs.
- Explanation: after answering, give supportive teacher-style feedback; state why the key follows, show calculation/reasoning where needed, and explain important misconceptions behind wrong options. No compulsory paragraph per option, patronizing judgment, verbatim repeat of the stem, unnecessary theory or new untaught prerequisite. Link relevant verified lesson/source if useful. Stem/options are neutral; feedback teaches. Original authoring only; no proprietary exam bank copying.
- Localization: optional reviewed EN preserves the same objective, conditions, data, IDs, correct set and version. Keep exact quoted UI labels, logs, codes and other scenario-bound literals when they identify the same artifact; explain them if needed without leaking the answer. Follow actual locale fallback and version rules.

## Learner-visible question presentation

Choose a readable representation that carries the problem, not the solution. Separate context, rules/data and the actual question when meaningful. Use an ordinary paragraph for simple questions, blank-line paragraphs or lists for distinct conditions, tables for structured values/comparisons, fenced code for logs or API responses, and supported local images/diagrams for relationships when necessary. Use an accessible equivalent for essential data. Use only the implemented quiz Markdown contract: no raw HTML, executable MDX, new components or assumed math rendering. Keep options readable in their actual inline renderer; avoid block structures that lose meaning there.

Never impose word, line, paragraph, table or style quotas; use the representation that helps the learner reason. Avoid cutting essential qualifiers, fragmenting coherent ideas, overformatting, decorative visuals or replaying the answer in the stem, caption, emphasis, alt text, resource name, another question, or answer-dependent option order. Check the actual learner view on desktop/mobile for complex content, including readable table/code scrolling and unambiguous emphasis. Missing renderer capability is a scoped technical gap, not authority to modify the engine. See [Technical Validation](technical-validation.md).

### Before / after examples (illustrative, not canonical bank rows)

**Unstructured:** “Hệ thống chấp nhận số tuổi nguyên từ 18 đến 65 kể cả hai đầu và các giá trị còn lại bị từ chối. Tester sử dụng kỹ thuật phân tích giá trị biên hai giá trị để kiểm tra cả hai đầu của khoảng hợp lệ. Bộ dữ liệu nào phù hợp?”

**Structured where useful:**

Hệ thống kiểm tra tuổi theo các quy tắc sau:

- Tuổi là số nguyên.
- Chấp nhận từ 18 đến 65, tính cả hai đầu.
- Từ chối các giá trị ngoài khoảng.

**Bộ dữ liệu nào kiểm tra cả hai biên theo kỹ thuật 2-value BVA?**

| Option | Values |
| --- | --- |
| a | 17, 18, 65, 66 |
| b | 18, 19, 64, 65 |
| c | 17, 19, 64, 66 |
| d | 16, 17, 66, 67 |

After submission: biên dưới nằm giữa 17 và 18, biên trên nằm giữa 65 và 66. Chọn một giá trị ở mỗi phía của mỗi biên; chỉ chọn các giá trị hợp lệ thì bỏ sót việc kiểm tra phía bị từ chối. The table here documents options for the example, not a requirement to put all options into a runtime stem. This format retains all conditions and cognitive demand; a well-written single paragraph may also pass.

**Weak distractors:** “HTTP 403 chứng minh điều gì?” Options: “Mật khẩu chắc chắn sai”, “Sản phẩm chắc chắn bị xóa”, “Dịch vụ chắc chắn hết dung lượng”, “Yêu cầu bị từ chối; cần đối chiếu điều kiện truy cập và dữ kiện của lượt thử.” The elaborate key and absolute unrelated alternatives reveal it.

**Better (same target):** “API trả HTTP 403. Chưa có thông tin về quyền của tài khoản hoặc quy tắc truy cập. Kết luận nào được kết quả này hỗ trợ?” Options: “Máy chủ yêu cầu xác thực lại”; “Máy chủ từ chối thực hiện yêu cầu”; “Tài nguyên không tồn tại”; “Máy chủ gặp lỗi khi xử lý yêu cầu.” Feedback: 403 cho biết máy chủ từ chối thực hiện yêu cầu. Chưa thể kết luận chính xác nguyên nhân liên quan đến tài khoản; 401, 404 và 5xx là các nhóm tình huống khác. Choose distractors only if these distinctions are taught.

## Refinement and identity
Classify each scoped item as RETAIN (already meets criteria), REFINE (improve same target), REPLACE (new item if target/identity changes), ARCHIVE (explicitly retire redundant/incorrect item with rationale and coverage checks), or ADD (genuine coverage gap). Retain valid items and history; no target number or percentage of rewrites. Follow actual [technical validation](technical-validation.md) and version semantics. No count inflation or blanket rewriting, no new objective under old ID, no history deletion, no semantic change disguised as typo. Produce canonical JSON and compact rationale/coverage mapping outside runtime bank.
