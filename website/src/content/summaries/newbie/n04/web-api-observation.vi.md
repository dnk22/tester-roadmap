---
lessonId: "newbie-n04-web-api-observation"
domainId: "newbie"
moduleId: "newbie-n04"
slug: "web-api-observation"
title: "Quan sát giao tiếp Web và API"
locale: "vi"
version: 1
---

## Đọc một dòng Network

Trong môi trường được cấp phép, mở DevTools và chọn **Network** trước khi thao tác. Chọn đúng dòng theo thời điểm, đối tượng và method; đừng chọn tệp ảnh vì trùng tên M07. Bảng dưới dùng dữ liệu giả lập, không phải ảnh chụp.

| Nơi nhìn              | Bằng chứng M07 lúc 10:15                       |
| --------------------- | ---------------------------------------------- |
| Dòng đã chọn          | PATCH mục M07; không phải ảnh GET.             |
| Headers (General)     | /cart/items/M07, PATCH, mã 200.                |
| Payload               | Gửi số lượng đích 2.                           |
| Response              | Mục M07, số lượng 2.                           |
| Timing                | 240 ms cho lượt quan sát, không phải riêng DB. |
| Màn hình sau cập nhật | M07 vẫn hiện số lượng 1.                       |

**Cách báo:** “10:15, PATCH M07 gửi 2, HTTP 200 trả 2, nhưng màn hình hiện 1. Tôi sẽ xem lại đúng mục và đối chiếu lượt đọc kế tiếp nếu có.” Đối chiếu, không phát lại yêu cầu và không quy lỗi ngay cho giao diện. Che thông tin nhạy cảm trong URL, header, dữ liệu gửi và dữ liệu trả khi chia sẻ.

## Tài liệu tham khảo

- [Chrome for Developers: Inspect network activity](https://developer.chrome.com/docs/devtools/network)
- [IETF: RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
