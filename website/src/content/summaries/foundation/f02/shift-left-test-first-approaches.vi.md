---
lessonId: "foundation-f02-shift-left-test-first-approaches"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "shift-left-test-first-approaches"
title: "Kiểm thử sớm và phát triển định hướng kiểm thử"
locale: "vi"
version: 1
---

## Đưa phản hồi về sớm

_Early Testing_ (kiểm thử sớm) là chủ ý lấy phản hồi sớm. _Shift left_ (dịch hoạt động kiểm thử về sớm hơn) là đưa một việc đánh giá về lúc đã có căn cứ và đối tượng phù hợp. Có nháp thì soát mâu thuẫn, làm rõ kỳ vọng và thiết kế lượt kiểm; có mã thì phân tích tĩnh, có phần chạy riêng thì kiểm thành phần hoặc đo một đặc tính cô lập. Kiểm nhanh qua tích hợp liên tục có thể báo sai lệch khi thay đổi còn nhỏ. Kết quả riêng lẻ không thay cho kiểm luồng, phụ thuộc, vận hành hay người dùng trong điều kiện đủ đại diện.

Công thống nhất, chuẩn bị và duy trì dữ liệu mẫu, học công cụ hoặc đổi cách phối hợp là chi phí thật. Lợi ích tránh làm lại đến khi phản hồi sớm làm rõ một quyết định có ảnh hưởng; không phải cứ chuyển mọi lượt kiểm lên trước là có lợi.

## Một quy tắc, ba cách dùng kiểm thử để dẫn việc xây

Đơn giả lập **O-272** đặt ngày **01/06/2026 lúc 09:00**, giao ngày **03/06/2026 lúc 10:00** (giờ Việt Nam). Câu “đổi trong 7 ngày” chưa nói tính từ đâu hoặc đúng hạn có được đổi không. Đội thống nhất **7 × 24 giờ từ lúc giao**, tính cả thời điểm đúng hạn. Với đơn chưa có yêu cầu đổi, lúc **10/06 10:00** cho đổi; lúc **10:01** báo quá hạn **và không tạo yêu cầu**.

- **TDD (phát triển định hướng kiểm thử):** viết trước một lượt kiểm nhỏ. Với giờ gửi **09:59 ngày 10/06**, mong “còn hạn”, bản tính riêng lại từ chối vì dùng giờ đặt (**RED**, đỏ đúng hành vi cần sửa, không phải lỗi môi trường). Sửa vừa đủ để trả “còn hạn” (**GREEN**). Sau đó dọn cấu trúc, chạy lại và giữ nguyên hành vi (**REFACTOR**).
- **ATDD (phát triển dựa trên kiểm thử chấp nhận):** nghiệp vụ, lập trình viên và tester cùng biến tiêu chí thành kiểm chấp nhận quan sát được **trước khi xây**, như cặp 10:00/10:01. Việc này dẫn phần triển khai, khác chỉ tổ chức nghiệm thu cuối; dùng công cụ tự động không phải điều kiện nhận diện.
- **BDD (phát triển định hướng hành vi):** cùng khám phá kết quả có ý nghĩa, diễn đạt bằng ví dụ nghiệp vụ và nối với kiểm thực thi để nhận phản hồi. **Given:** đã giao lúc 10:00 ngày 03/06 và chưa có yêu cầu đổi. **When:** gửi yêu cầu lúc 10:01 ngày 10/06. **Then:** hiện thông báo quá hạn và không tạo yêu cầu. Một câu đúng cú pháp không tự chạy và không đủ chứng minh cả đội đã cùng làm BDD.

ATDD và BDD có thể diễn ra trong cùng cuộc trao đổi, còn TDD có thể dẫn phần tính bên trong. Thỏa thuận trên giấy và lượt kiểm cô lập chưa chứng minh mốc giao thực tế đến đúng hay hệ tích hợp lưu đúng trạng thái. Đó là bằng chứng vẫn cần lấy sau.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §2.1.3: các cách phát triển định hướng kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=26).
- [ISTQB CTFL v4.0.1, §2.1.5: Shift Left](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=27).
- [Cucumber: Ba thực hành trong BDD](https://cucumber.io/docs/bdd/#three-practices).
