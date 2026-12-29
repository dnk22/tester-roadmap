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

Vai trò cho biết một người đóng góp gì. Quyền chốt một thay đổi đến từ cách nhóm phân công, không tự đi kèm chức danh. Một người có thể kiêm nhiều vai.

- **Product Manager** (người quản lý sản phẩm) tìm hiểu nhu cầu và hướng cải thiện sản phẩm. Ví dụ, so phỏng vấn với dữ liệu bỏ giỏ để xem khách có thiếu thông tin về phí giao hàng.
- **Product Owner** (PO, người chịu trách nhiệm về giá trị sản phẩm trong Scrum) quản lý hiệu quả **Product Backlog** (danh sách việc của sản phẩm được sắp thứ tự). Khi hai đề xuất cạnh tranh, PO cân nhắc hiện phí trước khi đổi giao diện theo mục tiêu sản phẩm.
- **Project Manager** (người quản lý dự án), nếu có, điều phối phạm vi, lịch, nguồn lực và các việc phụ thuộc. Nếu đối tác giao hàng dời lịch, người điều phối xem việc nào bị ảnh hưởng. Chữ “PM” có thể chỉ một trong hai chức danh Manager.

Trong Scrum còn có **Scrum Master** (người giúp nhóm áp dụng Scrum và gỡ vướng) và **Developers** (những người trực tiếp tạo **Increment**, phần tăng thêm của sản phẩm dùng được). Developers không chỉ là người viết mã; hai chức danh Manager không do Scrum quy định. Ưu tiên công việc và điều phối lịch đều khác với quyền chốt biểu phí.

**Quality Assurance** (QA, bảo đảm chất lượng) còn cải thiện cách làm để ngăn sai sót. Người mang chức danh QA có thể kiêm kiểm thử, nhưng chất lượng vẫn là việc chung của nhóm.

## Bốn tình huống Giao nhanh

1. Tài liệu chưa nói có Giao nhanh ngoài khu A hay không và tính phí thế nào.
2. Hai lựa chọn giao trông giống nhau. Có ảnh bản thử và mẫu đã thống nhất, nhưng chưa biết bản thử có lệch mẫu không.
3. G12 chưa có ở nơi thử; chưa thể quan sát hành vi ở bản này.
4. Trong G12, ở khu A, chọn Giao nhanh. Biểu phí ghi 35.000 ₫, màn hình hiện 25.000 ₫.

### Người có thể giúp và giới hạn

1. **Business Analyst** (BA, người phân tích nghiệp vụ) đọc tài liệu cùng bạn để tìm quy tắc vùng. Nếu chưa có quy tắc, người có quyền về chính sách chốt phí hoặc ngoại lệ.
2. **UI/UX Designer** (người thiết kế cách sử dụng và giao diện) làm rõ dấu hiệu phân biệt bằng ảnh và mẫu. Nếu hai bản lệch nhau, gửi chỗ khác cho **Developer** (người phát triển phần mềm) kiểm tra.
3. Báo đầu mối môi trường hoặc **DevOps Engineer** (người hỗ trợ đưa phần mềm vào môi trường chạy ổn định) bản cần thử, nơi thử và bản hiện có nếu biết. Scrum Master có thể hỗ trợ gỡ vướng phối hợp.
4. **Tester** (người kiểm thử) gửi Developer bản G12, khu A, thao tác và hai số tiền: mong 35.000 ₫, thấy 25.000 ₫. Có bằng chứng phí không khớp, chưa biết nguyên nhân nằm ở giao diện hay phần xử lý.

## Từ Giao nhanh sang đặt lịch

Phòng khám có thể mua cổng đặt lịch, còn lễ tân và bệnh nhân trực tiếp dùng. Bộ phận xếp lịch cũng là **Stakeholder** (bên liên quan hoặc chịu ảnh hưởng); một người có thể thuộc nhiều nhóm. Đề nghị thêm nút đổi ca là phản hồi, chưa phải phê duyệt đổi phạm vi.

Nếu bản thử không cho đổi lịch trong 24 giờ tới mà tài liệu chưa nêu giới hạn, hỏi BA để tìm căn cứ và người có quyền về chính sách đổi lịch. Khi quy tắc đã rõ nhưng biểu tượng dễ nhầm với nút hủy, hỏi Designer; khi chưa có bản chạy, hỏi đầu mối môi trường.

## Tài liệu tham khảo

- [Scrum Guide 2020: Trách nhiệm và Definition of Done](https://scrumguides.org/scrum-guide.html)
- [IIBA: Phân tích nghiệp vụ, nhu cầu và bên liên quan](https://www.iiba.org/knowledgehub/the-business-analysis-standard/2-understanding-business-analysis/2-1-defining-business-analysis/)
- [ISTQB CTFL v4.0.1: Kiểm thử và bảo đảm chất lượng](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
