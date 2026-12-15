---
name: testerlab-ui-accessibility
description: Review UI, UX, accessibility, keyboard, focus, popups, responsive layout and theme consistency.
---

# testerlab-ui-accessibility

Read System Color Foundation, Shared Dropdown & Select Architecture and applicable page specs. Review source and actual browser separately.
- Check headings/landmarks, buttons vs links, labels/errors, accessible names, statuses, duplicate hidden focus targets.
- Verify Tab order, visible focus, Escape, Enter/Space, arrows/typeahead where applicable, disabled states and focus restoration. Do not steal focus on outside click or Tab.
- Check select-only combobox/listbox vs menu semantics, popup flip/clamp/scroll, drawer/dialog stacking, fixed footer clearance, long labels and dynamic options.
- Check 44px targets where specified, 320px reflow, contrast, non-color state cues, Light/Dark, VI/EN, reduced motion and loading/empty/error distinction. No fake success.
- Report severity, file:line/route, expected/actual, reproduction and evidence. Use browser-qa for visual checks; disclose untested screen reader, Safari/device and hosted paths. No unsupported WCAG claims.
References: https://github.com/vercel-labs/web-interface-guidelines and https://www.w3.org/WAI/ARIA/apg/. Advisory only.
