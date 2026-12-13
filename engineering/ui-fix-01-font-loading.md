# UI-FIX-01 — Font loading and layout stability

The largest measured jump came from saved desktop sidebar state. On an actual N01 article at 1440 px, the default grid painted with a 280 px left column. The deferred shell module then restored a saved closed preference, moving `.shell-body` left by 280 px. Chromium attributed **0.18148 CLS** to that shift while the web fonts were still held. The subsequent font swap added about 0.00118 to that session. Theme stayed unchanged.

The previous implementation builds on Astro 7.5.0 and Starlight 0.43.2. Its local provider generated self-hosted WOFF2, adjusted Arial and Courier New fallback faces, and anonymous preloads. The pinned declarations supplied Unicode ranges but the local provider did not carry subset names. Regular Latin, Latin Extended and Vietnamese were therefore all preloaded even on an English overview that only used Latin. Chromium showed readable Arial while the web fonts were delayed and Be Vietnam Pro after the responses finished. The measured runs saw FOUT, no invisible headline and no evidence that delayed CSS, theme setup or React hydration caused the 280 px move.

## Correction

- `ShellFrame.astro` restores a saved closed preference during parsing, before the header or main content paints. The interactive shell reads that initial state and continues to own toggling and persistence. Open remains the static default when storage or JavaScript is unavailable.
- The existing Fontsource build adapter now passes the installed package subset names to Astro. Astro continues to generate the assets, fallback faces and preload URLs. VI preloads regular Latin and Vietnamese. EN preloads regular Latin. Latin Extended, other weights and JetBrains Mono are fetched only when used. Astro now identifies the Latin sample for fallback metric generation.
- Be Vietnam Pro 400/500/600/700, JetBrains Mono Variable, existing typography tokens and readable `font-display: swap` stay in place. The Starlight Head delegation preserves metadata and theme handling. No runtime font loader or CDN is used.

## Reproduction and measurements

Use Node 24.24.0 and pnpm 11.29.1. Build before opening a production preview. Use `pnpm dev` for the genuine draft article at `/learn/newbie/computer-os/computers-hardware-software/` and Practice at `/practice/n01-system-observation/`. Store `closed` under `testerlab.panels.learn.left` before loading the desktop article. In Chromium, disable the cache, hold font responses for roughly 0.5–1.1 seconds and inspect layout shifts and their source nodes. Chrome 158.0.8127.109 on macOS was used at 390×900 and 1440×900. The baseline was `ecd6b6d4c3b378429a72272844353d2b08e7c0d8`. The comparison used the same scenarios after the fix.

The table reports Chromium's maximum CLS session window. Font requests count distinct resource URLs for one document. The measured set also covered an empty cache, navigation, a 150 ms / 1 Mb/s downlink, blocked font responses, both themes, and shell layout with external scripts blocked in the preview regression. Eighteen scenarios per version completed without horizontal overflow.

| Mode and scenario | Width | CLS before → after | Font requests before → after |
| --- | ---: | ---: | ---: |
| Dev, N01 article, saved closed sidebar and delayed fonts | 1440 | 0.18266 → 0.00010 | 12 → 12 |
| Dev, actual VI N01 article, delayed fonts | 390 | 0.00025 → 0.00001 | 9 → 9 |
| Dev, EN N01 article with VI fallback, delayed fonts | 1440 | 0.00076 → 0.00015 | 10 → 10 |
| Dev, VI N01 Practice, blocked fonts | 390 | 0.00000 → 0.00000 | 9 → 9 |
| Dev, EN N01 Practice, delayed fonts | 1440 | 0.00050 → 0.00021 | 10 → 10 |
| Preview, VI homepage, cold cache | 1440 | 0.00544 → 0.00145 | 8 → 8 |
| Preview, VI Learning Overview, delayed fonts | 390 | 0.00003 → 0.00001 | 6 → 6 |
| Preview, EN Learning Overview, throttled | 1440 | 0.00012 → 0.00004 | 6 → 4 |
| Preview, EN Practice Overview, delayed fonts | 1440 | 0.00003 → 0.00005 | 6 → 4 |
| Preview, VI Quiz Overview, blocked fonts | 390 | 0.00000 → 0.00000 | 8 → 8 |
| Preview, VI Login, delayed fonts | 390 | 0.00763 → 0.00001 | 9 → 9 |
| Preview, EN Register, blocked fonts | 390 | 0.00098 → 0.00099 | 6 → 4 |

The loaded H1 face was Be Vietnam Pro after successful font requests. Arial remained visible when the browser blocked all font requests, including on the Vietnamese article and Practice UI. A separate single-page dev measurement confirmed 12 requests for 12 URLs and CLS 0.00009 on the saved-sidebar scenario. The normal preview font smoke asserts one request per font URL, locale-specific anonymous preloads, adjusted fallback faces and a closed sidebar before deferred scripts run.

## Validation and limits

Use `node scripts/smoke-font-loading.mjs` from `website/` while a normal preview is listening on 127.0.0.1:4321. The existing `pnpm smoke` checks normal VI/EN routes across five viewport widths, the 404 and the no-JavaScript shell. The N01 routes are exercised in Astro dev without changing the published-only production artifact. The numbers are controlled Chromium samples. Browser field data, Safari and physical devices remain unmeasured. An intentionally delayed font can still visibly change typeface when it arrives because this correction keeps readable swap behavior.
