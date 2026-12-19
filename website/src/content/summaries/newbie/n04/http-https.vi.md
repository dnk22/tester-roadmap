---
lessonId: "newbie-n04-http-https"
domainId: "newbie"
moduleId: "newbie-n04"
slug: "http-https"
title: "HTTP và HTTPS"
locale: "vi"
version: 1
---

## HTTP, yêu cầu và phản hồi

**HTTP** là giao thức quy định cách bên gọi và bên phục vụ trao đổi. **Request** nêu method (ý định), đích, các header bổ sung thông tin và có thể có body. **Response** nêu status (mã kết quả), header và có thể có body. **HTTPS** là HTTP qua TLS: khi kết nối được xác thực hợp lệ, TLS bảo vệ dữ liệu trên đường truyền tới đầu kết nối đã xác thực, không chứng minh phép tính hay thao tác nghiệp vụ đúng.

## Đọc một lượt HTTP/1.1

Yêu cầu đọc M07 có method, đường dẫn, Host (tên máy chủ và cổng), Accept (kiểu muốn nhận), không có body. Phản hồi dưới đây có mã 200, Content-Type và body JSON 32 byte.

```http
GET /cart/items/M07 HTTP/1.1
Host: shop.example:8443
Accept: application/json

```

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 32

{"productId":"M07","quantity":1}
```

## Đọc mã và đối chiếu nghiệp vụ

| Nhóm | Ví dụ cần nhận ra                                                               |
| ---- | ------------------------------------------------------------------------------- |
| 2xx  | 200 thành công ở mức HTTP; 201 tạo tài nguyên.                                  |
| 3xx  | 301 chuyển hướng; 304 dùng bản lưu sau kiểm tra có điều kiện, không gửi body.   |
| 4xx  | 400 yêu cầu không hợp lệ; 403 từ chối; 404 không tìm thấy hoặc không công khai. |
| 5xx  | 500 lỗi phía phục vụ; 503 tạm không đáp ứng.                                    |

Bản lưu còn mới có thể dùng không cần hỏi máy chủ. Nếu không nhận phản hồi HTTP thì không có mã để ghi.

**Tự đối chiếu:** Bạn kỳ vọng giỏ có 2 sau khi lưu; lần đọc trả 200 với số lượng 1. Lượt đọc thành công không xác nhận đã lưu đúng. Ghi yêu cầu đang xem, giá trị trả về và điều mong đợi.

**Chỉ cần nhận diện thêm:** 1xx là thông tin tạm thời, chưa phải kết quả cuối; 401 báo thiếu thông tin xác thực hợp lệ. Chương N06 giải thích xác thực và quyền truy cập.

## Tài liệu tham khảo

- [IETF: RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [MDN: Transport Layer Security](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/TLS)
- [IETF: RFC 9112 — cú pháp bản tin HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112.html)
