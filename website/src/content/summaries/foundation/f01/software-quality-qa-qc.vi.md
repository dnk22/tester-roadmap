---
lessonId: "foundation-f01-software-quality-qa-qc"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "software-quality-qa-qc"
title: "Chất lượng phần mềm, QA và QC"
locale: "vi"
version: 1
---

## Một lượt kiểm, hai tiêu chí

**Chất lượng (quality)** là mức độ đáp ứng các yêu cầu và nhu cầu liên quan. Một tính năng có thể đúng chức năng nhưng chậm, khó dùng hoặc thiếu độ tin cậy. Ví dụ: trên bản đặt lịch, lịch được lưu đúng **09:00**. Trong điều kiện đo đã thống nhất, từ lúc bấm xác nhận đến khi có thông báo mất **8 giây**, vượt ngưỡng **tối đa 3 giây**. Chức năng đạt, thời gian không đạt trong lượt này. Chưa biết nguyên nhân, cũng chưa biết các lượt khác có chậm không.

| Đang làm gì?                                                                                                                                   | Nhận diện                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Đo bản chạy, hoặc đọc một yêu cầu cụ thể để tìm chỗ thiếu hay mâu thuẫn.                                                                       | Đánh giá sản phẩm công việc: **kiểm soát chất lượng (Quality Control, QC)**. Testing là một phần quan trọng của QC, có thể diễn ra trước khi có mã. |
| Bổ sung tiêu chí vào chính yêu cầu thiếu, hoặc sửa logic gây vấn đề đã xác định.                                                               | Sửa đối tượng cụ thể. Không đồng nhất với việc đo hay cải tiến quy trình.                                                                           |
| Đặt quy ước rằng các yêu cầu cần giới hạn thời gian phản hồi phải có ngưỡng và điều kiện đo, rồi kiểm xem các lượt review sau có dùng quy ước. | Cải tiến cách làm lặp lại để phòng ngừa: **đảm bảo chất lượng (Quality Assurance, QA)**. Áp dụng cho cả phát triển và kiểm thử.                     |

Review có thể phát hiện hai câu giảm giá mâu thuẫn (đánh giá yêu cầu); đưa cách phát hiện dạng mâu thuẫn đó vào danh sách kiểm tra dùng chung và theo dõi áp dụng là cải tiến quy trình. Quy trình tốt giúp giảm lặp lại nhưng không thay bằng chứng trên sản phẩm. Chất lượng là trách nhiệm chung, không thuộc riêng chức danh QA và không tự quyết định ai có quyền phát hành.

## Tài liệu tham khảo

- [ISTQB CTFL Syllabus v4.0.1, §1.2.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=17).
- [ISTQB Glossary: Quality Assurance](https://glossary.istqb.org/en_US/term/quality-assurance).
