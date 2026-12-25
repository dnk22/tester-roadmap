---
lessonId: "foundation-f03-effective-reviews-follow-up"
domainId: "foundation"
moduleId: "foundation-f03"
slug: "effective-reviews-follow-up"
title: "Review hiệu quả và theo dõi kết quả"
locale: "vi"
version: 1
---

Kết quả của **review** (rà soát) có ích khi người khác biết tài liệu cần sửa gì, điều nào đã được kiểm lại và câu hỏi nào vẫn cần quyết định. Một tin nhắn “đã sửa” hoặc một con số đếm phát hiện không thay cho những bằng chứng đó.

## Tạo điều kiện để rà soát có ích

- **Mục tiêu rõ, tiêu chí kết thúc kiểm được.** Ví dụ, làm rõ khoảng chờ thư và loại bỏ hai kỳ vọng trái nhau trong tài liệu. Kiểm xem câu chữ đã đủ mốc và điều kiện chưa, thay vì đếm phát hiện để đánh giá người tham gia.
- **Chọn loại review phù hợp** với mục tiêu, tài liệu, người tham gia và bối cảnh. **Chia tài liệu thành phần vừa sức**, nhưng giữ các điều khoản phụ thuộc cạnh nhau để còn thấy mâu thuẫn.
- **Cho đủ thời gian chuẩn bị.** Gửi đúng phiên bản và phạm vi trước khi trao đổi. **Quản lý hỗ trợ** bằng cách bố trí người và thời gian. **Hướng dẫn theo vai trò**, chẳng hạn người ghi biên bản phân biệt điều đã thấy với điều đã quyết định. **Điều phối cuộc họp hiệu quả** khi có họp, để nhóm nghe các cách hiểu khác nhau và biết câu nào phải hỏi tiếp.
- **Gửi kết quả và phản hồi cho cả tác giả lẫn các bên liên quan** (_stakeholders_). Tác giả cần đúng chỗ và hướng sửa; người phụ trách quyết định và nhóm phụ thuộc cần biết điều đã chốt, tác động có thể có và câu hỏi còn mở. **Tạo văn hóa học hỏi, cải tiến:** chỉ rõ câu chữ, điều kiện và việc tiếp theo, không quy lỗi cá nhân. Phản hồi như vậy giúp cải thiện cả tài liệu lẫn cách làm việc.

## Kiểm câu chữ trước khi đổi trạng thái

Project A là tài liệu xác thực giả lập. R0 và R1 là hai phiên bản tài liệu; R04 là mã điều khoản về thư khôi phục mật khẩu. Không có hệ thống đã chạy trong ví dụ.

| Vật chứng           | R04 trong ví dụ                                                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| R0                  | “Khi yêu cầu khôi phục mật khẩu, người dùng nhận được email nhanh chóng.”                                                          |
| Quyết định mô phỏng | Xác định từ lúc bấm gửi đến khi thư xuất hiện trong hộp thư mô phỏng; giới hạn không quá 60 giây, kể cả đúng 60.                   |
| R1                  | “Trong tình huống mô phỏng, thư đến hộp thư mô phỏng không quá 60 giây kể từ lúc bấm gửi đến lúc thư xuất hiện (tính cả 60 giây).” |

Khi chỉ có lời tác giả báo đã sửa theo quyết định, người rà soát ghi **đã báo sửa, chờ xác minh**. Khi đọc đúng R1, người rà soát tìm cả mốc bắt đầu, mốc kết thúc và giới hạn. Ba phần cùng khớp thì ghi **đã xác minh trên tài liệu** cho đúng phát hiện về khoảng chờ. Chỉ thấy số 60 trong một trích đoạn chưa đủ để kết luận. Nếu đã đọc bản sửa mà thấy không khớp, ghi điểm còn thiếu và yêu cầu sửa hoặc làm rõ thay vì xác minh.

Một phát hiện **còn mở** khi chưa có quyết định đủ rõ hoặc bản sửa chưa đáp ứng quyết định. R02 vẫn ghi rằng chính sách mật khẩu chờ người phân tích nghiệp vụ (BA) hoặc người phụ trách sản phẩm (PO) có quyền chốt xác nhận; có dòng chữ trong R1 không đồng nghĩa đã có quy tắc để đối chiếu.

Có lúc phải so hai câu cùng lúc. R0 cấm tài khoản khóa truy cập ở R05, nhưng R06 nói cứ nhập đúng thông tin thì luôn chuyển Tổng quan. Với tài khoản khóa và thông tin đúng, hai kỳ vọng xung đột. Sau quyết định làm rõ, R1 nói tài khoản khóa không truy cập kể cả nhập đúng, và chỉ tài khoản đang hoạt động, nhập đúng, mới chuyển Tổng quan. Đọc cả hai để xác minh **một phát hiện liên kết R05/R06** trên R1; không đóng thành hai lỗi riêng hoặc bỏ qua một câu.

## Bàn giao cho bước phân tích tiếp theo

| Phần bàn giao · Project A R1 | Dấu vết và người/việc tiếp theo                                                                                                                                                                                                                                 |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Đã làm rõ**                | Cho người phân tích ở F04: R04 chỉ trong mô phỏng, theo mốc và giới hạn ở trên; R05/R06 gửi cùng quyết định vì là một phát hiện; R03 chỉ ca thiếu email khi đăng nhập: giữ biểu mẫu, hiện “Nhập email” dưới ô email. Dẫn các câu R1 và quyết định đã đối chiếu. |
| **Câu hỏi mở**               | Tester ghi và chuyển R02 hỏi tiêu chí mật khẩu; với R03, hỏi những trường hợp đầu vào không hợp lệ khác cần phản hồi gì. Chuyển đúng đầu mối có quyền quyết định, theo dõi bản cập nhật rồi đối chiếu lại.                                                      |

R01 không đổi, chỉ là ngữ cảnh. Đừng dùng cách xử lý thiếu email thay cho mọi trường hợp đầu vào khác. Bàn giao để phân tích phần đủ rõ, không biến câu hỏi mở thành kết quả mong đợi. Khớp trên tài liệu **không** chứng minh hành vi chạy, không xác nhận toàn bộ R1 sẵn sàng và không cho phép phát hành.

**Cách nhớ:** Ghi đúng đối tượng, phiên bản và điều kiện; so câu chữ với quyết định; chuyển cả phần có căn cứ lẫn phần cần hỏi tiếp.

## Đọc thêm

- [ISTQB CTFL v4.0.1, mục 3.2.2–3.2.5, tr. 35–37](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=35): hoạt động và yếu tố thành công của review.
- [IREB CPRE Foundation Level v3.3.0, mục 3.8, 4.4, 6.3 và 6.6](https://hub.ireb.org/media/pages/resources/cpre-foundation-level-syllabus/9c084b1cfd-1787039954/cpre_foundationlevel_syllabus_en_v.3.3.0.pdf): kiểm yêu cầu, xem lại khi sửa và giữ dấu vết theo phiên bản.
