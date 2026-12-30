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

**Version** (nhãn phiên bản) như 1.4.0 có thể trùng giữa nhiều bản dựng. **Build ID** (mã bản dựng) nhận diện lần dựng/gói theo quy ước; **Commit SHA** (mã nhận diện commit Git) chỉ trạng thái mã nguồn. About có thể chỉ báo web hoặc thiếu Build ID; ghi điều đã thấy, hỏi đầu mối có quyền về thành phần và thời điểm thử.

- **CART-27:** TEST `shop-qa.example`, 10:13 ICT (UTC+07), Chromium trên máy thử, T-A17/Người mua.
- **About:** **Frontend** (phần giao diện web) 1.4.0, web build 142. Bản ghi triển khai: web 142 từ `7cf142a`; triển khai 143 từ `e7a019b` chưa hoàn tất lúc 10:11.
- **Dịch vụ:** địa chỉ mẫu `cart-api-test.example`; chưa biết build API, cấu hình backend hay trạng thái dữ liệu.

## Cùng gói vẫn có thể chạy khác nhau

**Base URL** là địa chỉ gốc giúp tìm dịch vụ. **Endpoint** là điểm nhận yêu cầu tại một địa chỉ của API dùng HTTP. Nhận diện thao tác cần địa chỉ và HTTP Method (phương thức HTTP), không chỉ tên máy chủ.

**Build-time** (lúc dựng bản): địa chỉ API có thể được ghi sẵn vào gói, đổi giá trị lúc chạy chưa chắc thay được. **Runtime** (lúc chạy): cùng gói có thể đọc thiết lập khác nhau giữa hai nơi khi khởi động/mở trang. **Environment Variable** (biến môi trường) có thể truyền thiết lập và chứa bí mật; chỉ dùng bản trích đã che, được phép.

**Ví dụ riêng:** TEST-A và TEST-B cùng artifact 143, cùng dữ liệu giả. Bản ghi A: `rates-a.example`, màn hình hiện phí. Bản ghi B: `rates-b.example`, màn hình báo dịch vụ không sẵn sàng. Địa chỉ và kết quả khác nhau, chưa rõ nguyên nhân. Hỏi đầu mối về sandbox/lô dữ liệu, không tự gọi địa chỉ mẫu hoặc đổi cấu hình. Với **Feature Flag** (thiết lập điều khiển việc mở tính năng), thiếu nút chưa đủ để biết cờ bật hay tắt cho nhóm tài khoản đó.

## Đọc log rồi ghép bằng chứng

**Log** ghi sự kiện. **Timestamp** (thời điểm ghi sự kiện) cần đọc cùng múi giờ: `Z` là UTC, ICT là UTC+07. INFO/WARN/ERROR là mức theo quy ước hệ thống, không tự chỉ nguyên nhân. **Request ID** (mã nhận diện yêu cầu) nhận diện một yêu cầu; **Correlation ID** (mã liên kết sự kiện) nối các dòng khi nguồn ghi cùng mã nhất quán. Mã kiểm tra không phải mã người dùng; bản trích thiếu dòng không chứng minh sự kiện không xảy ra.

```text
10:11:03+07:00 WARN  deploy-test candidate=143 outcome=incomplete
10:12:00+07:00 INFO  deploy-test active_web_build=142
10:13:22+07:00 INFO  cart-ui action=update_quantity check=CX-17 web_build=142
03:13:23Z      INFO  cart-api request_seen check=CX-17
03:13:23Z      ERROR rates-sandbox upstream_unavailable check=CX-99
```

**Đọc mẫu:** `outcome=incomplete` nói triển khai chưa xong, không phải chỉ vì mức WARN; INFO tiếp theo ghi bản web đang chạy. Khi đổi giờ: 08:00Z là 15:00 ICT.

**Tự đọc:** Chọn hai dòng nối thao tác đổi lượng với lần API nhận yêu cầu. Quy về một múi giờ, tính khoảng cách và nêu căn cứ ghép. Trùng giờ chưa đủ để gắn ERROR có mã khác với lần thử. API nhận yêu cầu chưa chứng minh xử lý thành công hay tổng giỏ đúng.

## Bàn giao điều đã thấy, điều chưa biết và bước tiếp theo

**Dữ liệu luyện:** CART-27/AC2 dự kiến thử 143/`e7a019b`. Ban đầu A = 1 × 40.000 ₫, B = 1 × 25.000 ₫. Thêm một A, giỏ thành A = 2, B = 1; hiển thị 65.000 ₫, mong đợi 105.000 ₫. Dùng bối cảnh và log, tự viết:

1. Nơi/địa chỉ thử, thời gian/múi giờ, máy/trình duyệt, tài khoản/vai trò, dữ liệu ban đầu (cả đơn giá), thao tác và hai số tổng.
2. Bản đã quan sát, bản chưa thử, thông tin API còn thiếu và căn cứ nối log.
3. Đầu mối có quyền cần xác nhận điều gì về bản đang chạy và API? Dùng lại thao tác, dữ liệu nào khi đủ điều kiện?

Dùng dữ liệu giả hoặc đã che, không chia sẻ cookie, token, thông tin đăng nhập, dữ liệu khách hàng hay cấu hình bí mật.

## Tài liệu tham khảo

[OpenTelemetry: Bản ghi log](https://opentelemetry.io/docs/specs/otel/logs/data-model/) · [OpenFeature: Cờ tính năng](https://openfeature.dev/docs/reference/intro/) · [Twelve-Factor: Dựng và chạy](https://12factor.net/build-release-run)
