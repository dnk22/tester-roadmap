---
lessonId: "newbie-n08-work-organization"
domainId: "newbie"
moduleId: "newbie-n08"
slug: "work-organization"
title: "Tổ chức và quản lý công việc"
locale: "vi"
version: 1
---

## Ý nghĩa của phiếu

Ticket/issue là tên gọi chung. Epic gom sáng kiến, Feature là khả năng, Story nói giá trị người dùng, Task/Subtask chia việc, Bug ghi vấn đề để đánh giá. Công cụ và đội có thể phân cấp khác nhau; quan hệ cha/con khác liên kết liên quan hoặc phụ thuộc.

## Đọc bảng mẫu từ dấu vết

SHOP-1 là sáng kiến. F10 (Giỏ) chứa story GI-12; T11 là việc dựng ô số lượng thuộc GI-12. F20 (Thanh toán) chứa story PAY-20. BUG-27 không phải việc con của T11: phiếu lỗi do Mai báo, Huy theo dõi, liên quan GI-12/AC2. B14 tăng A từ 1 lên 2, B giữ 1; tổng vẫn 65.000 ₫ thay vì 105.000 ₫. Phần thử thẻ của PAY-20 bị chặn bởi SB-3 vì nơi thử chưa sẵn. Phụ thuộc có thể đã thỏa và không chặn; blocker là điều đang làm phần việc không tiếp tục được.

## Ai và bằng chứng nào?

Reporter giúp xác nhận bối cảnh, Assignee theo dõi bước xử lý. Priority nói thứ tự/độ ưu tiên theo bối cảnh, severity nói ảnh hưởng. Backlog chứa việc có thể làm; không phải tất cả được chọn. Done trên một phiếu không thay bằng chứng kiểm thử, chấp nhận hoặc phát hành. Giữ công việc giỏ độc lập nếu chỉ phần thanh toán đang bị chặn.

## Tài liệu tham khảo

- [Atlassian: Loại và quan hệ của phiếu công việc](https://www.atlassian.com/software/jira/guides/issues/overview)
- [Atlassian: Cấu hình phân cấp loại phiếu](https://support.atlassian.com/jira-cloud-administration/docs/configure-the-issue-type-hierarchy/)
