---
lessonId: "foundation-f03-requirements-review"
domainId: "foundation"
moduleId: "foundation-f03"
slug: "requirements-review"
title: "Rà soát yêu cầu phần mềm"
locale: "vi"
version: 1
---

Rà soát yêu cầu (requirements review) là đọc một phiên bản yêu cầu cụ thể để tìm chỗ cần làm rõ trước khi dựa vào đó thiết kế hoặc kiểm thử. Không cần chạy phần mềm để xem hai câu có mâu thuẫn; cũng không thể dùng việc đọc tài liệu để kết luận phần mềm đã chạy đúng hay sai.

## Đọc điều kiện và kết quả được yêu cầu

Với mỗi đoạn, tìm trường hợp mà yêu cầu áp dụng và kết quả người dùng hoặc hệ thống cần nhận được. Dùng bốn câu hỏi:

| Cần xem         | Câu hỏi                                                               |
| --------------- | --------------------------------------------------------------------- |
| Rõ              | Người đọc có thể hiểu khác nhau ở cụm từ nào?                         |
| Đủ              | Có thiếu điều kiện, kết quả hoặc tham chiếu cần thiết không?          |
| Nhất quán       | Với cùng điều kiện, các kỳ vọng có thể cùng đúng không?               |
| Kiểm chứng được | Dựa vào dấu hiệu quan sát và tiêu chí nào để quyết định đạt hay chưa? |

Các câu hỏi có thể chồng lên nhau. Một cụm mơ hồ có thể vừa thiếu tiêu chí vừa chưa kiểm chứng được. Tiêu chí không nhất thiết là số: biết nhãn nào phải xuất hiện trong trường hợp nào cũng cho ta căn cứ quan sát. Đối chiếu tài liệu được dẫn trước khi kết luận là thiếu.

## Đối chiếu bản nháp R0 của Dự án A

Đây là bản nháp yêu cầu về đăng nhập, đăng ký và khôi phục mật khẩu trong tình huống mô phỏng, không phải kết quả chạy ứng dụng. R0 là phiên bản; R02, R03, R04, R05 và R06 là các mã điều khoản.

- R02 ghi “mật khẩu phải đủ mạnh” khi đăng ký, nhưng không dẫn tiêu chí đã thống nhất để biết điều kiện chấp nhận. R03 dùng “thông tin không hợp lệ” và “thông báo phù hợp”, nên còn cần hỏi trường hợp nào áp dụng và người dùng cần thấy phản hồi gì.
- R04 ghi “Khi yêu cầu khôi phục mật khẩu, người dùng nhận được email nhanh chóng.” Chưa biết tính chờ từ lúc nào, đến đâu và tối đa bao lâu. Hai người có thể dùng kỳ vọng khác nhau; câu chữ không chứng minh email đến chậm.

**Ví dụ đối chiếu cùng một điều kiện:** tài khoản bị khóa nhưng nhập đúng thông tin đăng nhập.

| Câu trên R0                                                                           | Kỳ vọng theo câu đó       |
| ------------------------------------------------------------------------------------- | ------------------------- |
| R05: “Tài khoản bị khóa không được truy cập hệ thống.”                                | Không truy cập.           |
| R06: “Người dùng nhập đúng thông tin đăng nhập luôn được chuyển đến trang Tổng quan.” | Vẫn chuyển đến Tổng quan. |

**Quan sát** là hai câu chữ và điều kiện chung. **Hệ quả có thể** là người triển khai và người kiểm thử chuẩn bị hai kỳ vọng khác nhau nếu mỗi người dùng một vế. **Lỗi tài liệu đã xác nhận** là một mâu thuẫn: hai vế cùng áp dụng nhưng không thể cùng đúng. R0 chưa quyết định vế nào được ưu tiên, cũng không có bằng chứng ứng dụng xử lý thế nào. Nếu hai yêu cầu chỉ áp dụng ở hai trường hợp khác nhau, không kết luận mâu thuẫn chỉ vì kết quả khác nhau.

Ngoài mơ hồ, bỏ sót, mâu thuẫn và thiếu căn cứ kiểm chứng, hãy để ý sai thông tin và trùng lặp. Đối chiếu nguồn có thẩm quyền trước khi gọi thông tin là sai. Hai bản chép độc lập của cùng quy tắc có thể lệch khi sửa, nhưng một tham chiếu có ích không phải lỗi chỉ vì nó nhắc lại quy tắc. Nhận xét khác các ví dụ vẫn có giá trị nếu chỉ ra được bằng chứng và lý do.

## Một nhận xét đủ để người khác hành động

Thay vì “R04 sai, email phải đến trong 5 giây”, hãy ghi:

> R0/R04: ‘nhanh chóng’ chưa xác định mốc bắt đầu, kết thúc và thời gian tối đa; chưa thể kết luận đạt hay không. Đề nghị BA/PO xác nhận các mốc và giới hạn.

Mã và phiên bản giúp người nhận tìm đúng chỗ. Việc nêu cụm từ và các mốc còn thiếu giúp họ hiểu vì sao chưa thể đánh giá **theo tài liệu**. Câu hỏi cụ thể cho bên có trách nhiệm xác nhận yêu cầu (BA/PO trong ví dụ) thay cho việc tester tự điền ngưỡng 5 giây. Với một cặp mâu thuẫn, ghi cả hai mã và điều kiện chung; hỏi kỳ vọng nào áp dụng, không dự đoán hành vi thực tế.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §3.1 và §3.2.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=33): kiểm thử tĩnh và phân tích điểm bất thường khi rà soát.
- [IREB CPRE Foundation v3.3.0, §§3.8, 4.3–4.4](https://hub.ireb.org/media/pages/resources/cpre-foundation-level-syllabus/9c084b1cfd-1787039954/cpre_foundationlevel_syllabus_en_v.3.3.0.pdf#page=29): chất lượng, xung đột và xác nhận yêu cầu.
