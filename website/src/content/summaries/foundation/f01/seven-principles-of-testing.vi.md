---
lessonId: "foundation-f01-seven-principles-of-testing"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "seven-principles-of-testing"
title: "Bảy nguyên lý kiểm thử"
locale: "vi"
version: 1
---

Mười lăm lượt đặt hàng đều đạt. Báo cáo này có giá trị nếu người đọc biết **đã kiểm hành vi nào, trong điều kiện nào và so với kỳ vọng gì**. Bảy nguyên lý dưới đây giúp đọc giới hạn của bằng chứng, chọn việc đáng làm tiếp và nhận ra khi nhóm đang kiểm đúng đặc tả nhưng sai đích.

## Kết quả đã chạy cho biết đến đâu?

### 1. Kiểm thử có thể chỉ ra khiếm khuyết, không chứng minh rằng chúng không còn

Một lần hệ thống cho kết quả lệch quy tắc đã xác nhận đủ để bác câu “hành vi này luôn đúng”. Bằng chứng đó giúp tìm **khiếm khuyết** (_defect_), tức vấn đề trong sản phẩm hoặc tài liệu, nhưng chưa tự chỉ ra nguyên nhân. Các lượt đạt không có sức chứng minh ngược lại: nếu cả 15 lượt dùng cùng một loại tiền, chúng cho thấy hành vi đã kiểm phù hợp ở 15 lượt đó, không cho biết kết quả với loại tiền khác. Khi báo cáo, ghi cả điều đã thấy lẫn điều chưa có bằng chứng; không vì còn phần chưa thử mà phủ nhận giá trị của lượt đã chạy.

### 2. Kiểm hết mọi khả năng thường không khả thi

**Kiểm thử vét cạn** (_exhaustive testing_) là kiểm tất cả trường hợp trong một miền đã xác định. Xét bốn lựa chọn khi đặt hàng:

**Khách:** vãng lai hoặc thành viên; **nhận hàng:** giao tận nơi hoặc tại quầy. **Đóng hàng:** đóng thường hoặc gói quà; **thanh toán:** trả trước hoặc trả khi nhận.

Chọn một giá trị cho mỗi nhóm cho **2 × 2 × 2 × 2 = 16 bộ bốn ứng viên**. Cửa hàng cần tài khoản để giữ tại quầy món quà đã gói nhưng chưa thanh toán. Chỉ bộ **vãng lai + tại quầy + gói quà + trả khi nhận** không được hoàn tất mua hàng. Nếu mọi bộ còn lại đều khả thi thì còn **15 bộ hợp lệ**, không phải 15 lượt đã chạy. Khách vãng lai vẫn có thể nhận quà gói tại quầy nếu trả trước. Kiểm hệ thống có ngăn hoàn tất bộ không hợp lệ hay không là một mục tiêu riêng.

Miền nhỏ có thể kiểm hết. Nhưng 4 trình duyệt × 5 nhóm thiết bị × 3 ngôn ngữ × 4 loại tài khoản đã cho 240 bộ nếu các trục độc lập và mọi bộ đều khả thi, chưa tính dữ liệu, trạng thái và thứ tự thao tác. Nếu chỉ đủ hai lượt và quy tắc giữ quà vừa đổi, thử một lượt vãng lai trả khi nhận để xem hệ thống có ngăn giữ quà trái quy tắc, rồi thử một lượt vãng lai trả trước để xem hệ thống có vô tình chặn cả đường hợp lệ. Cặp này cô lập việc đổi cách trả tiền trong cùng ngữ cảnh. Các đường giao tận nơi và thành viên vẫn chưa được hai lượt này đánh giá. **Ưu tiên là chọn câu hỏi đáng trả lời trước, không phải tuyên bố đã kiểm đủ.**

## Khi nguồn lực có hạn, đổi cách kiểm ra sao?

### 3. Tìm vấn đề sớm để tránh làm lại

Hai điều khoản cùng áp dụng cho một lần trả hàng nhưng bất đồng về việc hoàn phí giao. Nếu đi tiếp, người vẽ màn hình có thể hứa hoàn phí, người viết logic không hoàn và người soạn ca dùng một kỳ vọng thứ ba. Đọc yêu cầu cùng nghiệp vụ và thống nhất quy tắc trước khi thiết kế giúp tránh phải sửa các phần đã dựa vào cách hiểu sai. Đó là ích lợi của **kiểm thử sớm** (_early testing_). Vẫn phải kiểm hành vi hoàn tiền thực tế khi có bản chạy; đọc được quy tắc đúng không chứng minh phần mềm làm đúng.

### 4. Khiếm khuyết có xu hướng tập trung

