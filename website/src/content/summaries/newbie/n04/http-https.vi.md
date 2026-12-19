---
lessonId: "newbie-n04-http-https"
domainId: "newbie"
moduleId: "newbie-n04"
slug: "http-https"
title: "HTTP và HTTPS"
locale: "vi"
version: 1
---

## Request và response

**Request** gửi từ bên gọi: method nêu ý định, header mang thông tin kèm, body nếu có chứa nội dung gửi. **Response** trả mã trạng thái, header và body nếu có. HTTPS bảo vệ dữ liệu trên đường truyền khi kết nối TLS hợp lệ; không đảm bảo giá, trạng thái hay kết quả nghiệp vụ đúng.

| Nhóm | Cách đọc nhanh                                                                  |
| ---- | ------------------------------------------------------------------------------- |
| 2xx  | Thành công ở mức HTTP: 200; 201 khi tạo tài nguyên.                             |
| 3xx  | 301 chuyển địa chỉ; 304 dùng lại bản lưu, không phải điều hướng trang khác.     |
| 4xx  | 400 yêu cầu không hợp lệ; 403 từ chối; 404 không tìm thấy hoặc không công khai. |
| 5xx  | 500 lỗi phía phục vụ; 503 tạm không đáp ứng.                                    |

**Tự đối chiếu:** Bạn kỳ vọng giỏ có 2 món sau khi lưu, nhưng lần đọc trả 200 và dữ liệu vẫn là 1. HTTP báo đọc thành công, không xác nhận yêu cầu sửa đã có hiệu lực. Hãy ghi request đang xem, giá trị trả về và kỳ vọng; không gán nguyên nhân chỉ từ mã.

Một cặp chỉ đọc (HTTP/1.1): dòng đầu yêu cầu có method và đích; Host nêu tên máy chủ và cổng trong ví dụ; Accept là loại nội dung mong muốn. Phản hồi có dòng trạng thái, Content-Type và một body JSON.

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

1xx là thông tin tạm thời; 401 là thiếu thông tin xác thực hợp lệ. Với xác minh có điều kiện, 304 dùng lại nội dung đã lưu và không có body. Cache còn mới có thể dùng mà không cần hỏi máy chủ. Không nhận phản hồi HTTP thì không có mã HTTP để báo.

## Tài liệu tham khảo

- [IETF: RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [MDN: Transport Layer Security](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/TLS)
- [IETF: RFC 9112 — cú pháp bản tin HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112.html)
