---
lessonId: "newbie-n08-work-organization"
domainId: "newbie"
moduleId: "newbie-n08"
slug: "work-organization"
title: "Tổ chức và quản lý công việc"
locale: "vi"
version: 1
---

## Bản đồ phiếu và quan hệ

Ticket/issue là phiếu. **Epic** gom việc của sáng kiến lớn; **Feature** là khả năng sản phẩm; **Story** nêu giá trị người dùng cần. **Task** là việc cụ thể, **Subtask** chia nhỏ Task. **Bug** ghi vấn đề cần xác minh, chưa chỉ ra nguyên nhân. Phân cấp tùy đội và công cụ.

| Loại quan hệ                    | Ca bán hàng giả lập                                                                       |
| ------------------------------- | ----------------------------------------------------------------------------------------- |
| Cha chứa con                    | Epic SHOP-1 có hai Feature: F10 Giỏ, F20 Thanh toán.                                      |
| Cha chứa con                    | F10 có Story GI-12 gồm Task T11/T12; T11 có Subtask T11a. F20 có Story PAY-20 (dùng thẻ). |
| Liên quan, không phải phiếu con | BUG-27 liên quan GI-12/AC2.                                                               |
| Phụ thuộc đang chặn             | SB-3 chặn phần thử thẻ của PAY-20, không chặn giỏ.                                        |

Có môi trường thử thẻ: còn phụ thuộc, không còn bị chặn.

## Phiếu BUG-27: tăng A, tổng không đổi

GI-12/R1, AC2, B14: từ A = 1, B = 1, thêm 1 A. Mong A = 2, B = 1, tổng 105.000 ₫; lượng đúng nhưng hiện 65.000 ₫. **To Do**, ưu tiên cao. **Reporter** Mai báo bối cảnh; **Assignee** Huy theo dõi theo phân công, không hàm ý có lỗi. Giữ bản, dữ liệu và kết quả để thử lại khi có bản sửa. Chưa biết nguyên nhân.

## Đọc bảng, không đoán kết quả

Backlog chứa cả việc chưa chọn. Nhóm có thể dùng To Do, In Progress, In Review, Testing, Done; có thể mở lại hoặc đánh dấu Blocked. T11 Done chưa chứng minh đã thử AC2, chấp nhận GI-12 hay phát hành. Muốn kết luận AC2, tìm bản thử và kết quả đúng dữ liệu của lượt kiểm tra.

## Mức ảnh hưởng và ưu tiên

**Severity** trả lời “ảnh hưởng lớn đến đâu”; **Priority** trả lời “xử lý việc nào trước lúc này”. Chúng không nhất thiết đi cùng nhau:

| Điều quan sát                                      | Cách cân nhắc                                                                                                          |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Nhãn khó hiểu trên màn sắp dùng                    | Ảnh hưởng có thể nhỏ, nhưng sửa sớm để tránh nhầm khi mở.                                                              |
| Chức năng đặt định kỳ còn tắt có thể tạo trùng đơn | Ảnh hưởng lớn nếu mở. Có thể xử lý lỗi đang chặn đặt hàng trước, nhưng phải sửa và thử lại trước khi mở chức năng này. |

Đổi ngày phát hành hoặc phạm vi người dùng có thể đổi thứ tự xử lý, không tự làm lỗi bớt nghiêm trọng. Đây là cách đọc bối cảnh, không phải bảng xếp hạng cố định.

## Tài liệu tham khảo

[Atlassian: Loại và quan hệ của phiếu công việc](https://www.atlassian.com/software/jira/guides/issues/overview) · [Atlassian: Cấu hình phân cấp loại phiếu](https://support.atlassian.com/jira-cloud-administration/docs/configure-the-issue-type-hierarchy/)
