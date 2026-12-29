---
lessonId: "newbie-n09-system-state-observation"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "system-state-observation"
title: "Quan sát và xác định trạng thái hệ thống"
locale: "vi"
version: 1
---

## Nhận diện đúng thành phần đang thử

**Version** là nhãn; **Build ID** nhận diện bản dựng hoặc gói theo quy ước dự án; **Commit SHA** chỉ mốc mã nguồn. Nhiều build có thể mang cùng một nhãn. About có thể chỉ báo bản web; nếu thiếu mã build, hãy ghi điều đã thấy và hỏi đầu mối có quyền về đúng thành phần và mốc thử.

- **CART-27:** TEST `shop-qa.example`, 10:13 ICT (UTC+07), Chromium trên máy thử, tài khoản thử T-A17, Người mua.
- **About:** frontend 1.4.0, web build 142. **Bản ghi triển khai:** web 142 từ `7cf142a`; lần triển khai bản ứng viên 143 từ `e7a019b` chưa hoàn tất lúc 10:11.
- **Dịch vụ:** `cart-api-test.example` là địa chỉ mẫu được cấp. Chưa biết build API, cấu hình backend hay trạng thái dữ liệu phía sau.

## Cùng gói vẫn có thể chạy khác nhau

**Base URL** là địa chỉ gốc giúp ứng dụng tìm dịch vụ. **Endpoint** là điểm nhận yêu cầu tại một địa chỉ của API dùng HTTP. Để nhận diện thao tác, đối chiếu địa chỉ và HTTP Method (phương thức HTTP). Tên máy chủ mẫu không cho biết thao tác cụ thể.

Địa chỉ gắn **lúc dựng bản** có thể đã nằm trong gói, nên đổi thiết lập lúc chạy chưa chắc thay được. Thiết lập đọc **lúc chạy** có thể khác giữa hai nơi cùng dùng một gói. Biến môi trường là một cách truyền thiết lập và có thể chứa bí mật; chỉ dùng thông tin được phép chia sẻ.

**Ví dụ riêng:** TEST-A và TEST-B cùng dùng artifact 143 và dữ liệu giả giống nhau. Bản ghi A chỉ `rates-a.example` và màn hình hiện phí; B chỉ `rates-b.example` và màn hình báo dịch vụ không sẵn sàng. Đã biết địa chỉ được ghi và hành vi khác nhau; chưa biết nguyên nhân. Có thể nhờ đầu mối kiểm tra trạng thái sandbox hoặc lô dữ liệu; không tự gọi địa chỉ mẫu hay đổi cấu hình. Với cờ tính năng, thiếu nút cũng không tự nói cờ đang bật hay tắt.

## Đọc log rồi ghép bằng chứng

**Log** ghi sự kiện. Timestamp là mốc thời gian; `Z` là UTC, còn ICT = UTC+07. INFO, WARN, ERROR là mức theo quy ước hệ thống, không tự cho biết nguyên nhân. Request ID nhận diện một yêu cầu; Correlation ID nối các sự kiện nếu các nguồn dùng nhất quán cùng mã. Mã kiểm tra không phải mã người dùng. Thiếu một dòng trong bản trích không chứng minh sự kiện không xảy ra.

```text
10:11:03+07:00 WARN  deploy-test candidate=143 outcome=incomplete
10:12:00+07:00 INFO  deploy-test active_web_build=142
10:13:22+07:00 INFO  cart-ui action=update_quantity check=CX-17 web_build=142
03:13:23Z      INFO  cart-api request_seen check=CX-17
03:13:23Z      ERROR rates-sandbox upstream_unavailable check=CX-99
```

**Đọc mẫu:** `outcome=incomplete` trong dòng WARN nói lượt triển khai chưa xong; dòng INFO kế tiếp chỉ tên build đang phục vụ. Không nên chỉ dựa vào mức WARN để giải thích kết quả. Khi đổi giờ, 08:00Z là 15:00 ICT.

**Tự đọc:** Chọn hai dòng nối thao tác đổi lượng với lần API nhận yêu cầu. Quy đổi mốc và giải thích vì sao ghép được. Bản trích hỗ trợ nhận định nào về thao tác và chưa hỗ trợ nhận định nào về tổng giỏ?

## Bàn giao điều đã thấy, điều chưa biết và bước tiếp theo

**Dữ liệu luyện:** CART-27/AC2 dự kiến thử 143/`e7a019b`. Ban đầu A = 1 × 40.000 ₫, B = 1 × 25.000 ₫. Thêm một A, giỏ có A = 2, B = 1; tổng hiển thị 65.000 ₫, mong đợi 105.000 ₫. Dùng thẻ bối cảnh và đoạn log ở trên để tự viết:

1. Nêu nơi, mốc/múi giờ, thiết bị/trình duyệt, vai trò/dữ liệu ban đầu, thao tác và hai số tổng.
2. Tách bản đã quan sát, thành phần chưa xác nhận và thông tin log thực sự gắn với lần thử.
3. Nêu đầu mối cần xác nhận gì về bản phục vụ và thành phần còn thiếu, cùng điều kiện dữ liệu khi thử lại.

Dùng dữ liệu giả hoặc đã che. Không chia sẻ cookie, token, thông tin đăng nhập, bản ghi khách hàng hay cấu hình bí mật.

## Tài liệu tham khảo

[OpenTelemetry: Bản ghi log](https://opentelemetry.io/docs/specs/otel/logs/data-model/) · [OpenFeature: Cờ tính năng](https://openfeature.dev/docs/reference/intro/) · [Twelve-Factor: Dựng và chạy](https://12factor.net/build-release-run)
