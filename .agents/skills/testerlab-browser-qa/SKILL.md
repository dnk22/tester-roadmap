---
name: testerlab-browser-qa
description: Run Playwright browser acceptance, responsive visual QA, bug reproduction and exact-candidate regression tests.
---

# testerlab-browser-qa

Read development workflow, applicable task acceptance and website/package.json. Identify exact SHA and environment. Use current pinned Playwright and existing runners, no new CLI or dependency.
- Run applicable frozen install, pnpm check, format:check, validate:content, pdf:validate, test, build, verify:artifact and smoke scripts from website/. Inspect script requirements. Select smoke:quiz-catalog, smoke:quiz-integration, smoke:practice-catalog, smoke:practice-integration, smoke:canonical, smoke:routed-locale or smoke:routed-auth as applicable. No hosted writes or unapproved hosted tests.
- Reproduce actual behavior in local preview or isolated fixtures. Prefer role/name locators, observable waits, meaningful positive/negative assertions; don't weaken tests.
- Test required widths (commonly 320/390/768/1024/1440 plus container thresholds), Light/Dark, VI/EN, keyboard/focus, touch emulation, overlays, scrolling, history and loading/error. Check console and neighboring journeys.
- Capture and inspect actual screenshots with route/state/width/theme/locale/SHA. Keep temporary evidence outside public artifacts. Distinguish Chromium emulation from device/WebKit and fixtures from hosted.
- Report exact commands/results, SHA, limitations and actual CI, never fabricate.
References: https://playwright.dev/docs/best-practices and https://github.com/microsoft/playwright-cli (optional tooling only).
