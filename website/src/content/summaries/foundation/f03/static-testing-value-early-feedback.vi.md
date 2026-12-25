---
lessonId: "foundation-f03-static-testing-value-early-feedback"
domainId: "foundation"
moduleId: "foundation-f03"
slug: "static-testing-value-early-feedback"
title: "Giá trị của kiểm thử tĩnh và phản hồi sớm"
locale: "vi"
version: 1
---

Một câu chưa rõ có thể trở thành nhiều kỳ vọng khác nhau khi các nhóm dựa vào nó để làm việc. Kiểm thử tĩnh có thể phát hiện lỗi ngay trên tài liệu và cả những chỗ khó hoặc không quan sát được khi chạy. Giá trị của phản hồi sớm là giúp làm rõ điều quan trọng **trước khi giả định chưa được chốt lan sang các phần phụ thuộc**, không phải dời mọi việc kiểm về trước khi có mã.

## Cùng một yêu cầu, hai thời điểm phát hiện

Trong dự án A giả lập, R04 ở bản nháp R0 ghi: “Khi yêu cầu khôi phục mật khẩu, người dùng nhận được email nhanh chóng.” Một người hiểu là 5 giây, người khác hiểu là 30 giây. Cả hai đều là cách hiểu giả định. Tài liệu chưa xác định mốc bắt đầu, sự kiện kết thúc và giới hạn.

- **Thấy sớm:** lúc thiết kế và chuẩn bị kiểm thử có thể đã bắt đầu, nêu hai cách hiểu với đầu mối có thẩm quyền. Làm rõ tiêu chí hoặc ghi điểm còn mở trước khi các nhóm biến một cách hiểu thành kỳ vọng. Chuẩn bị kiểm thử có thể tiếp tục trong lúc hiện thực, không phải đợi hoàn tất mã.
- **Thấy muộn:** vẫn hỏi cùng câu hỏi, nhưng phải truy những phần đã dựa trên giả định. Chẳng hạn, ghi chú thiết kế lấy mốc bấm gửi và lượt kiểm nháp kỳ vọng 5 giây từ mốc đó. Nếu tiêu chí được làm rõ, rà cả hai. Một thay đổi riêng ở tiêu đề biểu mẫu không có dấu vết dùng mốc hay con số trên, nên chưa có căn cứ sửa phần đó. Chỉ rà phần hiện thực liên quan nếu nó thực sự dùng giả định.

Phản hồi sớm giúp cải thiện chất lượng và mức tin cậy của phần tài liệu đã kiểm, có thể giảm sửa lại. Rà soát vẫn cần công sức; một số quy tắc trên mã có thể được kiểm hiệu quả bằng công cụ, nhưng đó không phải cách quyết định nhu cầu. Khi phát hiện muộn, đội có thể chậm trễ, mất công hoặc đổ lỗi. Nếu nhu cầu vẫn không được đáp ứng, dự án có thể thất bại. Đó không phải kết quả của dự án A hay mức tiết kiệm bảo đảm.

## Vòng phản hồi thay đổi quyết định như thế nào?

1. **Đưa căn cứ:** nêu R0/R04 và hai cách hiểu; hỏi mốc bắt đầu, kết thúc và giới hạn phù hợp.
2. **Hỏi đúng người:** đại diện nghiệp vụ hoặc người dùng giải thích vì sao khôi phục kịp lúc có giá trị. Người phát triển cho biết mốc nào quan sát được và phần nào có thể bị ảnh hưởng. Tester chỉ ra chỗ chưa có kỳ vọng ổn định và bằng chứng còn thiếu. Làm rõ điểm đang chi phối khả năng lấy lại quyền truy cập hoặc sắp đi vào nhiều kỳ vọng, thay vì tự chọn một con số vì dễ đo.
3. **Ghi và chia sẻ:** người có thẩm quyền xác nhận ý định; nếu chưa có quyết định, đánh dấu câu hỏi còn mở và **báo nhóm đang dựa vào giả định**. Khi nhu cầu hoặc phạm vi đổi, quay lại điều khoản, cập nhật quyết định và báo những người dùng nó.

Việc xem lại câu chữ với nhiều góc nhìn giúp đội cùng hiểu yêu cầu, phát hiện thay đổi và tập trung vào giá trị/rủi ro. Dùng tiêu chí thống nhất để xác minh chất lượng tài liệu; hỏi người liên quan để xác nhận yêu cầu có phản ánh nhu cầu. Hai việc đó không cần chạy ứng dụng.

## Tài liệu có căn cứ chưa phải là kết quả trên bản chạy

Nếu đầu mối xác nhận ý định và bản yêu cầu thể hiện đúng mốc cùng giới hạn, có bằng chứng về **điều phần mềm cần làm**. Để xác nhận **điều phần mềm làm khi chạy**, phải thực thi chức năng trong điều kiện phù hợp, quan sát từ đúng mốc và so với kỳ vọng có căn cứ. Một lượt mô phỏng hoặc một giả định 5/30 giây không thay thế bằng chứng này. Khi bàn giao, tách phần yêu cầu đã rõ, câu hỏi còn mở và phần hành vi chưa kiểm.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §3.1.2 và §3.2.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=33) — phát hiện sớm, phản hồi và công việc có thể phải làm lại.
- [IREB CPRE Foundation v3.3.0, §2.2 và §4.4](https://hub.ireb.org/media/pages/resources/cpre-foundation-level-syllabus/9c084b1cfd-1787039954/cpre_foundationlevel_syllabus_en_v.3.3.0.pdf#page=35) — cách trao đổi để đánh giá yêu cầu qua nhiều góc nhìn.
