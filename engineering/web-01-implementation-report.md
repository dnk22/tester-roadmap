# Tester Roadmap — WEB-01.1–WEB-01.6

Nền tảng static độc lập trong `website/`. Tất cả ví dụ học, ôn và luyện tập đều là Demo, không phải syllabus. Baseline trên main: `6e35dcc`. Không thay đổi tài liệu đã chốt hay workflow PDF.

## Implementation

| Milestone | Kết quả |
| --- | --- |
| 01.1 | Node/pnpm pin, Astro static ESM, strict TS, Prettier và frozen lockfile. |
| 01.2 | Astro giữ shell và nội dung; React chỉ hydrate 3 islands dùng state cục bộ. |
| 01.3 | Starlight Header override và route-data middleware; reuse ThemeSelect, Sidebar, TOC và Pagefind. `StarlightPage` dùng cho danh mục Review/Practice và workspace. |
| 01.4 | Registry 5 level/12 phase, Lesson qua docs loader/schema, Question và Practice là JSON collections. Build fail khi ID/quan hệ/key sai; kiểm tra link và ảnh sau render. |
| 01.5 | Learn có Markdown + MDX, TOC, bảng, code, hai SVG tự vẽ, nguồn MDN và phản hồi mẫu; Review chấm một câu từ JSON; Practice thử số nguyên biên và reset. |
| 01.6 | Website CI riêng, unit tests, browser smoke từ static preview, README/CHANGELOG và hướng dẫn Vercel. |

## Toolchain và compatibility

Registry npm xác nhận các phiên bản stable, không dùng prerelease hay peer override. Install chạy với `strictPeerDependencies` và `engineStrict`.

| Nhóm | Phiên bản exact |
| --- | --- |
| Runtime, package manager | Node 24.24.0 (Krypton LTS, CI/local); pnpm 11.29.1 |
| Astro | Astro 7.5.0, Starlight 0.43.2, @astrojs/markdown-remark 7.4.0, @astrojs/react 7.1.10 |
| React | react / react-dom 19.3.1; @types/react 19.3.3; @types/react-dom 19.3.0 |
| Check | TypeScript 6.0.3, @astrojs/check 0.9.12, @types/node 24.19.5 |
| Formatter | Prettier 3.10.2, prettier-plugin-astro 1.1.2 |
| Validation/smoke | parse5 8.1.1; Playwright 1.66.0 |
| Qua lockfile | @astrojs/mdx 8.1.6 do Starlight cấu hình; Zod 4.6.7 qua `astro/zod`. |

- Astro 7.5.0 thỏa peer Astro `^7.2.10` của Starlight. Markdown Remark 7.4.0 thỏa peer `^7.3.0` của cả hai.
- Node 24.24.0 thỏa engine Astro/React integration `>=22.23.4`; Vercel nhận runtime 24.x, Node local và CI pin patch qua `.node-version`. React integration hỗ trợ React 19 và React DOM 19.3.1 yêu cầu React `^19.3.1`.
- Không dùng TypeScript 7 vì @astrojs/check 0.9.12 khai báo peer `^5.0.0 || ^6.0.0`. TypeScript 6.0.3 là stable phù hợp.
- Dùng pnpm 11.29.1: pnpm 12 stable đã được thử trong môi trường cloud nhưng binary gặp giới hạn lock/proxy; pnpm 11 tương thích Node 24 và frozen lockfile 9.0. Không tắt các supply-chain gate để cài.
- Node test runner đủ cho logic thuần. Playwright chỉ dùng smoke, chưa mở full E2E suite. Giữ build dựa trên file Git, không cần biến môi trường, adapter hosting hay backend.

## Luồng và cấu trúc

```text
website/
  src/config/                     # curriculum, section routes, lab registry, middleware
  src/content/docs/learn/         # Markdown + MDX
  src/content/questions/          # nguồn câu hỏi duy nhất
  src/content/practices/          # metadata bài mô phỏng
  src/assets/learning/            # minh họa / sơ đồ local
  src/components/                 # Astro shell và cụm component theo trách nhiệm
  src/labs/                       # input/state và quy tắc mô phỏng
  src/pages/{review,practice}/    # static catalog và static generated routes
  src/utils/                      # schema, quan hệ và dữ liệu dùng chung
  scripts/                        # kiểm tra HTML đã build, browser smoke
  tests/                          # Node unit tests
```

Sidebar và link liên quan lấy từ cùng collections/registry. Phase chưa có lesson chỉ link đến mục tương ứng trong danh mục, không dựng route/bài giả. Review/Practice chỉ hiển thị dữ liệu công bố hoặc Demo. Schema nhận diện các loại câu hỏi theo thiết kế; giao diện Demo chỉ hỗ trợ một câu single-choice (không lặng lẽ bỏ qua câu hoặc loại khác). Hình minh họa và sơ đồ là SVG tự vẽ; tham chiếu MDN đến nguồn chính thức, đường dẫn kiểm tra HTTP 200. Demo không gửi dữ liệu giả lập ra ngoài.

## Evidence

- `pnpm check`: 32 file, 0 lỗi, 0 cảnh báo, 0 hint.
- `pnpm format:check`, `pnpm validate:content` và `pnpm test`: formatter và schema pass; 9/9 unit tests, gồm dữ liệu lỗi.
- `pnpm build`: 9 HTML file (8 route nội dung + 404), 137 link nội bộ/ảnh được kiểm tra; Pagefind tạo chỉ mục. Bỏ qua sitemap vì chưa chốt canonical production URL.
- Chromium 158 headless từ `pnpm preview`: desktop 1440×900 và mobile emulation 390×844, 8 URL/mỗi cấu hình, refresh 7 URL khu vực, đúng active header/sidebar, TOC, 2 ảnh, link MDN, 3 islands, quiz đúng/sai/làm lại, practice input/result/reset, theme sáng/tối/hệ thống và lưu qua reload. Không có lỗi runtime trong smoke. Learn vẫn đọc được khi tắt JavaScript.
- Browser smoke là Chromium emulation, không thay chứng nhận WCAG, Safari hoặc thiết bị thật. Ảnh test không commit. Kết quả GitHub CI và Vercel riêng sẽ ghi trong PR sau khi các dịch vụ trả trạng thái.

## Bước kế tiếp

WEB-02 nên chốt một shared layout responsive trước: header mobile, sidebar/TOC và vị trí điều khiển theme. Sau đó bổ sung font Việt hóa, token đầy đủ, keyboard/focus và contrast trên nhiều trình duyệt. PDF summary/pin/sync, Quiz Carousel, Practice Shell, lesson chính thức, tài khoản và tiến độ học vẫn ngoài phạm vi WEB-01. Production branch Vercel là `main`; không merge hoặc promote từ preview trong milestone này.
