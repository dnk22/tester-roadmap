# N01 — Content Review: Module Overview and Lesson 01 v1.0

PO content-outline approval, 2026-12-15 ICT. Baseline inspected: dev `af9509426bb1c428dfa1802a824f418ce7bf0fbe`. This records the agreed educational direction, not implementation admission, final manuscript approval, acceptance, publication, or a new task for Mít. Keep the authoritative execution queue unchanged. The [Lesson Content Design System v1.0](../../../../docs/engineering/standards/component-standards.md) is now separately PO-approved; full knowledge manuscript, Markdown Summary and exact implementation scope remain pending; amend this specification as decisions evolve.

## 1. Governing scope

Retain [N01 Content Production](../../../evidence/newbie/n01/n01-content-production.md), [Lesson Architecture](../../../../docs/engineering/modules/learning/lesson-architecture.md), [Learning Content Framework](../../../../docs/content-production/learning-design-standards.md), [CA-06 versioning](../../../../docs/engineering/modules/content/versioning-i18n.md), [CA-08 acceptance](../../../../docs/engineering/modules/content/validation-acceptance.md), [Lesson PDF Pipeline](../../../../docs/engineering/modules/learning/lesson-pdf-pipeline.md) and latest delivery amendments. This is a content-depth/organization refinement for the existing N01, not a new curriculum. Preserve six ordered lessons, canonical IDs/slugs, Newbie audience, zero IT prerequisites, optional Practice and mandatory designated quizzes. Do not change routing, grading, progress, persistence, or database contracts.

## 2. Module Overview — Máy tính và hệ điều hành

Canonical module: `newbie-n01`. Existing source: `website/src/content/docs/learn/newbie/computer-os/_index.md`. Approved outline:

1. Introduction: familiar example of two people opening an image and observing different outcomes.
2. Why testers need this knowledge: recognize system components, record environment, distinguish observed symptom from diagnosis, support repeatable defect reports.
3. Learning objectives: explain hardware/OS/application/data, interpret basic resource observations without jumping to causes, describe file/path/permission/system context.
4. Knowledge overview: a compact actual summary, not just a table of contents. Relate user actions, applications/programs/processes, OS, hardware/resources (CPU/RAM/storage), files and permissions. Use a simple labeled concept diagram; it is a teaching abstraction, not an exhaustive technical architecture.
5. Ordered curriculum: one registry-derived navigable list of six lessons with meaningful descriptions/guiding questions, rather than duplicated authored table plus generated grid. Exact list component design and source of optional guiding question text remain to be decided; do not introduce a second curriculum catalog.
6. Cross-cutting observation method: action → environment → actual result → expected result; separate hypothesis and missing evidence. No mandatory tools or configuration changes.
7. Introduce cumulative Chapter Quiz with existing navigation and completion rules; do not create another assessment or trailing summary lesson.

| Order | Existing lesson title | Guiding focus |
| --- | --- | --- |
| 1 | Máy tính, phần cứng và phần mềm | Recognize devices, instructions, data and information flow |
| 2 | CPU, RAM và bộ nhớ lưu trữ | Resource roles and interpretation of observed usage |
| 3 | Hệ điều hành | Relationship between software and hardware, environment |
| 4 | Tệp, thư mục và đường dẫn | Data organization, access and identity |
| 5 | Chương trình, tiến trình và tài nguyên | Running programs and resource observations |
| 6 | Quyền truy cập và môi trường hệ thống | Permissions, configuration and reproducible context |

Lessons 2–6 remain within existing approved N01 scope; detailed outline refinement and educational acceptance are pending.

## 3. Lesson 01 — Máy tính, phần cứng và phần mềm

Canonical lesson ID `newbie-n01-computers-hardware-software`; source `website/src/content/docs/learn/newbie/computer-os/_computers-hardware-software.mdx`. Current version 1, estimated 12 minutes; reassess duration and semantic version after final manuscript, not at outline approval.

Retain the introduction and measurable objectives (distinguish hardware/software/data, explain the information flow, record observation without unsupported diagnosis). Extend the body from the current compressed camera example into a beginner-oriented lesson that first teaches the concepts, then uses that example to reinforce them.

### Approved teaching sequence

