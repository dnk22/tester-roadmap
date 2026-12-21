---
lessonId: "foundation-f01-errors-defects-failures-debugging"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "errors-defects-failures-debugging"
title: "Sai sót, khiếm khuyết, sự cố và gỡ lỗi"
locale: "vi"
version: 1
---

## Điều đã thấy trên B24

Bạn kiểm một giỏ giả lập trên **build B24**, tức bản phần mềm B24. Tiêu chí `AC-01 v1` quy định giỏ **200.000 ₫**, mã **G10** hợp lệ giảm **10%**, không có phí, thuế hay ưu đãi khác. Giảm **20.000 ₫** nên **kết quả mong đợi (expected result)** là **180.000 ₫**. Sau khi nhập mã, màn hình hiện **190.000 ₫**. Đây là **kết quả thực tế (actual result)**, cao hơn kỳ vọng **10.000 ₫**. Kỳ vọng đến từ phiên bản tiêu chí đã thống nhất, không đến từ tên mã hay số ứng dụng đang hiện.

Trong điều kiện đã biết, đây là **sự cố lúc chạy (failure)**: hành vi khác yêu cầu, dù ứng dụng không sập. Tính ngược từ số tiền chỉ cho biết khoản giảm tương đương 5%. Cấu hình sai tỷ lệ, áp nhầm khoản giảm cố định 10.000 ₫ hoặc hiện tổng từ lượt trước đều có thể cho số đó. Ghi bản chạy, tiêu chí, dữ liệu, thao tác, kỳ vọng và quan sát để người khác biết cần điều tra gì. Chưa có căn cứ nói cấu hình sai 5% hay quy trách nhiệm cho người nhập liệu.

## Điều tra bổ sung được gì?

Kiểm cấu hình thực sự dùng trên B24, đội thấy G10 đặt **5%** thay vì **10%**. Đây là **khiếm khuyết (defect, còn gọi là bug hoặc fault)**: chỗ sai trong sản phẩm công việc, ở đây là cấu hình. Để đối chiếu với số tiền sai, đội giữ nguyên B24, giỏ, mã và các điều kiện khác; chỉ thay tỷ lệ G10 từ 5% về 10%. Tổng trở lại 180.000 ₫. Kết quả thay đổi theo dự kiến khi chỉ đổi một yếu tố củng cố liên hệ giữa cấu hình và hành vi trong trường hợp này, không chứng minh mọi luồng giảm giá đều đúng.

Hồ sơ sau đó xác nhận người thao tác đọc nhầm bảng nháp. Đó là **sai sót của con người (error)**, không phải chữ hiện trên thông báo của ứng dụng. Danh sách kiểm tra trỏ tới bảng nháp và thiếu bước nhận diện quy tắc có hiệu lực. Hai điểm tạo điều kiện dùng nhầm là **nguyên nhân gốc (root cause)** đã xác minh trong ví dụ, không thể suy ra từ 190.000 ₫. Sửa tỷ lệ xử lý khiếm khuyết trước mắt; sửa cách chỉ tới và kiểm bảng hiệu lực giảm nguy cơ lặp lại. Điều tra tìm điều kiện góp phần gây lỗi, không tìm người để quy trách nhiệm.

Giỏ không nhập mã vẫn có thể hiện đúng 200.000 ₫ vì không dùng cấu hình G10. Ca đó đạt không bác bỏ khiếm khuyết ở G10. Khiếm khuyết cũng có thể nằm trong yêu cầu, thiết kế, mã hoặc tài liệu dùng để kiểm. Hai điều khoản chính thức mâu thuẫn là khiếm khuyết có thể tìm bằng review, không cần làm một bản chạy biểu hiện sai.

## Điều kiện thử quyết định kết luận nào có căn cứ

Yêu cầu tra cứu vé là tối đa **5 giây**, kể cả tại độ trễ mạng thử **200 mili giây**. Cùng bản, dữ liệu và thao tác: mạng thường trả sau 2 giây, tại 200 mili giây trả sau 7 giây. Lượt 7 giây không đạt vì điều kiện đó nằm trong yêu cầu. Môi trường có thể góp phần làm xuất hiện failure, nhưng phép so chưa chỉ ra nơi có khiếm khuyết hay nguyên nhân chính xác. Nếu đo ngoài phạm vi tiêu chí, chưa rõ build hoặc thiếu kỳ vọng tin cậy, ghi **điểm bất thường (anomaly)** và làm rõ trước khi kết luận.

Ví dụ chuyển giao: biên nhận thuê xe đạp ghi 0 ₫. Nếu chưa biết chuyến miễn phí để thử hay có tính tiền, biên nhận chỉ cho biết số đang hiện. Đối chiếu đúng bản, loại chuyến và quy tắc giá có hiệu lực. Nếu đó là chuyến phải thu tiền và điều kiện đều phù hợp, 0 ₫ là hành vi không đáp ứng yêu cầu; nguyên nhân vẫn cần điều tra. Không phải đợi rõ nguyên nhân mới báo sai lệch có căn cứ.

## Gỡ lỗi xong, kiểm lại trên bản nào?

Kiểm thử đánh giá, làm lộ failure hoặc tìm khiếm khuyết trực tiếp. **Gỡ lỗi (debugging)** tìm và xử lý khiếm khuyết; với failure lúc chạy, thường cần tái hiện, chẩn đoán và sửa. Một người có thể làm cả hai: phân biệt theo mục đích, không theo chức danh.

- **Kiểm thử xác nhận (confirmation testing):** Trên bản thực sự chứa thay đổi, ghi đúng mã bản rồi chạy tình huống gốc `AC-01 v1`: giỏ 200.000 ₫, G10 hợp lệ, không khoản khác, kỳ vọng 180.000 ₫. Lượt đổi tạm cấu hình để điều tra B24 không thay cho lượt xác nhận ở bản có sửa chính thức.
- **Kiểm thử hồi quy (regression testing):** Trên bản đã sửa, kiểm hành vi liên quan có bị ảnh hưởng không. Với cùng tiền hàng và các điều kiện còn lại, mã hết hạn theo `AC-02 v1` hoặc không dùng mã đều không được giảm; kỳ vọng 200.000 ₫. Lượt G10 đúng 180.000 ₫ không nói được hai hành vi này còn đúng không. Đây là kế hoạch kiểm, không phải các lượt đã đạt.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.1.2, §1.2.3, §2.2.3](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=16)
- [ISTQB Glossary: Defect](https://glossary.istqb.org/en_US/term/defect?exact_matches_first=true)
