---
lessonId: "foundation-f03-review-process-roles"
domainId: "foundation"
moduleId: "foundation-f03"
slug: "review-process-roles"
title: "Quy trình và vai trò trong Review"
locale: "vi"
version: 1
---

**Review (rà soát)** là xem xét một sản phẩm công việc, chẳng hạn tài liệu yêu cầu. Đọc luồng rà soát bằng câu hỏi: **đã có bằng chứng gì, ai nhận tiếp và còn thiếu gì?** Một cuộc họp kết thúc không có nghĩa vấn đề đã được sửa.

## Một mâu thuẫn đi qua năm hoạt động

Project A là **tài liệu đăng nhập giả lập**. Bản R0 viết: **R05** “Tài khoản bị khóa không được truy cập hệ thống.” **R06** “Người dùng nhập đúng thông tin đăng nhập luôn được chuyển đến trang Tổng quan.” Với tài khoản **bị khóa nhưng nhập đúng**, hai câu yêu cầu hai kết quả không tương thích. Đây là một phát hiện trên tài liệu liên kết hai điều khoản, không phải hai lỗi chạy phần mềm.

1. **Lập kế hoạch:** chọn bản R0, mục tiêu kiểm tra tính nhất quán, phạm vi, căn cứ/chuẩn áp dụng, tiêu chí kết thúc và người, thời gian, công sức. Đầu ra là kế hoạch đủ rõ để chuẩn bị; không tự đặt chính sách khóa tài khoản.
2. **Khởi động:** dùng kế hoạch để cấp quyền đọc đúng bản, chia sẻ điều kiện cần xem và phân công. Đầu ra là nhóm biết mình xem gì, ở bản nào và ghi ở đâu.
3. **Rà soát cá nhân:** đọc và so sánh theo tiêu chí, có thể bằng checklist hoặc tình huống. Đầu ra là vị trí, điểm bất thường, câu hỏi hay đề xuất. Với R05/R06, trích cả hai và nêu điều kiện chung; phân tích điểm bất thường thay vì mặc định mọi ghi nhận là lỗi.
4. **Trao đổi và phân tích:** gộp ghi nhận trùng, đánh giá chất lượng phần đã xem, ghi tình trạng, quyết định, người làm và việc theo dõi. Trong ví dụ, đầu mối có thẩm quyền xác nhận: tài khoản khóa vẫn không truy cập khi nhập đúng; chỉ tài khoản hoạt động và nhập đúng mới chuyển trang. Nếu chưa chốt, giữ mở, hỏi đúng người rồi quay lại phân tích.
5. **Sửa và báo cáo:** theo dõi lỗi đã xác nhận và việc sửa. Tác giả cập nhật cả cặp; người kiểm lại đối chiếu đúng bản sửa với hướng đã ghi, kiểm tiêu chí kết thúc, báo kết quả và phần còn mở. Chỉ ghi đã xác minh khi câu chữ thực tế khớp với quyết định.

Đây là mô hình chung, không phải năm cuộc họp. Có thể chia tài liệu lớn và lặp lại việc rà soát; giữ phần phụ thuộc như R05/R06 cùng lát để thấy quan hệ. Mức chính thức tùy mục tiêu và bối cảnh.

## Phân vai theo việc, không theo số người

| Vai trò                                | Việc chính                                          |
| -------------------------------------- | --------------------------------------------------- |
| Quản lý (manager)                      | Chọn phần việc, cấp người và thời gian.             |
| Người phụ trách review (review leader) | Thu xếp chung: khi nào, bằng cách nào, ai tham gia. |
| Điều phối viên (moderator)             | Giúp buổi trao đổi an toàn, tập trung và có ích.    |
| Người rà soát (reviewer)               | Xem xét vật chứng và kiểm lại khi được giao.        |
| Người ghi biên bản (scribe)            | Gom ghi nhận, lưu quyết định và hành động.          |
| Tác giả (author)                       | Tạo và sửa tài liệu.                                |

Một người có thể kiêm vai được phép. Người ghi biên bản lưu quyết định, không mặc nhiên có quyền chốt nghiệp vụ. Người phụ trách tổ chức khác người điều phối cuộc trao đổi. Đầu mối nghiệp vụ xác nhận hướng theo thẩm quyền thực tế của dự án.

## Chọn việc theo phần còn thiếu

| Hiện có                          | Việc kế tiếp                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------- |
| Có mâu thuẫn, chưa có quyết định | Ghi còn mở; chuyển cặp R05/R06 và điều kiện chung để hỏi người có quyền chốt.   |
| Có quyết định, vẫn là R0         | Theo dõi tác giả sửa **cả cặp**, ghi bản cần kiểm.                              |
| Có lời báo sửa, chưa đối chiếu   | Đọc đúng bản sửa, so cả hai câu với quyết định. Nếu chưa khớp, yêu cầu sửa lại. |

Chỉ khi đối chiếu thành công mới kết luận về **phạm vi tài liệu đã kiểm**. Kết quả đó không chứng minh ứng dụng chạy đúng, tài liệu đã hoàn chỉnh hay có quyền phát hành.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §§3.2.2–3.2.3](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=35): các hoạt động và trách nhiệm chính trong review.
- [IREB CPRE Foundation Level Syllabus v3.3.0, §§4.3–4.4](https://hub.ireb.org/media/pages/resources/cpre-foundation-level-syllabus/9c084b1cfd-1787039954/cpre_foundationlevel_syllabus_en_v.3.3.0.pdf#page=34): làm rõ xung đột và đối chiếu lại yêu cầu.
