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

**Version** (nhãn phiên bản) như 1.4.0 có thể dùng cho nhiều bản dựng. **Build ID** (mã bản dựng) nhận diện lần dựng hoặc gói theo quy ước dự án; **Commit SHA** (mã nhận diện commit Git) giúp tìm đúng trạng thái mã nguồn. About có thể chỉ hiển thị bản web, hoặc không có mã bản dựng. Ghi đúng trường đã thấy; nếu thiếu, hỏi đầu mối có quyền về đúng thành phần và thời điểm thử.

- **CART-27:** TEST `shop-qa.example`, 10:13 ICT (UTC+07), Chromium trên máy thử, tài khoản thử T-A17, Người mua.
- **About:** **Frontend** (phần giao diện web) 1.4.0, web build 142. **Bản ghi triển khai:** web 142 từ `7cf142a`; lần triển khai bản ứng viên 143 từ `e7a019b` chưa hoàn tất lúc 10:11.
- **Dịch vụ:** `cart-api-test.example` là địa chỉ mẫu được cấp. Chưa biết build API, cấu hình backend hay trạng thái dữ liệu phía sau.

## Cùng gói vẫn có thể chạy khác nhau

**Base URL** là địa chỉ gốc giúp ứng dụng tìm dịch vụ. **Endpoint** là điểm nhận yêu cầu tại một địa chỉ của API dùng HTTP. Để nhận diện thao tác, đối chiếu địa chỉ và HTTP Method (phương thức HTTP). Tên máy chủ mẫu không cho biết thao tác cụ thể.

**Build-time** (lúc dựng bản): nếu địa chỉ API đã được ghi sẵn trong gói, đổi giá trị cấu hình lúc chạy chưa chắc thay được địa chỉ đó. **Runtime** (lúc chạy): giá trị đọc khi ứng dụng khởi động hoặc khi mở trang có thể khác giữa hai nơi cùng dùng một gói. **Environment Variable** (biến môi trường) là một cách truyền thiết lập và có thể chứa bí mật; chỉ dùng thông tin đã che và được phép chia sẻ.

**Ví dụ riêng:** TEST-A và TEST-B cùng dùng artifact 143 và dữ liệu giả giống nhau. Bản ghi A chỉ `rates-a.example` và màn hình hiện phí; B chỉ `rates-b.example` và màn hình báo dịch vụ không sẵn sàng. Đã biết địa chỉ được ghi và hành vi khác nhau; chưa biết nguyên nhân. Có thể nhờ đầu mối kiểm tra trạng thái sandbox hoặc lô dữ liệu; không tự gọi địa chỉ mẫu hay đổi cấu hình. Với **Feature Flag** (thiết lập điều khiển việc mở tính năng), việc không thấy nút chưa đủ để biết tính năng có được bật cho nhóm tài khoản đó hay không.

## Đọc log rồi ghép bằng chứng

**Log** là bản ghi sự kiện. **Timestamp** (thời điểm ghi sự kiện) cần đọc cùng múi giờ: `Z` là UTC, ICT là UTC+07. INFO, WARN, ERROR là mức theo quy ước hệ thống, không tự cho biết nguyên nhân. **Request ID** (mã nhận diện yêu cầu) giúp tìm một yêu cầu; **Correlation ID** (mã liên kết sự kiện) giúp ghép các dòng khi nguồn ghi dùng cùng mã nhất quán. Mã kiểm tra không phải mã người dùng. Thiếu một dòng trong bản trích không chứng minh sự kiện không xảy ra.

```text
10:11:03+07:00 WARN  deploy-test candidate=143 outcome=incomplete
10:12:00+07:00 INFO  deploy-test active_web_build=142
10:13:22+07:00 INFO  cart-ui action=update_quantity check=CX-17 web_build=142
03:13:23Z      INFO  cart-api request_seen check=CX-17
03:13:23Z      ERROR rates-sandbox upstream_unavailable check=CX-99
```

**Đọc mẫu:** `outcome=incomplete` trong dòng WARN nói lượt triển khai chưa xong; dòng INFO kế tiếp cho biết bản web nào đang chạy. Không nên chỉ dựa vào mức WARN để giải thích kết quả. Khi đổi giờ, 08:00Z là 15:00 ICT.

**Tự đọc:** Chọn hai dòng nối thao tác đổi lượng với lần API nhận yêu cầu. Đổi hai thời điểm về cùng múi giờ, ghi chúng cách nhau bao lâu và giải thích vì sao ghép được. Trùng giờ chưa đủ để gắn một dòng ERROR có mã khác với lần thử. Việc API ghi nhận yêu cầu cũng chưa chứng minh xử lý thành công hay tổng giỏ đúng.

## Bàn giao điều đã thấy, điều chưa biết và bước tiếp theo

**Dữ liệu luyện:** CART-27/AC2 dự kiến thử 143/`e7a019b`. Ban đầu A = 1 × 40.000 ₫, B = 1 × 25.000 ₫. Thêm một A, giỏ có A = 2, B = 1; tổng hiển thị 65.000 ₫, mong đợi 105.000 ₫. Dùng thẻ bối cảnh và đoạn log ở trên để tự viết:

1. Nêu môi trường và địa chỉ trang, thời gian kèm múi giờ, thiết bị/trình duyệt, tài khoản/vai trò, dữ liệu ban đầu gồm đơn giá, thao tác và hai số tổng.
2. Tách bản đã quan sát khỏi bản chưa thử, thông tin API còn thiếu và căn cứ để nối các dòng log.
3. Nêu đầu mối có quyền cần xác nhận gì về bản đang chạy và thông tin API còn thiếu, cùng thao tác và dữ liệu khi thử lại.

Dùng dữ liệu giả hoặc đã che. Không chia sẻ cookie, token, thông tin đăng nhập, bản ghi khách hàng hay cấu hình bí mật.

## Tài liệu tham khảo

[OpenTelemetry: Bản ghi log](https://opentelemetry.io/docs/specs/otel/logs/data-model/) · [OpenFeature: Cờ tính năng](https://openfeature.dev/docs/reference/intro/) · [Twelve-Factor: Dựng và chạy](https://12factor.net/build-release-run)
