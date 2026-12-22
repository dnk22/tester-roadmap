---
lessonId: "foundation-f01-errors-defects-failures-debugging"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "errors-defects-failures-debugging"
title: "Sai sót, khiếm khuyết, sự cố và gỡ lỗi"
locale: "vi"
version: 1
---

## Điều biết được từ lượt kiểm B24

Build là một bản phần mềm cụ thể; trong ví dụ giả lập này, đó là **B24**. Ở lượt RUN-01, tiêu chí `AC-01 v1` quy định mã **G10** hợp lệ giảm 10% trên giỏ **200.000 ₫**, không phí, thuế hay ưu đãi khác. Người kiểm mở giỏ, nhập G10, xem tổng hiển thị.

| Kỳ vọng theo tiêu chí                                                           | Thực tế trong lượt kiểm                                                                         |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **Kết quả mong đợi (expected result):** 200.000 ₫ trừ 20.000 ₫ = **180.000 ₫**. | **Kết quả thực tế (actual result):** màn hình hiện **190.000 ₫**, cao hơn kỳ vọng **10.000 ₫**. |

**Sự cố lúc chạy (failure)** là hành vi không đáp ứng yêu cầu trong điều kiện hợp lệ. Lượt RUN-01 là một sự cố dù ứng dụng không sập. Kỳ vọng đến từ tiêu chí AC-01 v1, không đến từ tên G10 hoặc con số đang hiển thị. Bạn có thể ghi sai lệch cùng bản chạy, quy tắc, dữ liệu và thao tác ngay khi đủ căn cứ, chưa cần chờ biết nguyên nhân. Số đang hiển thị cũng không chứng minh khách đã trả số tiền ấy.

## Dữ kiện bổ sung xác nhận được điều gì?

Chênh lệch ở màn hình phù hợp với giảm 5%, nhưng một khoản giảm cố định 10.000 ₫ hay tổng còn sót từ lượt trước cũng có thể tạo ra cùng số. Tìm được một dòng cấu hình ghi **5%** chưa nói bản chạy đã dùng nó. Trong hồ sơ giả lập, **bản ghi tính tiền gắn đúng B24/RUN-01** cho thấy G10 thực sự lấy 5% từ dòng đó rồi giảm 10.000 ₫ trên giỏ 200.000 ₫. Điều này nối một tỷ lệ sai với lượt đã quan sát.

Nhóm giữ nguyên B24, giỏ, mã và các điều kiện khác; chỉ đổi tỷ lệ 5% thành 10%. Tổng trong lượt đối chiếu thành **180.000 ₫**, củng cố liên hệ giữa tỷ lệ và kết quả trong ca này. Điều đó không thay cho lượt kiểm bản chứa sửa. Một hồ sơ chuẩn bị khác xác nhận người nhập đọc nhầm bảng nháp; checklist dẫn vào bảng nháp và không chỉ cách nhận ra bảng có hiệu lực.

| Mắt xích                                                                     | Dữ kiện và vai trò                                                                                                                                             |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nguyên nhân gốc (root cause):** lý do nền góp phần gây vấn đề.             | Checklist trỏ bảng nháp, thiếu bước nhận diện bảng hiệu lực. Đây là yếu tố góp phần đã xác minh trong ví dụ, không phải kết luận về mọi nguyên nhân có thể có. |
| **Sai sót của con người (error):** một việc con người làm nhầm.              | Người nhập đọc nhầm bảng nháp, không phải màn hình báo “error”.                                                                                                |
| **Khiếm khuyết (defect; bug hoặc fault):** chỗ sai trong sản phẩm công việc. | Dòng cấu hình G10 đặt 5% trái quy tắc 10%.                                                                                                                     |
| **Sự cố lúc chạy (failure):** hành vi không đáp ứng yêu cầu.                 | RUN-01 dùng cấu hình đó và hiện 190.000 ₫ thay vì 180.000 ₫.                                                                                                   |

