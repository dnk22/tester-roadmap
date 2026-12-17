# CD — Reproduction and solution

<!-- docs-graph -->
```json
{
  "id": "CD-SOLUTION",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Pin actual deployment SHA/ID, latest approved dev, finding revision. Verify user context, expected behavior from approved spec or stated defensible expectation, actual observation/reproduction and affected variants. Distinguish old deployment, local vs hosted, artificial failure, verified cause vs hypothesis. Use safe browser/disposable fixtures and relevant read-only source. No hosted admin/direct DB changes, load or exploit testing. If source already fixes issue, link PR/merge and hand off actual deployed retest. If cannot reproduce, document limits and seek evidence or mark NEEDS_VERIFICATION/BLOCKED; no guessed fix.

CR needs concrete benefit/acceptance, not subjective taste. Examine existing shared patterns, terminology, affected flows, states, accessibility, viewport/theme/locale and observed performance where relevant. Compare bounded solutions and trade-offs; research proportional to risk. Record cause/evidence, chosen solution, exclusions, risks and observable acceptance. No mandatory deep research/redesign for minor corrections. Preserve business/data/educational/design contracts. No unrelated cleanup, refactoring, duplicate-code hunt or optimization. Escalate L3 before code.
