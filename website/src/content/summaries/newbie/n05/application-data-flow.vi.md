---
lessonId: "newbie-n05-application-data-flow"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "application-data-flow"
title: "Luồng dữ liệu trong ứng dụng"
locale: "vi"
version: 1
---

## Giá trị thay đổi thế nào từ lúc nhập đến lúc đọc?

Một luồng thường gặp là **nhập, kiểm tra, tính, lưu nếu hợp lệ, rồi đọc lại và hiển thị**. Ví dụ này không chấp nhận số lượng âm. Ứng dụng có thể lưu tổng tiền hoặc lưu đủ dữ liệu để tính lại khi mở phiếu. **CRUD** (Create, Read, Update, Delete: tạo, đọc, cập nhật, xóa) gọi tên mục đích thao tác, không cho biết các bước xử lý bên trong.

| Phần cần phân biệt    | Trong phiếu mẫu                                                 |
| --------------------- | --------------------------------------------------------------- |
| **Dữ liệu nguồn**     | Số lượng **2** và đơn giá **25.000 đồng**.                      |
| **Giá trị tính được** | **2 × 25.000 = 50000** đồng, không tính thuế, phí hay giảm giá. |
| **Cách hiển thị**     | **50.000 ₫** là cách viết của cùng giá trị theo đơn vị đồng.    |

Khi đọc kết quả, hỏi riêng bốn điều: giá trị có **đúng** quy tắc, có **đủ** các trường màn hình phải có, có **nhất quán** với màn hình khác theo thời hạn đã quy định, và thay đổi có **còn** ở lượt tải lại hoặc mở lại đã quy định không? Thấy giá trị mới ở chi tiết khi mở lại không có nghĩa là danh sách cũng đã khớp, cũng không cho biết dữ liệu nằm ở đâu.

## Đối chiếu bốn lần đọc của D10

Đây là phiếu giả lập độc lập với ví dụ bốn bảng ở bài về cơ sở dữ liệu. Đơn giá là **25.000 ₫**, không tính phí hay giảm giá. Số lượng **và** tổng ở danh sách phải khớp chi tiết trong **tối đa 30 giây từ lúc màn hình báo đã lưu**.

| Mốc                         | Điều quan sát được ở D10                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **10:00:00**, trước khi sửa | Chi tiết và danh sách đều hiện **1 món, 25.000 ₫**.                                                                                        |
| **10:00:05**, báo đã lưu    | Chi tiết hiện **2 món, 50.000 ₫**. Không quan sát danh sách.                                                                               |
| **10:00:15**, sau 10 giây   | Danh sách hiện **1 món, 25.000 ₫**. Không đọc lại chi tiết ở mốc này; lần đọc chi tiết gần nhất lúc 10:00:05 cho thấy **2 món, 50.000 ₫**. |
| **10:00:45**, sau 40 giây   | Khi mở lại đúng D10, chi tiết hiện **2 món, 50.000 ₫**; danh sách hiện **1 món, 25.000 ₫**.                                                |

Cộng 30 giây từ lúc báo lưu được hạn **10:00:35**; không có lần đọc tại giờ này. Lượt sau **10 giây** chưa đủ để kết luận vi phạm: vẫn trong thời gian cho phép và chi tiết chưa được đọc lại lúc đó. Lượt sau **40 giây** đọc cả hai nơi và thấy chênh lệch khi đã quá hạn, nên đủ bằng chứng về vi phạm **ở lượt đọc này**. Không suy ra hai nơi lệch suốt các mốc không được đọc.

Có thể đọc lại đúng phiếu với cùng bộ lọc, không lưu thêm. Khi ghi nhận sai lệch, giữ mã thử, giờ, các giá trị và màn hình đã đọc; bỏ tên, số điện thoại và định danh không cần thiết. **Cache** (bộ nhớ đệm, giữ dữ liệu để dùng tiếp) hoặc cập nhật danh sách chậm là những khả năng, không phải nguyên nhân đã xác định. Nếu chưa biết khi nào hai nơi phải khớp, ghi chênh lệch và hỏi thời hạn thay vì tự đặt ngưỡng.

## Tài liệu tham khảo

- [MDN: CRUD](https://developer.mozilla.org/en-US/docs/Glossary/CRUD)
- [MDN: Bộ nhớ đệm HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
