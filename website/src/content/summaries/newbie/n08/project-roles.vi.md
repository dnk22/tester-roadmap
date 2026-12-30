---
lessonId: "newbie-n08-project-roles"
domainId: "newbie"
moduleId: "newbie-n08"
slug: "project-roles"
title: "Vai trò trong dự án phần mềm"
locale: "vi"
version: 1
---

## Vai trò và thẩm quyền

Vai trò cho biết một người đóng góp gì. Một người có thể kiêm nhiều vai trò, nhưng chỉ được chốt thay đổi trong phạm vi nhóm giao.

- **Product Manager** (người quản lý sản phẩm) tìm hiểu nhu cầu và hướng cải thiện sản phẩm. Ví dụ, so phỏng vấn với dữ liệu bỏ giỏ để xem khách có thiếu thông tin về phí giao hàng.
- **Product Owner** (PO, người chịu trách nhiệm về giá trị sản phẩm trong Scrum) quản lý hiệu quả **Product Backlog** (danh sách việc của sản phẩm được sắp thứ tự). Khi hai đề xuất cạnh tranh, PO cân nhắc hiện phí trước khi đổi giao diện theo mục tiêu sản phẩm.
- **Project Manager** (người quản lý dự án), nếu có, điều phối phạm vi, lịch, nguồn lực và các việc phụ thuộc. Nếu đối tác giao hàng dời lịch, người điều phối xem việc nào bị ảnh hưởng. Chữ “PM” có thể chỉ một trong hai chức danh Manager.

Scrum quy định các trách nhiệm Product Owner, **Scrum Master** (người giúp nhóm áp dụng Scrum và gỡ vướng) và **Developers** (những người trực tiếp tạo phần tăng thêm của sản phẩm). Phần tăng thêm đó gọi là **Increment** (phần kết quả tích hợp và dùng được). Developers không chỉ là người viết mã. Scrum không yêu cầu hai chức danh Manager trên, và Scrum Master không mặc nhiên phân việc cho từng người. Ưu tiên công việc và điều phối lịch đều khác với quyền chốt biểu phí.

**Quality Assurance** (QA, bảo đảm chất lượng) còn cải thiện cách làm để ngăn sai sót. Người mang chức danh QA có thể kiêm kiểm thử, nhưng chất lượng vẫn là việc chung của nhóm.

## Phối hợp trong tính năng Giao nhanh

**Tester** (người kiểm thử) ghi điều kiện thử, kết quả mong đợi và kết quả thực tế để **Developer** (người phát triển phần mềm) có thể kiểm tra bản chạy. Ví dụ, trong G12, ở khu A, khi chọn Giao nhanh, quy tắc ghi phí 35.000 ₫ nhưng màn hình hiện 25.000 ₫. Hai số chỉ ra phí không khớp, chưa cho biết nguyên nhân ở **Frontend** (phần người dùng tương tác), **Backend** (phần xử lý phía sau) hay chỗ khác.

**Business Analyst** (BA, người phân tích nghiệp vụ) cùng Tester đọc tài liệu để làm rõ điều kiện giao và cách tính phí. Nếu tài liệu chưa nêu có giao đến một khu vực hay không, người có quyền về chính sách mới chốt phí hoặc ngoại lệ.

**DevOps Engineer** (người hỗ trợ phối hợp phát triển và vận hành) có thể phối hợp tạo bản, đưa bản vào nơi thử và giữ môi trường ổn định theo phân công. Khi cần kiểm tra một bản như G12, báo đầu mối môi trường bản cần, nơi thử và bản hiện có nếu biết. Nếu chưa có bản yêu cầu ở nơi thử, chưa thể quan sát hành vi ở bản đó. Scrum Master có thể giúp gỡ vướng phối hợp.

**UI/UX Designer** (người thiết kế cách sử dụng và giao diện) giúp làm rõ dấu hiệu để khách phân biệt hai cách giao. So ảnh bản thử với mẫu đã chốt để biết giao diện có thể hiện đúng thiết kế không. Nếu thấy chỗ lệch, gửi chỗ đó cho Developer kiểm tra.

## Từ Giao nhanh sang đặt lịch

Phòng khám có thể mua cổng đặt lịch, còn lễ tân và bệnh nhân trực tiếp dùng. Bộ phận xếp lịch cũng là **Stakeholder** (bên liên quan hoặc chịu ảnh hưởng); một người có thể thuộc nhiều nhóm. Đề nghị thêm nút đổi ca là phản hồi, chưa phải phê duyệt đổi phạm vi.

Nếu bản thử không cho đổi lịch trong 24 giờ tới mà tài liệu chưa nêu giới hạn, nhờ BA tìm quy tắc rồi hỏi người có quyền về chính sách đổi lịch. Nếu quy tắc đã rõ nhưng biểu tượng dễ nhầm với nút hủy, hỏi Designer. Khi chưa có bản chạy để thử, hỏi đầu mối môi trường.

## Tài liệu tham khảo

- [Scrum Guide 2020: Trách nhiệm và Definition of Done](https://scrumguides.org/scrum-guide.html)
- [IIBA: Phân tích nghiệp vụ, nhu cầu và bên liên quan](https://www.iiba.org/knowledgehub/the-business-analysis-standard/2-understanding-business-analysis/2-1-defining-business-analysis/)
- [ISTQB CTFL v4.0.1: Kiểm thử và bảo đảm chất lượng](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