Cách làm có thể tạo điều kiện cho sai sót; sai sót có thể đưa khiếm khuyết vào yêu cầu, thiết kế, mã, cấu hình hoặc tài liệu dùng để kiểm. Khi đúng điều kiện kích hoạt, khiếm khuyết **có thể** biểu hiện thành sự cố. Giỏ không nhập mã và không khoản khác có kỳ vọng 200.000 ₫ vì không dùng cấu hình G10; một kết quả đạt ở nhánh ấy không bác bỏ vấn đề G10. Hai yêu cầu mâu thuẫn có thể được phát hiện trực tiếp bằng review, chưa cần bản chạy. Sửa tỷ lệ và sửa cách nhận diện bảng hiệu lực xử lý hai mắt xích khác nhau.

## Điều kiện kiểm và giới hạn kết luận

Tiêu chí tra cứu vé giả lập là tối đa **5 giây**, kể cả ở độ trễ mạng thử **200 mili giây**. Cùng build, dữ liệu và thao tác: mạng thường mất 2 giây; ở đúng 200 mili giây mất 7 giây. Lượt 7 giây vi phạm yêu cầu trong điều kiện hợp lệ. Môi trường có thể góp phần làm xảy ra sự cố, nhưng phép so không xác định vị trí khiếm khuyết. Nếu chưa rõ đúng build, dữ liệu, điều kiện hoặc kỳ vọng, ghi **điểm bất thường (anomaly)** và làm rõ trước khi kết luận.

**Chuyển sang biên nhận thuê xe đạp:** Biên nhận hiện 0 ₫. Kiểm đúng bản, điều kiện và quy tắc giá đang có hiệu lực để biết đây là chuyến miễn phí hay chuyến phải thu tiền. Nếu đó là chuyến phải thu tiền và điều kiện đều phù hợp thì 0 ₫ sai yêu cầu; vị trí gây sai còn phải điều tra. Nếu chưa biết loại chuyến, chỉ ghi nhận số 0 ₫ và điều cần xác minh.

## Điều tra và hai loại kiểm sau sửa

Kiểm thử đánh giá hoặc phát hiện vấn đề. **Gỡ lỗi (debugging)** tìm và xử lý khiếm khuyết; với sự cố lúc chạy, thường gồm tái hiện, chẩn đoán và sửa. Một người có thể làm cả hai, nhưng mục đích công việc khác nhau.

| Việc và câu hỏi                                                              | Bản dùng, kỳ vọng và trạng thái                                                                                                                 |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Điều tra:** tỷ lệ G10 liên quan thế nào đến tổng sai?                      | Đã đổi riêng 5% thành 10% trên B24 trong lượt điều tra và thấy 180.000 ₫; không coi đây là xác nhận bản chứa sửa.                               |
| **Kiểm thử xác nhận (confirmation testing):** vấn đề gốc đã hết chưa?        | Trên bản thực sự chứa sửa, lặp AC-01 v1: G10 hợp lệ, giỏ 200.000 ₫, không khoản khác; kỳ vọng **180.000 ₫**. Chưa có kết quả lượt này.          |
| **Kiểm thử hồi quy (regression testing):** thay đổi gây ảnh hưởng phụ không? | Trên bản chứa sửa, kiểm mã hết hạn theo AC-02 v1 và giỏ không mã, không khoản khác; hai ca kỳ vọng **200.000 ₫**. Chưa có kết quả các lượt này. |

Nếu ca xác nhận đạt, nó không nói hai ca hồi quy còn đúng không. Nếu tiêu chí đổi thật sang AC-01 v2 giảm 15%, cùng giỏ sẽ có kỳ vọng **170.000 ₫**. Giữ 180.000 ₫ cho bằng chứng v1; không ghi đè kết quả lịch sử hoặc coi bản mới đã được kiểm.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.1.2 và §1.2.3: Kiểm thử, gỡ lỗi và nguyên nhân](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=16).
- [ISTQB CTFL v4.0.1, §2.2.3: Kiểm thử xác nhận và hồi quy](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=30).
