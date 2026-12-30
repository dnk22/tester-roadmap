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

**Work Item** (mục công việc được ghi lại để theo dõi) có thể là việc cần làm hoặc vấn đề. Một số công cụ gọi phiếu là **Ticket** hay **Issue**, không chỉ dùng cho lỗi. **Bug** (phiếu ghi vấn đề được báo) chưa cho biết nguyên nhân.

- **Epic** (sáng kiến lớn) Mua hàng trực tuyến (SHOP-1) gồm hai **Feature** (khả năng của sản phẩm): Giỏ hàng (F10) và Thanh toán (F20).
- Giỏ hàng gồm **Story** (điều người dùng cần làm được) Thêm nhiều mã vào giỏ (GI-12). Story này có hai **Task** (việc cụ thể): Ô nhập số lượng (T11) và Dữ liệu giá và tồn kho (T12). Chỉnh nhãn (T11a) là **Subtask** (việc nhỏ) của riêng T11.
- Thanh toán gồm Story Thanh toán bằng thẻ (PAY-20).

Cha–con nói về phạm vi, không phải thứ tự làm. Ngoài cây, BUG-27 liên quan AC2 (tiêu chí chấp nhận) của GI-12, không phải con của T11. SB-3 chỉ chặn phần thử thẻ của PAY-20.

## Đọc bảng công việc

Đổi ngôn ngữ còn trong **Backlog** (danh sách các việc có thể cần làm); GI-12 và PAY-20 đã được chọn. **Reporter** (người báo) giữ bối cảnh, **Assignee** (người phụ trách) theo dõi việc tiếp theo. Họ có thể là cùng một người. **Priority** là mức ưu tiên xử lý; **Done** là đã hoàn tất theo quy trình nhóm.

| Việc · Trạng thái   | Ưu tiên | Người báo / Phụ trách         |
| ------------------- | ------- | ----------------------------- |
| GI-12 · In Progress | Cao     | Minh / nhóm Giỏ (đầu mối Lan) |
| T11 · Done          | Thường  | Lan / Huy                     |
| BUG-27 · To Do      | Cao     | Mai (Tester) / Huy            |
| PAY-20 · Blocked    | Cao     | Lan / Bình                    |
| SB-3 · In Progress  | Cao     | Bình / đầu mối môi trường     |

### Trạng thái nói được gì?

**To Do** là chưa bắt đầu, **In Progress** là đang làm, Done chỉ nói về việc trên phiếu. T11 Done chỉ xác nhận xong giao diện nhập số lượng, không cho biết AC2 đạt, GI-12 được chấp nhận hay đã phát hành. Nhóm có thể dùng thêm **In Review** (đang xem xét), **Testing** (đang kiểm tra), hoặc mở lại nếu kiểm tra không đạt. **Blocked** (đang bị chặn) có thể là cờ hoặc trạng thái.

Jira mặc định có Epic, nhóm Story/Task/Bug và Subtask; có thể cấu hình khác, không bắt buộc có Feature.

## Đọc bằng chứng và điều kiện

**BUG-27 trên B14:** Giỏ có A = 1, B = 1, tổng 65.000 ₫. Tester thêm 1 A trên dòng hiện có. Theo AC2 của GI-12/R1, kết quả mong đợi là A = 2, B = 1, tổng 105.000 ₫. Trên B14, số lượng đúng nhưng tổng vẫn là 65.000 ₫. Mai giữ dữ liệu và tiêu chí; Huy điều tra và báo khi có bản sửa để Mai kiểm tra lại cùng điều kiện. Tên người phụ trách không chỉ ra nguyên nhân.

**Dependency** (sự phụ thuộc vào dữ liệu hoặc kết quả của phần khác) cho biết ca thử cần gì. **Blocker** (vướng mắc hiện tại) cho biết tại sao ca đó chưa thể chạy. PAY-20 có dữ liệu thẻ mẫu nhưng chưa thử được vì môi trường chưa sẵn sàng. Khi SB-3 báo khôi phục, ca thử vẫn cần môi trường đó. Xác nhận dùng được rồi chạy ca; thông báo không phải kết quả. Ca giỏ hàng độc lập vẫn làm được. Tương tự, mẫu email nhắc lịch đã duyệt vẫn đọc được khi máy chủ giả lập dừng. Phần thử gửi phải chờ đầu mối môi trường xác nhận máy chủ dùng được.

## Mức ảnh hưởng và mức ưu tiên

**Severity** (mức độ ảnh hưởng) cho biết vấn đề ảnh hưởng đến ai, đến đâu. Priority cho biết việc nào cần xử lý trước. Nhãn khó hiểu có cách làm khác nhưng có thể sửa sớm nếu đội hỗ trợ sắp dùng. Việc trùng đơn định kỳ có ảnh hưởng lớn nếu bật; tính năng hiện còn tắt với khách nên có thể xếp sau lỗi đang chặn đặt hàng, nhưng phải sửa và kiểm tra lại trước khi bật. Không có công thức cố định để quy từ mức ảnh hưởng sang mức ưu tiên.

## Tài liệu tham khảo

[Atlassian: Loại và quan hệ của phiếu công việc](https://www.atlassian.com/software/jira/guides/issues/overview) · [Atlassian: Cấu hình phân cấp loại phiếu](https://support.atlassian.com/jira-cloud-administration/docs/configure-the-issue-type-hierarchy/)