1. **Máy tính là gì?** Explain a computer as a programmable device/system that receives and processes data, produces results, and can store data. Recognize desktop, laptop and smartphone as examples. Do not imply all computers have a screen or must store every result.
2. **Hardware (phần cứng).** Define physical components and their roles. Introduce input (keyboard, mouse, camera), processing (CPU/GPU), working memory (RAM), storage (SSD/HDD), output (screen/speaker). Examples of devices with multiple roles, such as touchscreen input/output, prevent rigid classification. Detailed resource internals belong to Lesson 02.
3. **Software (phần mềm).** Explain instructions/programs and their relationship to hardware; introductory grouping System Software (phần mềm hệ thống; OS examples Windows/macOS/Android/iOS) and Application Software (phần mềm ứng dụng; browser, camera app, word processor, messaging). This is a simplified classification, not an exhaustive taxonomy; detailed OS behavior belongs to Lesson 03.
4. **Data (dữ liệu).** Explain information represented for computer processing, storage and transmission, including text, numbers, image, audio, video. Contrast physical camera vs Camera app vs captured image, keyboard vs word processor vs document, display vs browser vs page content. Clarify categories by role rather than absolute physical separation (programs are also stored as data).
5. **Máy tính xử lý thông tin như thế nào?** Explain Input, Processing, Output, Storage using the existing phone-camera scenario. Illustrate the roles with a legible diagram and explain that steps can overlap or occur in different sequences; visible preview does not establish a saved file. Verify by reopening a sample image after leaving the capture view.
6. **Góc nhìn Tester.** Compare unsupported diagnosis ("camera vật lý hỏng") with a verifiable observation (preview appears but image absent on reopening library). Include device/OS/app, steps, actual/expected result and missing evidence as appropriate; use safe sample data. Do not teach complete bug-report design or root-cause troubleshooting here.
7. **Ghi nhớ.** Concise core takeaways: physical components, software and data play different roles; OS is not the current application; input/processing/output/storage are conceptual roles; observed symptoms and proven causes are different; visible output and durable saved data should be checked separately.

Interleave definitions, examples, diagrams, comparisons and meaningful visuals at the relevant concept. Natural Vietnamese, introduce necessary English professional terms followed by smaller readable Vietnamese glosses; no arbitrary component quota. Preserve the references (currently two IBM articles) subject to source relevance/link verification during final manuscript review. Preserve established page order: lesson body, references, Knowledge Check, related Practice, previous/next navigation.

## 4. Review before implementation

- [Lesson Content Design System v1.0](../../../../docs/engineering/standards/component-standards.md) is approved (including dedicated Definition and shared LearningCallout). Apply it after separate implementation admission. No design-library/framework change authorized.
- Approve full lesson knowledge manuscript and verified sources; create exactly one approved canonical Markdown Summary at the existing PDF pipeline path for this lesson (VI initially), matched to current semantic content version. No Summary/PDF generated by this outline approval, no duplicate source or binary PDF.
- Assess material content changes under CA-06; keep IDs and published state, coordinate any necessary version-aware registry/bank publication. Pure UI/typography/illustrative improvements do not bump business versions. Do not assume all existing questions require rewriting: independently review the 12 questions against final objectives and knowledge, preserve historical grading, update only where justified.
- Reassess existing practice alignment, metadata duration, translation/fallback, PDF availability, actual UI and runtime. No acceptance claim based on outline alone. Prior screenshot showed unavailable quiz despite existing assessment; investigate as a separate runtime observation, not a confirmed missing bank or a content defect.
- No implementation checkpoints, task claim, queue change, code/content-body changes, hosted import, or release action under this approval. PO and Architect will approve implementation after content/design discussion.

## 5. PO manuscript approval and implementation admission (2026-12-15 ICT)

Full Overview and Lesson 01 knowledge approved. See [N01-LESSON-01-REFINEMENT v1.0](n01-lesson-01-refinement.md) for binding detailed manuscript/implementation scope; canonical [Lesson 01 Summary v2](../../../../website/src/content/summaries/newbie/n01/computers-hardware-software.vi.md), immutable blob 01b5437f8c187e6fc650ab1d7b60e69e4cdf0c0d. Version 2 reflects substantive expanded knowledge, existing MDX stays v1 until reviewed feature PR; PDF resolver requires exact parity. Three IBM references verified accessible. No new simulator. Mít may implement shared components and Overview/Lesson 01 in one PR, no self-merge or hosted changes; separate Quiz review can proceed concurrently and does not block source implementation. This supersedes the earlier pending manuscript/implementation admission wording only for this bounded scope. All other N01 lessons, Quiz/Practice updates and overall acceptance remain pending.
