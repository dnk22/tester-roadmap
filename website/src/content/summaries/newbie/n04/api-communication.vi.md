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

API cho phần mềm khác gọi một chức năng hoặc đọc dữ liệu. Trong một API HTTP, xem **địa chỉ endpoint và method cùng nhau**. GET thường lấy thông tin; POST gửi xử lý; PUT gửi biểu diễn thay thế; PATCH cập nhật một phần; DELETE yêu cầu loại bỏ tài nguyên/liên kết. Hợp đồng cho biết chính xác đầu vào, phản hồi và tác động. Không phải mọi API dùng HTTP hoặc REST.

## Đọc ví dụ

`GET /products/M07` trả mã `M07`, giá `40000`, đơn vị `VND` và còn hàng. JSON là văn bản có cấu trúc mang các trường đó. Nếu cùng mã M07 trên màn hình hiện 45.000 VND, ghi chênh lệch và kiểm tra quy định giá/điều kiện ưu đãi trước khi kết luận. Chỉ giữ những trường cần đối chiếu, không ghi dữ liệu thật hay thông tin bảo mật.

Hợp đồng giỏ M07 dùng số lượng đích. GET mục trả `{"productId":"M07","quantity":1}`; lượt PATCH quan sát được gửi `{"quantity":2}`; theo mẫu thành công, phản hồi trả `{"productId":"M07","quantity":2}` và UI hiện 2. Nếu UI vẫn 1, ghi rõ cần so cùng mục và trường. Mã 200 không chứng minh cách backend lưu dữ liệu.

## Tài liệu tham khảo

- [MDN: API](https://developer.mozilla.org/en-US/docs/Glossary/API)
- [IETF: RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [MDN: Working with JSON](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON)
