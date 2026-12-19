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

Trong môi trường thử được cấp quyền, mở DevTools và chọn **Network** trước thao tác để phân biệt tài liệu trang, các tài nguyên và dòng Fetch/XHR liên quan. Đối chiếu địa chỉ, method, status; đọc payload/response nếu có và thời gian quan sát. Tổng thời gian không cho biết riêng thời gian máy chủ hoặc cơ sở dữ liệu.

Bố cục minh họa (không phải ảnh chụp): Trong Network, chọn Doc cho tài liệu hoặc Fetch/XHR cho nhiều lượt trao đổi dữ liệu; chọn dòng M07 đúng method và giờ (không chọn ảnh M07). Mục General trong Headers cho URL, method, status; Payload/Response cho trường gửi/trả nếu có; Timing cho mốc quan sát, không phải thời gian riêng của DB. Che thông tin nhạy cảm cả ở URL, header và phần dữ liệu khi chia sẻ.

## Bằng chứng giả lập M07

10:15, đổi giỏ từ 1 sang 2. Dòng `PATCH /cart/items/M07` gửi 2, trả HTTP 200 và số lượng 2 sau 240 ms. Sau khi thao tác kết thúc, màn hình vẫn hiện 1. Chênh lệch nằm giữa dữ liệu quan sát được và giao diện; chưa xác minh nguyên nhân.

**Mẫu ghi:** “10:15, cập nhật M07 gửi/trả 2 (HTTP 200), giao diện vẫn 1; sẽ xem lại đúng mục và đối chiếu lượt đọc giỏ kế tiếp nếu có.” Không phát lại request, không dùng tài khoản thật, không lưu token/header xác thực/dữ liệu khách hàng.

## Tài liệu tham khảo

- [Chrome for Developers: Inspect network activity](https://developer.chrome.com/docs/devtools/network)
- [IETF: RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
