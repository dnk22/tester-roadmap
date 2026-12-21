---
lessonId: "foundation-f01-test-roles-skills-independence"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "test-roles-skills-independence"
title: "Vai trò, kỹ năng và tính độc lập trong kiểm thử"
locale: "vi"
version: 1
---

## Nhìn vào công việc, không nhìn chức danh

Nhóm cần kiểm tính năng áp mã giảm giá nhưng chưa có mã hết hạn cho một ca. Ai sẽ đổi thứ tự kiểm và theo dõi khoảng trống trước khi bàn giao? Ai sẽ dựng giỏ, tính số kỳ vọng và chạy ca có mã hợp lệ? Hai câu hỏi chỉ hai nhóm trách nhiệm, không nhất thiết là hai người.

**Vai trò quản lý kiểm thử** (test management role) điều phối quy trình và đội: lập kế hoạch, theo dõi, điều chỉnh khi thực tế lệch và tổng hợp việc còn mở. Đổi thứ tự để chạy ca đã có dữ liệu và giữ ca hết hạn trong danh sách chưa có bằng chứng là điều phối. **Vai trò thực hiện kiểm thử** (testing role) phụ trách phần kỹ thuật: phân tích hành vi, thiết kế ca, chuẩn bị dữ liệu và thực thi. Tính tổng kỳ vọng, dựng giỏ sạch và chạy G10 thuộc nhóm này. Một người có thể vừa chạy ca, vừa cùng đội quyết định khi nào quay lại ca còn thiếu. Chức danh không cho biết vai trò trong việc cụ thể và không mặc nhiên cấp quyền phát hành.

## Tạo bằng chứng mà đồng đội dùng được

So sánh “Dev đặt nhầm mức giảm thành 5% rồi” với lời báo từ một lượt kiểm:

> Trên B24, giỏ 200.000 ₫ không phí, thuế hay ưu đãi khác; G10 còn hiệu lực. AC-01 v1 quy định giảm 10%, kỳ vọng 180.000 ₫. Màn hình hiện 190.000 ₫. Chưa xác định nguyên nhân; cần đối chiếu quy tắc B24 thực sự áp dụng cho lượt này.

Lời báo thứ hai giúp người nhận tái lập điều kiện và hiểu vì sao hai số khác nhau. 190.000 ₫ phù hợp với phép giảm 5%, nhưng không chứng minh cấu hình đang đặt 5% hay chỉ ra ai gây lỗi. Xác nhận đúng B24 và cùng người phụ trách so quy tắc được áp với tiêu chí. Chưa cần biết nguyên nhân mới báo sai lệch.

Sáu nhóm kỹ năng phối hợp để tạo lời báo có ích:

- **Kiến thức kiểm thử:** chọn phép so trả lời đúng câu hỏi; dùng giỏ không có khoản khác để đánh giá mức giảm và ca riêng cho mã hết hạn.
- **Tỉ mỉ, tò mò và có phương pháp:** ghi phiên bản tiêu chí, bản chạy, trạng thái mã và tổng trước khi áp. Người chạy lại không vô tình kiểm ca khác.
- **Giao tiếp, lắng nghe và cộng tác:** xác nhận với nghiệp vụ tiêu chí nào có hiệu lực; mô tả điều đã thấy chứ không quy kết.
- **Phân tích, phản biện và sáng tạo:** tìm phép kiểm có thể bác giả thuyết 5%, không chỉ thu thêm ảnh 190.000 ₫. Thiên kiến xác nhận (confirmation bias) có thể gặp ở cả tác giả, tester và người nghiệp vụ; góc nhìn khác giúp hỏi lại giả định, không thay việc kiểm chứng.
- **Hiểu kỹ thuật:** nếu hai màn hình cho hai số, xác minh chúng có cùng bản, cùng giỏ và cùng thời điểm không. Hai số khác nhau chưa đủ kết luận lỗi đồng bộ.
- **Hiểu nghiệp vụ:** tổng hiển thị cao hơn 10.000 ₫ có thể khiến khách thấy hoặc phải trả sai giá. Màn hình chưa chứng minh tiền thực sự bị trừ.

## Chọn độc lập cho đúng đối tượng

**Tính độc lập trong kiểm thử** (test independence) phụ thuộc quan hệ giữa người kiểm và người tạo ra chính phần việc đang kiểm. Xét chức năng đổi ca trực do một nhóm xây dựng:

| Ai kiểm chức năng đổi ca?                        | Mức độc lập và giá trị có thể thêm                                                                                           |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Chính người làm thay đổi                         | Không độc lập. Hiểu phần vừa sửa, phản hồi nhanh; dễ lặp lại giả định của mình.                                              |
| Đồng đội cùng nhóm, không đồng tác giả           | Độc lập một phần. Có bối cảnh, có thể hỏi thêm hai ca chồng giờ sẽ xử lý ra sao.                                             |
| Người nhóm khác cùng tổ chức, không đồng tác giả | Độc lập cao. Người vận hành có thể thấy người nhận ca không biết bàn giao với ai; vẫn cần đúng quy tắc, bản chạy và dữ liệu. |
| Người ngoài tổ chức, không đồng tác giả          | Độc lập rất cao. Hữu ích khi cần đánh giá tách biệt, nếu đủ quyền, thời gian và bối cảnh.                                    |

### Đổi đối tượng, xét lại mức độc lập

Nếu người vận hành đồng soạn **quy tắc bàn giao** và đang soát xét chính quy tắc đó, họ là đồng tác giả dù ở nhóm khác. Nếu đi kiểm bản phần mềm do nhóm khác xây dựng và mình không tạo ra, quan hệ với đối tượng đã khác.

Mức độc lập không phải điểm số, không bảo đảm tìm nhiều lỗi hơn và không nói ai có quyền ký duyệt.

## Phối hợp tự kiểm và đánh giá độc lập

- **Phản hồi sớm:** giữ lượt tự kiểm; nhờ đồng đội chưa tham gia thử trường hợp chồng giờ và mời người vận hành kiểm bàn giao khi họ có góc nhìn phù hợp.
- **Rủi ro cao hoặc có yêu cầu đánh giá tách biệt:** chọn người độc lập hơn cho chính phần việc đó.
- **Không giao mọi lượt ra ngoài:** phản hồi có thể chậm, người kiểm có thể thiếu bối cảnh và tác giả có thể nhầm rằng chất lượng là việc của người khác.

**Cách tiếp cận cả đội** (whole-team approach) giữ trách nhiệm chất lượng chung và dùng đúng chuyên môn: nghiệp vụ làm rõ người nhận ca phải thấy gì, dev và tester thống nhất dữ liệu và cách quan sát, người đánh giá độc lập dùng cùng căn cứ nhưng tự đọc bằng chứng. Không gian chia sẻ chung giúp cả đội cùng thấy tiêu chí đang dùng và biết việc tiếp theo. Chia sẻ bối cảnh không có nghĩa phải cùng kết luận, cũng không loại bỏ chuyên môn hay nhu cầu đánh giá độc lập.

**Thử áp dụng.** Một người vận hành đồng soạn quy tắc bàn giao nhưng không xây màn hình. Với quy tắc, đừng gọi họ độc lập chỉ vì khác nhóm; có thể mời một người không tham gia soạn để chất vấn giả định. Với màn hình, người vận hành có thể đóng góp quan sát độc lập nếu không tạo ra nó. Hãy giao họ đúng phiên bản quy tắc, bản chạy và dữ liệu; trong báo cáo, tách kỳ vọng, quan sát và việc còn cần kiểm.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.4.5–1.5.3 (tr. 21–23)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=21)