Một vài thành phần có thể chiếm phần lớn khiếm khuyết được phát hiện hoặc sự cố khi vận hành. Dùng cụm phát hiện để chọn chỗ nhìn kỹ hơn: sáu phát hiện sau 40 lượt ở phần phí giao là lý do xem lại những quy tắc phí liên quan. Nhưng một phát hiện sau hai lượt ở phần đổi địa chỉ không cho thấy nơi này an toàn hơn. Hai vùng được kiểm với mức nỗ lực khác nhau, nên số phát hiện không đo được nơi nào có mật độ khiếm khuyết cao hơn. Đây không phải quy luật 80/20; giữ những lượt kiểm có ý nghĩa ở các vùng còn ít bằng chứng, nhất là nơi sai sẽ gây hậu quả đáng kể.

### 5. Ca lặp lại có thể bớt phát hiện vấn đề mới

Các lượt đặt vé cũ kiểm việc cấp chỗ và tính tiền. Chạy lại chúng giúp phát hiện thay đổi làm hỏng hành vi vốn đúng, gọi là **kiểm hồi quy** (_regression testing_). Nhưng chúng không đi qua chỗ vừa thêm: đổi sang suất khác rồi trả chỗ cũ về kho vé. Nếu đường đi và dữ liệu giữ nguyên, lặp thêm vẫn không chạm hành vi đó. Giữ những lượt cũ còn bảo vệ chức năng quan trọng và thêm một lượt thực sự đổi suất, quan sát cả chỗ mới lẫn khả năng đặt lại chỗ cũ. Đó là ý của _tests wear out_: bổ sung theo rủi ro mới, không bỏ ca chỉ vì đã chạy nhiều.

### 6. Cách kiểm phụ thuộc bối cảnh

Đặt bàn văn phòng có thể ưu tiên tránh trùng chỗ và ghi bằng chứng gọn vì xung đột dễ xử lý. Với phân ca mà bỏ trống vị trí làm gián đoạn vận hành, kiểm kỹ lúc thay người và giữ bằng chứng ai chịu trách nhiệm tại mốc bàn giao. Cùng thao tác “Đặt” không đòi cùng độ sâu: hậu quả, nhu cầu, thời gian và nghĩa vụ định hướng việc cần kiểm.

## Đúng quy tắc có đủ không?

### 7. Hệ thống có thể đúng đặc tả mà vẫn không đáp ứng nhu cầu

Ví dụ phần mềm gửi cảnh báo phân ca đúng mẫu và đúng lúc, nhưng ca sau cần tên người đang phụ trách để bàn giao mà mẫu không có. **Xác minh theo đặc tả** (_verification_) trả lời cảnh báo có đúng điều đã viết; **xác nhận sự phù hợp khi dùng** (_validation_) hỏi người nhận có thực hiện được việc cần làm. Nếu thiếu tên người phụ trách, lặp lại ca kiểm đúng mẫu không giải quyết được khoảng trống. Cần làm rõ nhu cầu với nghiệp vụ rồi xác định bằng chứng dùng để kiểm đích đó. Đây là ngộ nhận _absence-of-defects fallacy_: đúng đặc tả không đủ để bảo đảm sản phẩm có ích trong thực tế.

**Nguyên lý 1 hỏi ta biết gì về khiếm khuyết ngoài các lượt đã kiểm. Nguyên lý 7 hỏi điều đã đem kiểm có đáp ứng việc người dùng cần không.** Đó là hai câu hỏi khác nhau và có thể cùng xuất hiện.

## Áp dụng: chỉ còn hai lượt trước khi bàn giao

Cổng đặt suất ăn ở trường vừa đổi cách in phiếu khi học sinh sửa món. Đặc tả yêu cầu đặt thông thường in đúng một phiếu; nếu đổi món, phiếu cho bếp phải ghi tên món mới. Bếp dùng phiếu giấy và đã xác nhận cần thấy ghi chú dị ứng học sinh nhập; yêu cầu này chưa có trong đặc tả. Chỉ còn hai lượt: giữ một lượt đặt thông thường để bắt trường hợp một suất bị in hai phiếu, và dành lượt kia cho đơn có ghi chú dị ứng rồi đổi món. Lượt đầu in đúng một phiếu; lượt đổi in đúng tên món mới nhưng không có ghi chú.

Hai tiêu chí đã đạt **ở hai mẫu này**; chưa thể nói mọi cách đổi món đều đúng (nguyên lý 1). Phiếu thiếu ghi chú dù đúng tên món vẫn không đáp ứng việc bếp cần (nguyên lý 7). Gửi phiếu cho nghiệp vụ để làm rõ tiêu chí dị ứng; kiểm thêm tiêu chí đó, không chỉ lặp lại ca tên món.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.3 (tr. 17–18)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=17)
