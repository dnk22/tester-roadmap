# N01 — System Observation refinement v1.0

PO-approved content, workspace and UI direction 2026-12-15 ICT. Apply [Practice UI Design System v1.0](content-architecture/practice-ui-design-system.md) as the reference implementation when separately admitted. Baseline inspected dev 86255ec6f8eabdd7029d82776b08a40cec721178. This is a design decision, not an implementation assignment or hosted publication approval.

## 1. Learning contract

Retain id/slug n01-system-observation, title “Quan sát hệ thống trước khi kết luận”, primary module newbie-n01 and all six existing related lessons. Beginner, estimated 10–15 minutes (final estimate on implementation review), DOCUMENTATION_EDITOR, Standard Layout, UNASSESSED. Optional practice, no lesson/module gating, no score, no AI grading, no claim of real system verification. Objective: produce a usable observation record, identify OS/resources, record action and observed vs expected behavior, separate hypothesis and missing evidence. Current checkbox-only completion does not fulfill the authored task; replace it with structured observation workspace. Not a full Foundation defect report or root-cause troubleshooting course.

Context: a user reports that opening an image causes an application to stop responding for a few seconds and then display the image. Tester records observations before hypothesizing. No requirement to reproduce an artificial defect on real device or identify actual cause.

## 2. Source selection and data

Default sample scenario: clearly labeled static synthetic Windows 11, CPU 18% at observation, RAM used 6/8 GB, storage 72 GB free, app unresponsive approximately three seconds then image appears. Present source with descriptive radio choices and compact readable metric cards; values remain visible while filling form. Do not imply live measurement or use resource values as proof of cause. No auto-filled completed report. Device mode: manual safe observation using built-in tools and non-sensitive sample files; no mandatory installation, command line, system permissions, device scanning, file access, process killing, destructive operations or uploads. If information is unavailable, guide learner to sample mode. Record actual observed behavior, even if no problem appears, not fabricate three-second delay. Clearly label source in report and prevent mixing sample/device values; decide safe switch behavior in technical implementation plan, preserve or explicitly confirm before discarding meaningful input.

## 3. Workspace and artifact

One Practice header (title/description/difficulty/duration/progress/bookmark), concise objectives and context, source selector/sample data, one structured form with inline instructions and hints, action/feedback, history/saved notes, references/related lessons. Avoid redundant full task list above the form. Reuse approved shared components; apply standard 880px width, responsive grids, aligned controls/metric cards, light/dark and localized labels. No separate new engine UI framework.

Nine required report items:
- Environment: OS (family/version if known), CPU usage with observation context/time, RAM used/total with unit, free storage with unit.
- Observed behavior: action/steps, expected result, actual result.
- Hypothesis and evidence: a hypothesis explicitly distinguished from fact (may state insufficient evidence to form one), information needed to investigate.

Form progress is completeness of required fields, not course progress or a grade. Use clear labels, unit hints, suitable bounded field validation and meaningful examples; do not require OS details unavailable to learner. No sensitive machine names, serial numbers, account identifiers, private paths, credentials or screenshots. Validate structural presence/format/length only, not factual accuracy or causal quality. Explicit final learner confirmation that observation and hypothesis are distinguished, then Complete. Do not count mere page open or checkboxes as completion. Maintain UNASSESSED / NOT_ASSESSED; no automatic pass/fail, no change to quiz rules. Offer review/copy of composed note and explicit save using existing NOTE artifact; no new artifact type. Before completion, let learner explicitly choose save or continue without save, disclose draft clearance; do not silently lose form text or claim saved before receipt. Saving failure must allow recovery/retry, not discard work. Saved notes/history remain independently available; reset only current draft. Respect existing Guest local and Account server persistence/owner fences, local drafts, locale switch, error/pending handling.

## 4. Technical review before admission

Current observationDraftV1 stores observed topic IDs plus note; current submission contains observed IDs and confirmed flag, result summary lists observed topics. New structured form and completion criteria are substantive, not CSS-only. Review exact draft codec, submission, config, FE registry, backend validation, result history and NOTE text length/content constraints; settle practice/engine versions and incompatible draft restart or compatible transition under CA-06 before implementation. Do not silently truncate notes, overload old fields, fake a completion acknowledgement, bypass server validation or change applied migrations. If submission contract changes, plan reviewed coordinated FE/backend validator changes, historical read compatibility and forward migration where required; no speculative universal engine or unrelated schema refactor. Preserve historical results, aggregates, saved artifacts and unrelated exercises. No exact version/contract or release operation approved by this document. The existing source path for definition remains website/src/content/practices/n01-system-observation.json; do not create another independent catalog.

Current source review identified potential note loss when confirmed submission clears draft before separate save, and duplicate header/instructions in static vs interactive views. These require actual browser verification, not declared confirmed runtime bugs. Validate sample/device paths, form validation, source switch, note save/copy/skip, failure, completion, reset, resume, locale, guest/account persistence and historical reads. Use mandatory Browser-based Visual Acceptance and screenshot evidence from exact candidate per Design System; retain current CI/automated logic tests. No new automated visual comparison required.

## 5. Scope boundary

System Observation design and Practice UI Design System approved. Technical contract/version decision, implementation task admission, actual UI/runtime acceptance and coordinated DEV publication remain pending. Do not modify active N01-LESSON-01-REFINEMENT or Quiz PR, other lesson content, scheduler or QA-PATROL. Later practices follow the shared standard after reference acceptance, with feature-specific objectives, requirements and assessment.


## 6. Technical design and implementation admission (2026-12-15 ICT)

PO approves [N01-SYSTEM-OBSERVATION-REFINEMENT Technical Design v1.0](n01-system-observation-technical-design.md), immutable blob b51bfbb313ef4f65f5cefeb6b523edce3fc2d62a. This supersedes the pending technical/version/admission wording above only for the specified scope. Practice/engine/draft codec version 2, structured report with explicit confirmation, independent NOTE save/skip and exact receipt, narrow forward backend validation/import migration, historical reads preserved. Mít may implement one scoped PR, including shared UI and isolated gallery, per execution queue. No hosted mutation, no self-merge; actual acceptance and coordinated publication pending.
