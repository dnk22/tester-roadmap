---
lessonId: "foundation-f03-static-testing-fundamentals"
domainId: "foundation"
moduleId: "foundation-f03"
slug: "static-testing-fundamentals"
title: "Bản chất kiểm thử tĩnh"
locale: "vi"
version: 1
---

Kiểm thử tĩnh xem xét một sản phẩm công việc mà không thực thi đối tượng được kiểm. **Rà soát (review)** là người đọc và đối chiếu tài liệu, thiết kế hoặc mã nguồn. **Phân tích tĩnh (static analysis)** dùng công cụ để đối chiếu một đối tượng có cấu trúc với quy tắc phù hợp. **Kiểm thử động (dynamic testing)** thực thi phần mềm để quan sát hành vi. Hãy hỏi “đối tượng nào đã chạy?”, không hỏi “có công cụ nào chạy không?”.

## Cùng hỏi về thời gian, ba loại bằng chứng

Dự án A là tình huống giả lập. Điều khoản R04 của bản yêu cầu R0 ghi: “Khi yêu cầu khôi phục mật khẩu, người dùng nhận được email nhanh chóng.”

| Việc đã làm                                                                                  | Bằng chứng thu được                                                                                                                                            |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Đọc R04, không chạy ứng dụng.                                                                | Chưa có mốc bắt đầu, kết thúc và giới hạn để xét “nhanh chóng”. Đây là phát hiện trên yêu cầu.                                                                 |
| Công cụ đọc bản xuất minh họa A-copy và báo trùng mã R04 ở dòng 2 và 5.                      | Công cụ kiểm quy tắc mỗi yêu cầu có mã riêng. Hãy kiểm đúng phiên bản, quy tắc và hai bản ghi trước khi xác nhận lỗi; bản xuất này không phải R0 gốc.          |
| Trong một lượt chạy giả lập, thực thi chức năng khôi phục và thấy thư xuất hiện sau 45 giây. | Đây là một quan sát về thời gian nhận thư trong ví dụ. R0 thiếu tiêu chí nên không kết luận đạt hay trượt về thời gian. Không phải phép đo trên hệ thống thật. |

Kiểm tĩnh có thể chỉ ra lỗi ngay trên sản phẩm được đọc hoặc phân tích, nếu có đủ căn cứ. Khi kiểm động thấy hành vi khác kỳ vọng đã xác định, ghi kỳ vọng, quan sát và điều kiện rồi tìm nguyên nhân; quan sát chưa cho biết lỗi nằm ở đâu.

## Chọn đối tượng trước khi chọn cách kiểm

- Có thể đọc hiểu không? Người đọc có thể rà soát yêu cầu và mục việc trong backlog, thiết kế, kiến trúc, mã nguồn, mô hình, hợp đồng, tài liệu dự án, kế hoạch và ca kiểm thử, hoặc bản định hướng phiên kiểm thử (test charter).
- Có cấu trúc và quy tắc phù hợp không? Công cụ có thể kiểm một số dạng mã, mô hình và văn bản có cấu trúc; một số kiểm tra có thể tự động hóa trong CI (tích hợp liên tục). Kết quả chỉ có ý nghĩa với quy tắc đã áp dụng. Một tài liệu có thể dùng cả hai cách kiểm, cho hai câu hỏi khác nhau.
- Có quyền thực hiện không? Một đối tượng không thể đọc hiểu và không được phép dùng công cụ phân tích thì không phù hợp cho việc kiểm tĩnh đang xét. Kiểm động cần đối tượng chạy được và điều kiện thực hiện phù hợp.

Ví dụ thiết kế riêng: màn hình đăng ký gửi email và mật khẩu. Bản mô tả dịch vụ cần ba trường bắt buộc, không có mặc định: email, mật khẩu và ngôn ngữ ưu tiên. Ghép các trường cùng nghĩa: email và mật khẩu có ở cả hai bản; ngôn ngữ ưu tiên chỉ ở bên cần nhận. Đó là chênh lệch giữa hai bản thiết kế cần thống nhất, chưa phải lỗi quan sát được trên ứng dụng.

Ngoài kiểu không khớp về số lượng, kiểu hay thứ tự tham số, có thể nhận ra yêu cầu thiếu, sai, mơ hồ, mâu thuẫn hoặc lặp; cấu trúc thiết kế khó hiểu; biến chưa khai báo hoặc thiếu giá trị xác định; mã không đi tới, lặp, quá phức tạp hoặc không theo quy ước; một số vấn đề bảo mật; hay một điều kiện chấp nhận chưa có trong các lượt kiểm dự kiến.

## Kết luận theo câu hỏi và phạm vi bằng chứng

Đối chiếu tài liệu với tiêu chí đã định hỗ trợ **xác minh (verification)**; trao đổi để xem ý định đã ghi có phản ánh nhu cầu bên liên quan hay không hỗ trợ **xác nhận đáp ứng nhu cầu (validation)**. Kiểm tĩnh có thể giúp đánh giá độ dễ đọc, đầy đủ, chính xác, khả năng kiểm được, tính nhất quán và một số khía cạnh bảo mật; nó không chứng minh hành vi khi chạy.

Đọc thấy cùng một quy tắc hiển thị nằm ở ba chỗ cho bạn dấu hiệu về khả năng bảo trì, không cho biết mất bao lâu để sửa. Kiểm tĩnh còn xem được tài liệu không chạy được và nhánh mã khó đi tới khi chạy. Ngược lại, muốn biết thời gian phản hồi thực tế phải quan sát phần mềm chạy với mốc và điều kiện rõ. Một kết quả sạch ở một trong hai cách không chứng minh sản phẩm không còn lỗi.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §3.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=33) — đối tượng, cách kiểm và phạm vi của bằng chứng tĩnh.
- [NIST SSDF v1.1, PW.7–PW.8](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-218.pdf) — phân tích mã, xem lại phát hiện và kiểm thử phần chạy được.
