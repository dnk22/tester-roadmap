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

| Loại quan hệ                    | Ca bán hàng giả lập                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| Cha chứa con                    | Epic SHOP-1 có F10 Giỏ và F20 Thanh toán (hai Feature).                                     |
| Cha chứa con                    | F10 có Story GI-12, với Task T11, T12. T11 có Subtask T11a. F20 có Story PAY-20 (dùng thẻ). |
| Liên quan, không phải phiếu con | BUG-27 liên quan GI-12/AC2.                                                                 |
| Phụ thuộc đang chặn             | SB-3 chặn phần thử thẻ của PAY-20, không chặn giỏ.                                          |

Ticket/issue là tên chung, chưa hẳn là lỗi. Không áp cây này cho mọi đội. Khi môi trường thử thẻ đã sẵn, PAY-20 còn phụ thuộc nhưng không bị chặn.

## Phiếu BUG-27: tăng A, tổng tiền hàng không đổi

GI-12/R1, AC2, B14: từ A = 1, B = 1, thêm 1 A. Mong A = 2, B = 1, tổng 105.000 ₫; lượng đúng nhưng hiện 65.000 ₫. **To Do**, ưu tiên cao; Mai báo, Huy theo dõi. Lưu bản, dữ liệu và kết quả; thử lại cùng dữ liệu khi có bản sửa. Chưa biết nguyên nhân.

## Đọc bảng, không đoán kết quả

Backlog không phải việc đã chọn. **Severity** nói ảnh hưởng; **Priority** nói thứ tự xử lý. Ví dụ: To Do, In Progress, In Review, Testing, Done; có thể mở lại hoặc gắn Blocked. T11 Done không chứng minh đã thử AC2, chấp nhận GI-12 hay phát hành.

## Tài liệu tham khảo

- [Atlassian: Loại và quan hệ của phiếu công việc](https://www.atlassian.com/software/jira/guides/issues/overview)
- [Atlassian: Cấu hình phân cấp loại phiếu](https://support.atlassian.com/jira-cloud-administration/docs/configure-the-issue-type-hierarchy/)
