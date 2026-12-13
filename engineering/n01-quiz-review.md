# N01 Quiz draft — review and validation

This is authoring input, not an active bank or completed acceptance. Lesson IDs
and bodies come from [Draft PR #24](https://github.com/dnk22/tester-roadmap/pull/24)
at `c72b8486f584367b62426738c0f3336e12a643c5`. The independent Practice
candidate is [Draft PR #26](https://github.com/dnk22/tester-roadmap/pull/26) at
`97dcad5277adc9dea1d46e88498dc39d351d744d`.

## Educational review matrix

Each row contains 12 questions: nine single-choice and three explicit
choose-all questions with exactly two correct options. Every question links to
the actual Vietnamese lesson and has its own rationale. The bank is VI-only
with the existing English fallback, not a translated assessment. The
questions are beginner-level: identify a concept, distinguish two concepts,
then interpret a short testing observation.

| Bank IDs       | Lesson                                 | What to look for in review                                                                                             |
| -------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| n01-01-q01–q12 | Máy tính, phần cứng và phần mềm        | Physical camera vs software vs file; chụp/mở ảnh pipeline; evidence of rendering vs durable file.                      |
| n01-02-q01–q12 | CPU, RAM và bộ nhớ lưu trữ             | CPU/RAM/storage roles; capacity vs real-time activity; record conditions before hypothesizing.                         |
| n01-03-q01–q12 | Hệ điều hành                           | Resource coordination; distinguish app and OS versions; localize the observed environment without blaming a component. |
| n01-04-q01–q12 | Tệp, thư mục và đường dẫn              | Extension vs format, path base and case, metadata, separate read and write observations.                               |
| n01-05-q01–q12 | Chương trình, tiến trình và tài nguyên | App/window/process distinctions; read-only observation; distinguish slow, unresponsive and unexpectedly exited.        |
| n01-06-q01–q12 | Quyền truy cập và môi trường hệ thống  | Read/write, OS and app permissions, least privilege, reproducible and privacy-safe evidence.                           |

Check for one decisively correct option in single-choice, meaningful
alternatives, natural Vietnamese, and explanations that draw only on the linked
lesson. There are six 5-question Lesson Quiz definitions and one 10-question
Module Quiz definition; normal rules require module coverage of all six
lessons and an exact answer set. Practice is optional and does not gate
completion.

## Evidence and remaining gates

- Normal build: the full authoring graph validates, but draft-only lessons and
  assessment definitions produce the existing empty release digest
  `fb054c668053a16506ecf1f63a01d554c117fae5106737ddd467f00fabfdb858`.
  Source JSON under `question-bank/` is intentionally public in Git per N01
  v1.1, but outside website source/public/build and never a browser bank.
- `pnpm test` includes exact authoring schema, unique option IDs and text,
  exact lesson references, draft exclusion, deterministic 5/10 distinct
  coverage and reference-model checks for 50% pass, below-threshold failure,
  partial multi-select rejection and no pass flag on a Custom Quiz. This does
  not verify a running backend or server grading.
- In-memory combined publication review: from `website/`, run
  `node tests/fixtures/n01-quiz/plan.mjs /path/to/exact-n01-system-observation.json`
  with the Practice JSON from the candidate SHA above. After it integrates,
  run without an argument. The planner receives a **copy** of the exact
  candidates, marked published only in memory, and a simulated active empty
  snapshot. It plans 88 inserts (1 domain, 1 module, 6 lessons, 7 assessments,
  1 practice, 72 questions), with rehearsal registry digest
  `83d6ef65a154baba4a235aea3aacd94b0d534ac04b5348fab321be19f193df36`
  and rehearsal bank fingerprint
  `36ff0d60b58b410f7726ba0ff360610486e18f0afa68cfad57c8580a3eadd05c`.
  No SQL executed, no import, no hosted write or dry-run.
- Still required: exact combined local disposable Supabase publication dry-run
  and apply, then real Auth/PostgREST/Chromium Guest/Account runs on N01 (Lesson
  5, Module 10, coverage, private feedback/receipts, threshold and Practice
  persistence/isolation); required Website and Database CI after retarget to
  dev; independent Architect and PO acceptance. Do not substitute the
  reference model or predecessor CI. The cloud runner had no Docker daemon
  for the full stack. Never validate by writing drafts to Hosted DEV; approval
  for `N01-DEV-IMPORT` is conditional and release/PROD is separate.

Review order and merge order differ. Practice and Quiz may be reviewed in
parallel, but merge requires Lesson then Practice then Quiz, exact integrated
dependencies and explicit PO approval. The stacked branch is not authorized
to merge into the Lesson branch.
