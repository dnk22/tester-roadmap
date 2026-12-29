---
lessonId: "newbie-n07-scrum-kanban"
domainId: "newbie"
moduleId: "newbie-n07"
slug: "scrum-kanban"
title: "Scrum và Kanban trong dự án phần mềm"
locale: "vi"
version: 2
---

## Scrum nối công việc với mục tiêu và kết quả

Một cửa hàng giả lập muốn khách biết phí giao trước khi đặt đơn. **Scrum** (khung làm việc để phát triển sản phẩm phức tạp) giúp nhóm kiểm tra kết quả và điều chỉnh qua từng **Sprint** (khoảng làm việc cố định, tối đa một tháng). Trong một Sprint, nhóm tập trung vào khu A thay vì cố làm mọi việc trong danh sách.

Scrum gọi ba phần dưới đây là **Artifacts** (những phần giúp cả nhóm nhìn rõ công việc và kết quả).

| Artifact cho thấy gì?                                                                                                                                           | Cam kết đi kèm                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Product Backlog** (danh sách công việc sản phẩm có thứ tự, thay đổi khi nhóm hiểu thêm): hiện phí khu A, hỗ trợ khu B và nhắc khách khi họ chưa chọn khu vực. | **Product Goal** (đích dài hạn của sản phẩm): khách biết rõ phí trước khi đặt. Đây là hướng đi, không phải danh sách mục việc.   |
| **Sprint Backlog** (mục tiêu, việc đã chọn và kế hoạch thực hiện): nhóm chọn hiện phí A và làm lời nhắc; kế hoạch có thể thay đổi.                              | **Sprint Goal** (mục tiêu của Sprint): khách khu A biết phí trước khi đặt. Đóng hết phiếu chưa đủ để kết luận nhóm đạt mục tiêu. |
| **Increment** (phần kết quả tích hợp dùng được): khách khu A xem được phí trên bản hoạt động cùng luồng giỏ cũ.                                                 | **Definition of Done** (DoD, chuẩn chất lượng chung): kết quả tích hợp phải đạt chuẩn này mới là Increment.                      |

**Product Owner** (PO, người phụ trách giá trị sản phẩm) chịu trách nhiệm tối đa hóa giá trị mà nhóm tạo ra cho sản phẩm và quản lý Product Backlog hiệu quả, bao gồm việc sắp thứ tự ưu tiên. **Developers** (những người cùng tạo Increment, có thể gồm tester) lập và điều chỉnh kế hoạch. **Scrum Master** (người giúp nhóm áp dụng Scrum hiệu quả) không phải người giao việc hằng ngày.

## Kiểm tra việc gì, vào lúc nào?

1. **Sprint Planning** mở Sprint: vì sao Sprint có giá trị, làm gì và dự kiến làm thế nào.
2. **Daily Scrum** lặp vào mỗi ngày làm việc: Developers xem tiến độ so với Sprint Goal để điều chỉnh kế hoạch.
3. **Sprint Review** gần cuối: nhóm Scrum cùng các bên liên quan xem kết quả và bàn điều cần thích ứng.
4. **Sprint Retrospective** kết Sprint: nhóm chọn cách cải thiện việc phối hợp và chất lượng.

Increment đạt DoD có thể được phát hành trước Review nếu chính sách cho phép. Một mục còn dở không trở thành Increment chỉ vì nhóm trình diễn được một phần của nó.

**Acceptance Criteria** (điều kiện để chấp nhận yêu cầu cụ thể) trong ví dụ là khu A thấy đúng 25.000 ₫ trước khi đặt, còn chưa chọn khu vực thì thấy “Chọn khu vực để xem phí”. **DoD** của sản phẩm bao quát hơn: nhóm đã kiểm chứng yêu cầu liên quan, đạt các kiểm tra hồi quy (kiểm tra lại hành vi cũ có thể bị ảnh hưởng, như luồng giỏ cũ) và xác nhận bản tích hợp đạt chất lượng đã thống nhất. Một màn hình đúng phí hay một phiếu đã đóng không thay được các kiểm tra đó.

## Kanban quản lý việc từ lúc bắt đầu đến lúc hoàn tất

**Kanban** (phương pháp quản lý và cải thiện luồng công việc) kết hợp việc nhìn luồng, xử lý việc đang dở và điều chỉnh cách làm. Bảng chỉ là phương tiện để nhìn. Để đếm **Work in Progress** (WIP, việc đã bắt đầu nhưng chưa hoàn tất), nhóm cần xác định rõ điểm bắt đầu và điểm kết thúc. Với cửa hàng trong ví dụ, việc vào luồng khi nhóm bắt tay làm, ra khi đạt điều kiện hoàn tất, và cả luồng có giới hạn WIP là 2.

Lúc **10:00**, P13 (hỗ trợ khu B) chưa bắt đầu và vẫn nằm trong Product Backlog, không trực tiếp phục vụ mục tiêu cho khu A. Trong phần việc đã khởi động, P11 (tính phí A) bị chặn vì thiếu dữ liệu phí mẫu; P12 (lời nhắc khi chưa chọn khu vực) đã có màn hình mẫu nhưng chưa có kết quả thử trên bản chạy. P10 (sửa chữ ở tiêu đề giỏ) đã đáp ứng điều kiện hoàn tất.

**Đọc kết quả của mốc 10:00.** Hai việc còn chiếm chỗ là P11 và P12: việc bị chặn vẫn chưa ra khỏi luồng. Vì cả hai chỗ đều đã có việc, nhóm có thể bổ sung dữ liệu thử để gỡ chặn P11 hoặc hoàn tất việc đang làm theo điều kiện của luồng, thay vì mở thêm việc khu B. Để đánh giá mục tiêu cho khu A, nhóm cần thử mức phí trước khi đặt trên bản tích hợp và có kết quả kiểm tra phù hợp với DoD. Mốc 10:00 giúp nhóm chọn việc cần chú ý trước; muốn biết chỗ nào thường tắc, cần quan sát thêm. Nhóm có thể dùng cách quản lý luồng này mà vẫn giữ mục tiêu và nhịp Sprint.

## Tài liệu tham khảo

- [Scrum Guide 2020: Sự kiện, hiện vật và cam kết](https://scrumguides.org/scrum-guide.html)
- [The Kanban Guide, ấn bản tháng 5/2025](https://kanbanguides.org/the-kanban-guide/2025.5/)
