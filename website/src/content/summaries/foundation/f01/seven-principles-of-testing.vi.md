---
lessonId: "foundation-f01-seven-principles-of-testing"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "seven-principles-of-testing"
title: "Bảy nguyên lý kiểm thử"
locale: "vi"
version: 1
---

Bảy nguyên lý kiểm thử giúp trả lời ba câu khi đọc một báo cáo: bằng chứng đã có nói được đến đâu, lượt tiếp theo nên dùng vào việc gì, và điều đã kiểm có đúng là thứ người dùng cần không? Các ví dụ dưới đây đều là giả lập.

## Đọc giới hạn của bằng chứng

### 1. Kiểm thử có thể chỉ ra khiếm khuyết, không chứng minh rằng không còn

Mười lăm lượt đặt hàng được chọn đều dùng cùng một loại tiền và đều đạt. Báo cáo “15/15 lượt được chọn đạt” có căn cứ. “Xử lý đúng với mọi loại tiền” thì chưa: chưa chạy bằng loại tiền khác. Một lượt lệch kỳ vọng trong điều kiện hợp lệ có thể bác câu “hành vi luôn đúng”, nhưng chưa tự chỉ ra khiếm khuyết nằm ở đâu. Chọn ca phù hợp giúp bớt bỏ sót; lượt đã chạy không cho kết quả thay lượt chưa chạy.

### 2. Kiểm hết mọi khả năng thường không khả thi

**Exhaustive testing** (kiểm thử vét cạn) là kiểm hết các trường hợp trong một miền đã xác định. Mô hình đặt hàng có bốn lựa chọn, mỗi lựa chọn lấy một giá trị:

| Lựa chọn   | Các giá trị                 |
| ---------- | --------------------------- |
| Khách      | Vãng lai hoặc thành viên    |
| Nhận hàng  | Giao tận nơi hoặc tại quầy  |
| Đóng hàng  | Đóng thường hoặc gói quà    |
| Thanh toán | Trả trước hoặc trả khi nhận |

Ghép mọi giá trị trước khi xét quy tắc cho **2 × 2 × 2 × 2 = 16 tổ hợp ứng viên**. Cửa hàng cần tài khoản để giữ tại quầy một món quà đã gói mà chưa thanh toán. Do đó chỉ bộ **vãng lai + tại quầy + gói quà + trả khi nhận** không được hoàn tất. Giả sử các bộ khác đều khả thi thì có **15 bộ được phép hoàn tất**, không phải 15 lượt đã chạy hay 15 lượt đạt trong báo cáo ở trên.

Nếu quy tắc giữ quà vừa đổi và chỉ đủ hai lượt, thử hai bộ giống nhau trừ cách trả tiền. Với khách vãng lai nhận quà tại quầy, **trả khi nhận** phải bị ngăn hoàn tất; **trả trước** phải được phép theo mô hình. Cặp này kiểm cả chặn thiếu lẫn chặn nhầm. Một lựa chọn bị từ chối theo nghiệp vụ vẫn có hành vi để kiểm nếu thử chọn được. Khác với nó, một trình duyệt không có bản chạy trên thiết bị được xét thì không tạo được cấu hình đó để chạy.

Miền đủ nhỏ có thể kiểm hết. Nhưng 4 trình duyệt × 5 nhóm thiết bị × 3 ngôn ngữ × 4 loại tài khoản đã là 240 ứng viên nếu mọi bộ đều ghép được, chưa tính dữ liệu, trạng thái và thứ tự thao tác. Chọn theo hậu quả, thay đổi và phần ít bằng chứng; đừng biến số đếm thành số ca bắt buộc hoặc kết luận đã kiểm đủ.

## Chọn việc kiểm có ích khi thời gian có hạn

### 3. Kiểm sớm có thể giảm công làm lại

Hai điều khoản áp dụng cho cùng một lần trả hàng nhưng một điều nói hoàn phí giao, điều kia nói không. Nếu nhận ra trong lúc đọc yêu cầu, nhóm có thể làm rõ quy tắc trước khi màn hình, logic và kỳ vọng của ca dựa vào hai cách hiểu khác nhau. Nếu nhận ra muộn, có thể phải sửa cả những phần đã dựa vào chúng. **Early testing** (kiểm thử sớm) tránh được một phần công đó; không có mức tiết kiệm cố định. Kiểm hành vi hoàn tiền trên phần mềm vẫn cần thiết và có thể bắt đầu ngay khi có bản chạy phù hợp.

### 4. Khiếm khuyết có xu hướng tập trung

