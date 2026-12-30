---
lessonId: "newbie-n04-web-api-observation"
domainId: "newbie"
moduleId: "newbie-n04"
slug: "web-api-observation"
title: "Quan sát giao tiếp Web và API"
locale: "vi"
version: 1
---

## Tìm đúng dòng của thao tác

Trong một lần cập nhật giả lập lúc **10:15**, mục M07 đang hiện **1**. Bạn chọn **2** và bấm **Cập nhật**. Quy tắc của ví dụ là cùng mục M07 phải hiện 2 sau khi cập nhật thành công.

Khi quan sát trong phiên thử được cấp quyền, mở **DevTools** (bộ công cụ của trình duyệt), rồi chọn **Network** (nơi xem các lượt trao đổi) trước khi bấm. **All** hiện các loại dòng, **Doc** lọc tài liệu, **Img** lọc ảnh, **Fetch/XHR** giúp tìm các lượt trao đổi dữ liệu thường gặp. Các dòng có thể cùng mang mã 200; hãy đối chiếu thời điểm, thao tác, đối tượng và phương thức để chọn đúng:

- **Img:** `GET product-M07.svg`, HTTP 200, 30 ms.
- **Doc:** `GET /catalog`, HTTP 200, 120 ms (minh họa tải danh mục).
- **Fetch/XHR:** `PATCH /cart/items/M07`, HTTP 200, 240 ms. Đây là dòng cập nhật M07.

## Đối chiếu phản hồi với màn hình

Trên dòng PATCH, mở lần lượt:

1. **Headers · General:** `/cart/items/M07` là đoạn đường dẫn trích từ URL, phương thức `PATCH`, trạng thái `HTTP 200`.
2. **Payload** (dữ liệu gửi): `{"quantity":2}`. Chỉ tìm Payload khi yêu cầu có dữ liệu gửi; không thấy thẻ này ở một lượt đọc chưa đủ để nói có lỗi.
3. **Response** (phản hồi nhận về): `{"productId":"M07","quantity":2}`.
4. **Timing:** chờ phản hồi máy chủ **180 ms**, tổng **240 ms**; không phải số đo riêng cho cơ sở dữ liệu.

Mã 200 cho biết yêu cầu thành công ở mức HTTP, còn phản hồi trả số lượng 2 cho M07. **Màn hình vẫn hiện 1** sau thao tác: đó là sai lệch cần ghi, chưa đủ để xác định nguyên nhân.

Khi chia sẻ các quan sát, chỉ dùng dữ liệu giả lập hoặc bằng chứng được phép chia sẻ và đã che thông tin nhạy cảm: URL và query (phần tham số truy vấn trong URL), header xác thực, token, nội dung gửi và trả về, định danh riêng và dữ liệu khách hàng.

## Ghi nhận và xem lại mà không gửi lại yêu cầu

> 10:15, yêu cầu cập nhật M07 gửi số lượng 2 và phản hồi HTTP 200 trả số lượng 2, nhưng màn hình vẫn hiện 1 sau khi thao tác kết thúc. Tôi sẽ xem lại cùng mục M07 và đối chiếu nếu có lượt đọc giỏ tiếp theo.

Khi xem lại đúng mục M07, chỉ đối chiếu lượt đọc giỏ nếu nó phát sinh. Không sửa dữ liệu gửi hay phát lại yêu cầu cập nhật.

## Tài liệu tham khảo

- [Chrome for Developers: Inspect network activity](https://developer.chrome.com/docs/devtools/network)
- [IETF: RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
