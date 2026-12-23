# Module preview and handoff

<!-- docs-graph -->
```json
{
  "id": "MODULE-PREVIEW",
  "kind": "standard"
}
```
<!-- /docs-graph -->


Mít compiles actual applicable preview evidence before transitioning an admitted module or scoped refinement to IN_REVIEW-ready. Preserve valid accepted evidence and task-specific exceptions; do not generalize historical waivers.

- **MP-01 — Capture:** From the actual reviewed candidate using an authorized isolated local authoring/preview environment or GitHub-hosted CI browser runner, provide full-page desktop and mobile screenshots of the Module Overview and every new/changed lesson, representative Dark Mode and relevant components, a representative quiz taking/result/review journey, and main states of selected Practice and meaningful states of each new/changed inline learning interaction where applicable. Include links to the actual lesson Summary PDFs or the generated PDF files. Use synthetic, isolated data for unpublished quizzes; explain genuinely inapplicable items, unavailable states or limitations. These are preview evidence, not a substitute for existing browser, viewport, locale, accessibility, independent review, exact CI or publication checks. No compulsory screenshot of every test combination, new external service, hosted write or deployment.
- **MP-02 — Task attachment:** Attach one organized Preview Pack (e.g., ZIP or accessible artifact link) in the existing parent Task Record's verification evidence, with candidate SHA, capture routes/viewport/theme/locale/state and coverage/limitations (a compact manifest is sufficient). Ensure PO can open/download it throughout review; record actual links, not local-only paths or future promises. No duplicate PR attachment, separate preview task, or mandatory chat delivery. Do not commit screenshot binaries into the repository or public build. PO amendment 2026-12-23 ICT: public repository GitHub Actions artifacts may include actual Draft learning content (including synthetic assessment questions/feedback), screenshots, generated PDFs and manifests for review before PR Ready. Treat this as evidence only; preserve normal/production build Draft exclusion, publication guards and runtime access controls. Never include credentials, tokens, hosted or real learner data. Use isolated fixture data only; if no authorized artifact or browser access exists, report the blocker.
- **MP-03 — Review gate:** A missing/inaccessible required pack or missing mandatory browser evidence leaves visual handoff pending; do not claim IN_REVIEW-ready or substitute screenshots from unrelated revisions. On refinement, recapture changed pages/states from the new candidate and document any verified unchanged evidence reuse by revision and product-tree comparison. Keep the evidence link and exact candidate references in the task record through PO review, then retain the pinned record with terminal evidence under ES-R10. No new state, CI job or automatic merge authority.

For CP-QG08 use the same MP pack for exact-candidate desktop/mobile full pages, representative light/dark and locale/fallback, and meaningful states of every new/changed interaction. Link actual affected PDFs and record observed keyboard/focus, feedback, wrong response, reset/reload and fallback where applicable. Screenshots alone do not establish working state. AR-07 verifies actual browser/PDF and final independent AR-08 checks actual render and evidence. Mít compiles the pack and checks its binding, coverage and accessibility, not substantive QA. Missing authorized browser or accessible evidence means NOT_RUN/BLOCKED, not routine PO manual substitution or reuse of a historical F01-only waiver.
