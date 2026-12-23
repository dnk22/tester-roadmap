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

## PO-approved corrective round — 2026-12-21 ICT

Authority: [F01-only PO decision](https://github.com/dnk22/tester-roadmap/blob/4e5b62baca9d55c847f6258181d6051329e3b86b/docs/workflows/development/tasks/active/F01-DEVELOPMENT.md#po-approved-corrective-round--2026-12-21-ict). Compared with the accepted educational/source baseline `6b2c086`.

| Finding | Disposition and observed evidence |
| --- | --- |
| F01-R01 | **PO_DIRECT_REVIEW / NOT_RUN.** Desktop/mobile, light/dark, keyboard/accessibility, UI PDF downloads, isolated Quiz/Practice journeys, CP-09/PP-08 runtime and full Module Preview Pack were not executed on F01. PO direct review is pending; waiver applies only to Mít's pre-handoff execution for F01. |
| F01-R02 | **Source QA PASS.** Natural Vietnamese in L03/L05/L06/L07, retaining defined technical terms, anchors, stable identifiers and all worked outcomes. Independent AR-06 compared four MDX and two Summaries with accepted base; verified original frontmatter, references and the 6,014-byte inline Practice section unchanged. |
| F01-R03 | **CLI PDF visual QA PASS.** L06 ends with a separately readable coverage/denominator section and application; L07's final page begins with the section on combining self-testing with independent evaluation, not trailing words from the preceding paragraph. Independent AR-07 regenerated and visually checked all 17 A4 pages across seven PDFs. No clipping, blank or reference-only page; other five PDFs were pixel-identical to baseline. L06/L07 page 3 body spans increased from 411→511 pt and 329→487 pt respectively; no knowledge/example/reference cut. Link annotations unchanged, external destinations not live-clicked. |

Independent reviewers used separate non-author GPT-6.2 Sol Ultra contexts. Both reviewed the same website subtree as the final corrective source; layout validation used the existing CLI and Poppler, not the unrun UI download. Seven lessons, 79 Draft questions, eight assessment configs, existing inline Practice, Draft visibility and the canonical release digest remain unchanged outside the scoped prose/markup corrections.

Local validation (Node 24.24.0; available pnpm 11.25.0 frozen lockfile): format, Astro check (0 errors/warnings, 1 existing hint), content sync, 293/293 unit, 24/24 docs, 457 questions, 45 Summary inputs. Normal build: 134 pages, 10,283 links/images and artifact exclusion PASS; no F01 routes. Isolated local DEV-shaped build: 152 pages, 13,129 links/images and all 14 F01 lesson pages (VI and EN fallback) verified noindex, with refined L06/L07 wording. Manifest digest unchanged in both. Local sitemap configuration warning unchanged. Exact PR CI and lifecycle handoff belong in the PR and parent task record.
