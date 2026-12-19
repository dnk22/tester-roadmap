---
lessonId: "newbie-n05-application-data-flow"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "application-data-flow"
title: "Luồng dữ liệu trong ứng dụng"
locale: "vi"
version: 1
---

## Thứ tự đọc một phiếu

Nhập, kiểm tra số lượng không âm, tính 2 × 25.000 = 50.000 đồng, lưu nếu hợp lệ rồi đọc và hiển thị. Số lượng và đơn giá là dữ liệu nguồn; tổng là dữ liệu tính; `50.000 ₫` là cách hiển thị. Không suy ra tổng được lưu riêng: có nơi tính khi đọc. CRUD gọi tên tạo, đọc, cập nhật, xóa; không mô tả các bước ẩn sau một nút.

## Cùng phiếu D10, hai nơi đọc

Không tính phí hay ưu đãi; danh sách phải khớp chi tiết tối đa 30 giây sau lưu.

| Giờ      | Giá trị và cách đọc                                                     |
| -------- | ----------------------------------------------------------------------- |
| 10:00:05 | Báo đã lưu; chi tiết 2 món, 50.000 ₫. Hạn khớp 10:00:35.                |
| 10:00:15 | Danh sách 1 món, 25.000 ₫; còn trong thời hạn.                          |
| 10:00:45 | Mở lại vẫn lệch: chi tiết 2/50.000 ₫, danh sách 1/25.000 ₫; đã quá hạn. |

Ghi đúng mã, mốc và hai giá trị. Bước an toàn: đọc đúng D10 với bộ lọc hiện tại, không lưu thêm. Cache và đồng bộ là khả năng, không phải kết luận. Kiểm tra giá trị **đúng** quy tắc, **đủ** trường, **nhất quán** theo mốc và thay đổi **còn** sau khi mở lại.

## Tài liệu tham khảo

- [MDN: CRUD](https://developer.mozilla.org/en-US/docs/Glossary/CRUD)
- [MDN: Bộ nhớ đệm HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
