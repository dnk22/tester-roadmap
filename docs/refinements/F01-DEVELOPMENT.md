# F01-DEVELOPMENT — Standalone PDFs and web-lesson refinement

- Parent: F01-DEVELOPMENT, [approved F01 blueprint](https://github.com/dnk22/tester-roadmap/blob/05b836f5d65bfc3ac33969d6c784a7e75d554d30/docs/curriculum/foundation/f01-fundamentals-of-testing.md), blob `593c08ec5571af91cb33772c51f0bfab8d96960b`.
- PO request, 2026-12-21 ICT: PDFs should preserve the lesson content, not merely list reminders. Independently review and refine the PDFs first, then independently refine the web lessons. Use GPT-6.2 Sol Ultra for review.
- Execution stays in [Draft PR #83](https://github.com/dnk22/tester-roadmap/pull/83). No new approval of Quiz, Practice, UI, deployment, or publication changes.

## Findings and closure

| Surface | Finding and expected result | Verified source/artifact |
| --- | --- | --- |
| Seven PDFs | Previous notes were too compressed to teach by themselves. Explain mechanisms, provide sufficiently specified situations, walk from evidence to a bounded decision, and verify the output is readable. | [PDF checkpoint](https://github.com/dnk22/tester-roadmap/commit/ec523f2044f8ca2e43ce1970fd27e975fcbc55bf): 7/7 independently reviewed and visually inspected; 17 A4 pages. Delivered privately before web edits. |
| Seven web lessons | Teach learners how to apply each concept while preserving the approved sequence. Add decision and handoff examples instead of copying the PDFs. In L03, measure the 120-second window only after a confirmed successful update to eligible data. In L06, distinguish reporting a discrepancy from identifying its cause. | [Web source checkpoint and evidence](https://github.com/dnk22/tester-roadmap/blob/3eacc208e4851d0e635cd31a631841edd54a78fb/docs/curriculum/foundation/f01-development-evidence.md#po-requested-web-refinement-after-the-standalone-pdfs): independently rechecked all seven lessons, including targeted retest of L03 and preservation of the previous anchor. |

All revisions are within the first unshipped Draft; outcomes, IDs, PDF inputs (in the web round), Question Bank, assessment settings and existing L06 Practice remain unchanged. Keep exact CI and active status in the parent record and PR, not here. Actual F01 browser/device/theme acceptance, UI PDF downloads, learner journeys and the full preview pack have not been verified.