Một số ít thành phần có thể chiếm phần lớn khiếm khuyết được phát hiện hoặc sự cố khi vận hành. Phí giao có 6 phát hiện sau 40 lượt; đổi địa chỉ có 1 sau 2. Kiểm sâu hơn quy tắc phí có căn cứ, nhưng số lượt rất khác nhau. Không thể dùng số đếm hoặc tỉ lệ quan sát nhỏ đó để biết mật độ khiếm khuyết thực, suy vùng kia an toàn, hay khẳng định quy luật 80/20. Giữ một lượt có ý nghĩa ở nơi ít bằng chứng nếu sai sẽ gây hậu quả.

### 5. Ca cũ có thể bỏ sót hành vi mới mà vẫn có ích

Lặp đường đặt vé cũ giúp phát hiện chức năng đặt chỗ và tính tiền bị hỏng sau thay đổi: đó là **regression testing** (kiểm hồi quy). Nhưng nếu ca luôn dừng khi đặt xong, nó không thể thấy chỗ cũ có được nhả sau đổi suất. Giữ ca đặt hữu ích, thêm ca đổi suất và quan sát cả vé mới lẫn khả năng đặt lại chỗ cũ. **Tests wear out** nói về giới hạn phát hiện vấn đề mới khi cứ dùng cùng đường đi và dữ liệu, không phải cứ chạy nhiều là nên bỏ ca.

### 6. Cách kiểm thử phụ thuộc bối cảnh

Đặt bàn trong văn phòng có thể ưu tiên xung đột chỗ và giữ lịch đặt làm căn cứ. Với phân ca mà bỏ trống vị trí sẽ gián đoạn vận hành, cần kiểm lúc thay người và giữ bằng chứng ai chịu trách nhiệm ở mốc bàn giao. Hậu quả, người dùng, công cụ, thời gian và nghĩa vụ quyết định mục tiêu, độ sâu và bằng chứng phù hợp; hai ứng dụng cùng có nút “Đặt” không cần cùng cách kiểm.

## Kiểm đúng đặc tả chưa chắc đã đúng đích

### 7. Không thấy khiếm khuyết không bảo đảm sản phẩm đáp ứng nhu cầu

Cảnh báo phân ca gửi đúng mẫu và đúng lúc thì phù hợp đặc tả. Nhưng nếu ca sau cần tên người đang phụ trách để liên hệ mà mẫu không có, họ vẫn không bàn giao được theo cách cần thiết. **Verification** (xác minh theo đặc tả) và **validation** (xác nhận phù hợp khi dùng) trả lời hai câu khác nhau. **Absence-of-defects fallacy** là ngộ nhận rằng chỉ cần đạt điều đã viết thì sản phẩm sẽ đáp ứng nhu cầu. Hỏi lại nhu cầu bàn giao, không chỉ lặp ca kiểm đúng mẫu.

Nguyên lý 1 hỏi: còn gì chưa có bằng chứng ngoài các mẫu đã kiểm? Nguyên lý 7 hỏi: điều đã kiểm có phục vụ đúng nhu cầu hay không? Có thể phải làm cả hai việc: mở rộng phần quan sát và làm rõ yêu cầu thực tế.

### Áp dụng: suất ăn đổi món

Cổng đặt suất ăn quy định đặt thường phải in đúng một phiếu; khi đổi món, phiếu cho bếp phải ghi đúng tên món mới. Bếp dùng phiếu giấy và đã xác nhận cần thấy ghi chú dị ứng học sinh nhập, dù đặc tả chưa nhắc tới. Chỉ còn hai lượt nên giữ một lượt đặt thường và dành lượt kia cho đơn có ghi chú rồi đổi món.

| Lượt                               | Kỳ vọng theo đặc tả    | Quan sát                                 |
| ---------------------------------- | ---------------------- | ---------------------------------------- |
| Đặt thường                         | Đúng một phiếu.        | Có đúng một phiếu.                       |
| Đổi món trên đơn có ghi chú dị ứng | Phiếu ghi tên món mới. | Tên món đúng, ghi chú dị ứng không hiện. |

Các yêu cầu đã viết đạt ở hai mẫu này; không đủ để kết luận mọi lượt đổi món đều đúng (nguyên lý 1). Phiếu đổi món vẫn thiếu thông tin bếp cần (nguyên lý 7). Đưa phiếu cho nghiệp vụ để bổ sung tiêu chí về ghi chú rồi kiểm đúng tiêu chí đó. Lặp lại kiểm tên món không giải quyết được vấn đề.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.3 (tr. 17–18)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=17)
- [NIST SP 800-142, §3.3.1: Tổ hợp và ràng buộc](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-142.pdf#page=22)
