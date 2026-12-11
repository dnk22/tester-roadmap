# BE-01 — Thiết lập Auth

BE-01 không có backend tùy chỉnh, migration hoặc bảng nghiệp vụ. Website build tĩnh và không cần cấu hình Supabase để đọc, tìm kiếm hay học ở chế độ khách. Supabase SDK chỉ chạy trong trình duyệt khi có cặp cấu hình hợp lệ.

## Local (không cần tài khoản Supabase)

1. Cài [Supabase CLI 3.x](https://supabase.com/docs/guides/local-development/cli/getting-started) và chạy Docker. Tại root repository, chạy `supabase start`. Dùng cấu hình đã commit; không link tới project hosted. `supabase status` hiển thị API URL và **Publishable key** của máy local. Không lấy Secret key, service-role key, DB password hoặc key project khác.
2. Sao chép `website/.env.example` thành `website/.env.local` và điền `PUBLIC_SUPABASE_URL` cùng `PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Chỉ đọc `.env` hoặc `.env.local` trong thư mục website; biến real process (ví dụ Vercel project settings) ghi đè các file. Nếu thiếu, sai định dạng hoặc không phải key `sb_publishable_…`, build vẫn chạy ở chế độ khách và không đưa giá trị sai vào bundle.
3. Trong `website/`: `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm preview`. Ở terminal khác, `pnpm exec playwright install chromium` nếu cần và chạy `SMOKE_AUTH_MODE=local pnpm smoke:auth`. Script chỉ dùng loopback và tạo hai tài khoản thử, không kết nối hosted. Dọn **chính hai user test mới** qua Studio local sau khi chạy. Nếu dùng stack local chuyên biệt chỉ dành cho test, có thể hủy toàn bộ stack đó; không xóa volume có dữ liệu khác.
4. Kiểm tra lời nhắc tài khoản chưa lưu tiến độ; đăng xuất và kiểm tra tiến độ khách còn nguyên. Lặp lại ở hai tab. Để kiểm tra refresh token thật, dùng session ngắn trong stack test hoặc đợi expiry và quan sát SDK tự refresh (chỉ ghi nhận HTTP status/sự kiện, không ghi token), rồi kiểm tra tài khoản vẫn đăng nhập.

Chạy `pnpm smoke` trên bản build **không cấu hình Auth** để kiểm tra guest/no-JS. Để kiểm tra UI với transport giả lập, build riêng và chạy:

```sh
PUBLIC_SUPABASE_URL=https://testerlabtesting.supabase.co \
PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_TEST_FIXTURE pnpm build
pnpm preview
# terminal khác; mọi request ra khỏi localhost bị chặn hoặc mô phỏng tại Playwright
SMOKE_AUTH_MODE=mock pnpm smoke:auth
```

## Supabase DEV → Vercel Preview

1. Dùng Supabase Dashboard với tài khoản được cấp quyền. Kiểm tra project/quota trước; ưu tiên tái sử dụng **DEV riêng của TesterLab**. Chỉ tạo trong quota free, không gắn vào project sản xuất hay dữ liệu thật.
2. Trong Auth → Sign In / Providers bật email/password signup; tắt **Confirm email** và anonymous sign-in. Không cấu hình SMTP, OAuth, phone hoặc OTP flows. Bảo toàn rate limit, đặt minimum password length 8 hoặc cao hơn sau khi điều chỉnh UI tương ứng. Chỉ dùng email thử do người kiểm tra kiểm soát. Khi không xác minh email, tài khoản không chứng minh quyền sở hữu địa chỉ; không dùng để cấp quyền hoặc khôi phục tài khoản.
3. Trên Vercel `tester-lab`, thêm hai biến trên **Preview** (chỉ DEV). Xác minh URL và key thuộc cùng DEV project, không áp dụng sang Production. Redeploy Preview vì Astro đóng gói cấu hình lúc build. Xác minh origin của request Auth là DEV, không ghi thông tin xác thực vào log/diff. Kiểm tra Preview theo workflow, không thêm Supabase secrets vào GitHub Actions.
4. **Production:** không bật signup công khai, không điền biến Production trong BE-01 và không dùng Production để test. Backend phải khóa signup độc lập ở Supabase, vì khóa nút ở FE không phải cơ chế phân quyền. Chỉ thiết lập PROD riêng sau khi chủ dự án/architect duyệt bảo mật và phương án chuyển dữ liệu.

Không nhập secret, token hoặc mật khẩu vào chat. Nếu môi trường Preview chưa được cấp quyền cấu hình, người quản lý project có thể hoàn thành bước 1–3 trong dashboard rồi cung cấp URL Preview, không cần gửi key.
