---
lessonId: "newbie-n04-http-https"
domainId: "newbie"
moduleId: "newbie-n04"
slug: "http-https"
title: "HTTP và HTTPS"
locale: "vi"
version: 1
---

## HTTP và HTTPS

**HTTP** (giao thức trao đổi thông tin trên web) quy định cách trình duyệt và máy chủ gửi yêu cầu, trả phản hồi. **HTTPS** (HTTP được bảo vệ bằng TLS) dùng **TLS** (giao thức bảo vệ dữ liệu khi truyền). Khi kết nối hợp lệ và đầu bên kia đã được xác thực, dữ liệu được bảo vệ khỏi bị đọc hoặc sửa trên đường truyền tới đầu đó. Kết nối được bảo vệ không có nghĩa trang đáng tin, phép tính đúng hay thao tác thành công.

## Đọc một lượt HTTP/1.1

Trình duyệt gửi **Request** (yêu cầu gửi đi) để đọc M07 trong giỏ. Dòng đầu có **Method** (mục đích của yêu cầu) `GET`, đích và phiên bản. Hai **Header** (thông tin đi kèm) là `Host` cho tên máy chủ và cổng, `Accept` cho dạng nội dung muốn nhận. Sau dòng trống, yêu cầu này không có **Body** (phần chứa dữ liệu nếu có).

```http
GET /cart/items/M07 HTTP/1.1
Host: shop.example:8443
Accept: application/json

```

Máy chủ gửi **Response** (phản hồi nhận về) với **Status Code** (mã cho biết kết quả ở mức HTTP) `200`. `Content-Type` cho biết body dùng **JSON** (định dạng văn bản có cấu trúc để biểu diễn dữ liệu); hai trường là mã sản phẩm M07 và số lượng 1. Body dài 32 byte, không tính dấu xuống dòng để trình bày. Không phải phản hồi nào cũng có body.

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 32

{"productId":"M07","quantity":1}
```

## Đọc mã theo nhóm

- **1xx:** thông tin tạm thời, chưa phải kết quả cuối.
- **2xx:** thành công ở mức HTTP. `200` báo yêu cầu đang xét thành công; `201` báo đã tạo tài nguyên.
- **3xx:** cần xử lý tiếp. `301` chuyển địa chỉ vĩnh viễn; `304` cho dùng lại bản lưu sau yêu cầu có điều kiện, không có body và không chuyển trang. Bản lưu còn mới có thể dùng mà không gửi yêu cầu.
- **4xx:** có vấn đề với yêu cầu hoặc cách truy cập. `400` báo yêu cầu không hợp lệ; `401` báo thiếu thông tin xác thực hợp lệ (xem N06). `403` là hiểu yêu cầu nhưng từ chối, không tự chứng minh mật khẩu sai. `404` là không tìm thấy hoặc không công khai tài nguyên có tồn tại hay không.
- **5xx:** phía phục vụ không đáp ứng được. `500` không chỉ rõ lỗi cụ thể; `503` báo tạm thời không đáp ứng được.

Không nhận được phản hồi HTTP nghĩa là không có mã để ghi, không phải nhận `500`. Một mã nhận được cũng không đủ để xác định nguyên nhân.

## Đối chiếu kết quả đọc với yêu cầu thử

Với M07, nếu lưu thành công thì yêu cầu thử nói lần đọc lại phải có số lượng 2. Lượt GET trả `200` và số lượng 1: yêu cầu đọc thành công theo HTTP nhưng dữ liệu khác kỳ vọng. Khi ghi nhận, nêu lượt đang xem, số lượng mong đợi và số lượng nhận được. Không dùng phản hồi của lượt đọc để kết luận lượt ghi đã xảy ra hay đã lưu đúng.

## Tài liệu tham khảo

- [IETF: RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [MDN: Transport Layer Security](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/TLS)
- [IETF: RFC 9112 — cú pháp bản tin HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112.html)
