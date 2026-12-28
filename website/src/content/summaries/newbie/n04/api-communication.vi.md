---
lessonId: "newbie-n04-api-communication"
domainId: "newbie"
moduleId: "newbie-n04"
slug: "api-communication"
title: "API và giao tiếp giữa các hệ thống"
locale: "vi"
version: 1
---

## API và quy ước trao đổi

Giao diện danh mục cần tên và giá để hiện một sản phẩm. Nó có thể lấy các dữ liệu này qua **API** (giao diện để các phần mềm giao tiếp theo hợp đồng). Hợp đồng cho biết cần gửi gì, gọi ra sao và có thể nhận lại gì. Với HTTP, đọc **Endpoint** (điểm tiếp nhận yêu cầu API tại một địa chỉ) cùng **Method** (phương thức cho biết ý định của yêu cầu).

API có thể dùng giữa các phần trong một hệ thống hoặc giữa ứng dụng và đối tác, ví dụ bên giao hàng. API không nhất thiết dùng HTTP, và REST chỉ là một cách thiết kế API. Ví dụ, ứng dụng có thể đọc vị trí qua API của nền tảng thiết bị mà không phải gửi yêu cầu HTTP đến một website để gọi API đó.

- `GET`: lấy thông tin sản phẩm M07.
- `POST`: gửi yêu cầu thêm sản phẩm vào giỏ, không nhất thiết tạo bản ghi mới.
- `PUT`: gửi bản dữ liệu thay thế cho tài nguyên tại địa chỉ đích.
- `PATCH`: gửi thay đổi một phần, như số lượng, nếu API hỗ trợ.
- `DELETE`: yêu cầu bỏ tài nguyên hoặc liên kết, ví dụ bỏ một mục khỏi giỏ; không khẳng định xóa vật lý dữ liệu.

## Cùng mã M07, hai mức giá

`GET /products/M07` trả **JSON** (định dạng văn bản có cấu trúc để biểu diễn dữ liệu). Màn hình không cần hiện mọi trường trong phản hồi.

```json
{
  "productId": "M07",
  "name": "Bút xanh",
  "price": 40000,
  "currency": "VND",
  "available": true
}
```

Màn hình giả lập hiện M07, Bút xanh còn hàng, giá **45.000 VND**; phản hồi trả **40.000 VND**. Trước khi báo lỗi, kiểm tra cùng mã, đơn vị tiền và điều kiện giá (ưu đãi, thời điểm, thuế).

## Theo dõi một lần cập nhật giỏ

Trong ví dụ giỏ hàng riêng này, bạn theo dõi chính lượt cập nhật, không phải một lượt đọc giỏ sau khi lưu. Theo hợp đồng giả lập, `quantity` là số lượng đích, không phải số cộng thêm.

1. `GET /cart/items/M07` nhận HTTP 200 và trả `{"productId":"M07","quantity":1}`.
2. Bạn chọn 2, giao diện gửi `PATCH /cart/items/M07` với `{"quantity":2}`.
3. Hệ thống xử lý theo hợp đồng và phản hồi HTTP 200 với `{"productId":"M07","quantity":2}`.
4. Giao diện hiển thị **2** tại mục M07.

Giao diện có thể lấy số lượng từ phản hồi cập nhật hoặc lượt đọc sau đó. Phản hồi và màn hình khớp nhau chưa xác nhận dữ liệu có được lưu hay được lưu theo cách nào.

## Tài liệu tham khảo

- [MDN: API](https://developer.mozilla.org/en-US/docs/Glossary/API)
- [IETF: RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [MDN: Working with JSON](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON)
