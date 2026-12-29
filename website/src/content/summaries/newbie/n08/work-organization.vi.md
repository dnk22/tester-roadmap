---
lessonId: "newbie-n08-work-organization"
domainId: "newbie"
moduleId: "newbie-n08"
slug: "work-organization"
title: "Tổ chức và quản lý công việc"
locale: "vi"
version: 1
---

## Mục công việc và cách đọc liên kết

**Work Item** là mục công việc được ghi lại để theo dõi, còn gọi là **Ticket** hay **Issue**. **Bug** ghi vấn đề được báo chứ chưa chỉ ra nguyên nhân. Quan hệ cha–con cho biết phạm vi, không quy định thứ tự làm.

| Nhánh           | Phạm vi trong ví dụ bán hàng                                                                                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Epic** SHOP-1 | Sáng kiến mua hàng trực tuyến, gồm hai **Feature** (khả năng sản phẩm): F10 Giỏ hàng và F20 Thanh toán.                                                                                              |
| F10             | Chứa **Story** GI-12 (người mua cần thêm nhiều mã vào giỏ). GI-12 gồm hai **Task** (việc cụ thể): T11 ô nhập số lượng và T12 dữ liệu giá, tồn kho. T11 có **Subtask** (việc nhỏ) T11a để chỉnh nhãn. |
| F20             | Chứa Story PAY-20 (thanh toán bằng thẻ).                                                                                                                                                             |

Ngoài cây, **BUG-27 liên quan GI-12/AC2** (tiêu chí chấp nhận AC2), không phải con T11. **SB-3 chặn phần thử thẻ của PAY-20**. Jira thường có Epic, nhóm Story/Task/Bug và Subtask nhưng có thể cấu hình khác; Feature không phải tầng bắt buộc.

## Đọc bảng công việc

Đổi ngôn ngữ còn trong **Backlog** (danh sách việc có thể cần làm); GI-12 và PAY-20 đã được chọn. **Reporter** ghi nhận việc, **Assignee** phụ trách. Hai vai trò có thể do cùng người đảm nhiệm.

| Phiếu · Trạng thái · Ưu tiên | Người báo / Phụ trách         | Dữ kiện hoặc phạm vi                             |
| ---------------------------- | ----------------------------- | ------------------------------------------------ |
| GI-12 · In Progress · cao    | Minh / nhóm Giỏ (đầu mối Lan) | AC2 tính lại tổng; liên quan BUG-27.             |
| T11 · Done · thường          | Lan / Huy                     | Chỉ giao diện nhập số lượng.                     |
| BUG-27 · To Do · cao         | Mai (Tester) / Huy            | B14 thêm A lần hai: vẫn 65.000 ₫; GI-12/AC2.     |
| PAY-20 · Blocked · cao       | Lan / Bình                    | Chờ môi trường từ SB-3; chưa thử thẻ.            |
| SB-3 · In Progress · cao     | Bình / đầu mối môi trường     | Khôi phục môi trường thử thẻ, báo khi dùng được. |

**To Do** là chưa bắt đầu, **In Progress** là đang làm, **Done** là hoàn tất theo quy trình nhóm. Có thể dùng thêm **In Review** (đang xem xét), **Testing** (đang kiểm tra) hoặc mở lại khi kiểm tra không đạt; **Blocked** có thể là cờ hoặc trạng thái. T11 Done không chứng minh AC2 đã được thử, GI-12 được chấp nhận hoặc đã phát hành.

## Đọc bằng chứng và điều kiện

**BUG-27 · GI-12/R1, AC2 · B14:** Từ A = 1, B = 1, tổng 65.000 ₫, thêm 1 A trên dòng hiện có. Mong A = 2, B = 1, tổng 105.000 ₫; thực tế số lượng đúng, tổng vẫn 65.000 ₫. Mai giữ bản, dữ liệu và AC2; Huy điều tra, báo khi có bản sửa để Mai thử lại cùng điều kiện. Phân công không chỉ ra nguyên nhân.

**Dependency** là sự phụ thuộc vào điều kiện hoặc kết quả của việc khác. **Blocker** là vướng mắc đang ngăn bước dự định. PAY-20 có thẻ mẫu nhưng ca thử phải chờ môi trường. Khi SB-3 báo khôi phục, quan hệ vẫn còn: xác nhận dùng được rồi thử, không ghi đạt ngay. Ca giỏ hàng độc lập có thể tiếp tục. Với email nhắc lịch, mẫu đã duyệt vẫn đọc được khi máy chủ giả lập dừng; phần thử gửi phải chờ đầu mối môi trường.

## Mức ảnh hưởng và mức ưu tiên

**Severity** hỏi ảnh hưởng đến ai, đến đâu. **Priority** hỏi việc nào cần xử lý trước. Nhãn khó hiểu có cách làm khác nhưng có thể sửa sớm nếu đội hỗ trợ sắp dùng. Việc trùng đơn định kỳ ảnh hưởng lớn nếu bật; tính năng còn tắt với khách, nên có thể xếp sau lỗi đang chặn đặt hàng nhưng phải sửa và thử lại trước khi bật. Hai mức không có công thức quy đổi cố định.

## Tài liệu tham khảo

[Atlassian: Loại và quan hệ của phiếu công việc](https://www.atlassian.com/software/jira/guides/issues/overview) · [Atlassian: Cấu hình phân cấp loại phiếu](https://support.atlassian.com/jira-cloud-administration/docs/configure-the-issue-type-hierarchy/)
