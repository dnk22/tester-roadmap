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

| Phần cần phân biệt    | Trong phiếu mẫu                                                                  |
| --------------------- | -------------------------------------------------------------------------------- |
| **Dữ liệu nguồn**     | Số lượng **2** và đơn giá **25.000 đồng**.                                       |
| **Giá trị tính được** | Lấy `2 × 25000` được giá trị số `50000` đồng, không tính thuế, phí hay giảm giá. |
| **Cách hiển thị**     | **50.000 ₫** là cách viết của cùng giá trị theo đơn vị đồng.                     |

Khi đọc kết quả, hãy kiểm tra tổng có **đúng** quy tắc và màn hình có **đủ** các trường cần thiết không. Sau đó, kiểm tra hai màn hình có **nhất quán** theo thời hạn đã định và thay đổi có **còn** ở lần tải lại hoặc mở lại đã quy định không. Thấy giá trị mới khi mở lại chi tiết chưa cho biết danh sách đã khớp hay dữ liệu được giữ ở đâu.

## Đối chiếu bốn lần đọc của D10

Bạn theo dõi phiếu giả lập D10 sau khi đổi số lượng, không phải đơn D10 trong bài về cơ sở dữ liệu. Đơn giá là **25.000 ₫**, không tính thuế, phí hay giảm giá. Số lượng **và** tổng ở danh sách phải khớp chi tiết trong **tối đa 30 giây từ lúc màn hình báo đã lưu**.

| Mốc                         | Điều quan sát được ở D10                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **10:00:00**, trước khi sửa | Chi tiết và danh sách đều hiện **1 món, 25.000 ₫**.                                                                                        |
| **10:00:05**, báo đã lưu    | Chi tiết hiện **2 món, 50.000 ₫**. Không quan sát danh sách.                                                                               |
| **10:00:15**, sau 10 giây   | Danh sách hiện **1 món, 25.000 ₫**. Không đọc lại chi tiết ở mốc này; lần đọc chi tiết gần nhất lúc 10:00:05 cho thấy **2 món, 50.000 ₫**. |
| **10:00:45**, sau 40 giây   | Khi mở lại đúng D10, chi tiết hiện **2 món, 50.000 ₫**; danh sách hiện **1 món, 25.000 ₫**.                                                |

Tính 30 giây từ lúc báo lưu, bạn được hạn **10:00:35**, nhưng không có lần đọc tại đó. Sau **10 giây**, chưa đến hạn và bạn chưa đọc lại chi tiết, nên chưa thể kết luận vi phạm. Sau **40 giây**, bạn đọc cả hai màn hình và thấy chúng lệch dù đã quá hạn. Lượt đọc này đủ để ghi nhận vi phạm, nhưng không cho biết hai nơi có lệch suốt thời gian trước đó không.

Bạn có thể tìm lại đúng D10 với cùng bộ lọc rồi đối chiếu, không lưu thêm. Ghi mã thử, giờ, giá trị và màn hình bạn đã đọc; bỏ tên, số điện thoại và định danh không cần thiết. Danh sách có thể dùng **Cache** (bộ nhớ đệm, giữ dữ liệu để dùng tiếp) hoặc cập nhật chậm; chỉ nhìn chênh lệch chưa biết nguyên nhân. Nếu chưa biết khi nào hai nơi phải khớp, ghi chênh lệch và hỏi thời hạn thay vì tự đặt ngưỡng.

## Tài liệu tham khảo

- [MDN: CRUD](https://developer.mozilla.org/en-US/docs/Glossary/CRUD)
- [MDN: Bộ nhớ đệm HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
