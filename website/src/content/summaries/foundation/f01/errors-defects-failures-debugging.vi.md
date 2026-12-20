---
lessonId: "foundation-f01-errors-defects-failures-debugging"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "errors-defects-failures-debugging"
title: "Sai sót, khiếm khuyết, sự cố và gỡ lỗi"
locale: "vi"
version: 1
---

**Lúc kiểm B24:** AC-01 v1, giỏ 200.000 ₫, G10 hợp lệ giảm 10%, không phí/thuế/ưu đãi khác. Expected 180.000, actual 190.000 (+10.000). Đây là failure trong điều kiện đã biết; 190.000 phù hợp với 5% nhưng chưa chứng minh cấu hình.

**Sau điều tra:** đúng cấu hình B24 là 5%; chỉ đổi mức đó về 10% trong lượt đối chiếu cho tổng 180.000. Người nhập đọc nhầm bảng nháp, checklist dẫn tới nháp và thiếu bước xác định rule có hiệu lực.

| Thuật ngữ                               | Trong ví dụ                                                                                                           |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Error: sai sót con người                | Đọc nhầm bảng nháp.                                                                                                   |
| Defect: khiếm khuyết sản phẩm công việc | Cấu hình 5% thay vì 10%.                                                                                              |
| Failure: sự cố lúc chạy                 | G10 hợp lệ hiện 190.000 thay vì 180.000.                                                                              |
| Root cause: nguyên nhân gốc             | Danh sách kiểm tra trỏ tới bảng nháp và thiếu bước nhận diện bản có hiệu lực; hai yếu tố này tạo điều kiện dùng nhầm. |

Mối liên hệ **có điều kiện**: giỏ không mã có thể đúng mà cấu hình G10 vẫn sai. Hai điều khoản chính thức mâu thuẫn là defect tìm được không cần phần mềm chạy.

Môi trường cũng có thể góp phần gây failure. Ví dụ giả lập: tra cứu vé phải có kết quả trong tối đa **5 giây**, kể cả với độ trễ mạng thử **200 mili giây**. Cùng build, dữ liệu và thao tác, lượt mạng thông thường mất **2 giây**, còn lượt ở đúng độ trễ 200 mili giây mất **7 giây**. Lượt 7 giây vi phạm yêu cầu trong điều kiện hợp lệ; chưa xác định khiếm khuyết ở đâu hay nguyên nhân chính xác. Nếu chưa rõ build hoặc kết quả mong đợi, hay điều kiện nằm ngoài phạm vi tiêu chí, ghi điểm bất thường và làm rõ trước khi kết luận.

Testing đánh giá và làm lộ vấn đề; debugging tìm và sửa khiếm khuyết. Sau thay đổi, confirmation kiểm G10 với kết quả mong đợi 180.000 trên bản đã sửa; regression kiểm mã hết hạn (AC-02 v1) và giỏ không mã, đều mong đợi 200.000 trong điều kiện còn lại tương đương. Ca xác nhận đạt không thay cho hồi quy.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.1.2, §1.2.3, §2.2.3](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=16)
- [ISTQB Glossary: Defect](https://glossary.istqb.org/en_US/term/defect?exact_matches_first=true)
