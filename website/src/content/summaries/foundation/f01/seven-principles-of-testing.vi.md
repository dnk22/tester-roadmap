---
lessonId: "foundation-f01-seven-principles-of-testing"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "seven-principles-of-testing"
title: "Bảy nguyên lý kiểm thử"
locale: "vi"
version: 1
---

1. **Kiểm thử có thể chỉ ra khiếm khuyết, nhưng không chứng minh rằng không còn khiếm khuyết.** 15 lượt đạt với một loại tiền không cho biết hành vi với loại tiền khác.
2. **Vét cạn thường không khả thi.** 2 loại khách × 2 cách nhận × 2 cách đóng × 2 cách trả = 16 bộ bốn. Nếu chỉ bộ _vãng lai + tại quầy + gói quà + trả khi nhận_ không thể hoàn tất vì cần tài khoản để giữ quà gói sẵn chưa thanh toán tại quầy, còn 15 bộ hợp lệ; không loại khách vãng lai khỏi mọi bộ. Trạng thái và chuỗi thao tác làm quy mô tăng tiếp; chọn theo mục tiêu/rủi ro, miền nhỏ hữu hạn vẫn có thể kiểm hết.
3. **Kiểm thử sớm giúp tránh làm lại.** Thống nhất hai điều khoản trả hàng mâu thuẫn trước thiết kế để chúng không lan sang giao diện, logic và ca kiểm. Vẫn kiểm hành vi khi có bản chạy.
4. **Khiếm khuyết có thể tập trung.** Một số ít thành phần có thể chứa phần lớn khiếm khuyết được phát hiện hoặc là nơi phát sinh phần lớn sự cố khi vận hành. Đây là tín hiệu để ưu tiên, không phải quy luật 80/20. 6 phát hiện sau 40 lượt kiểm phí giao và 1 phát hiện sau 2 lượt kiểm đổi địa chỉ đến từ mức kiểm khác nhau: không suy ra mật độ, cũng không vì thế mà bỏ kiểm đổi địa chỉ.
5. **Ca lặp lại dễ bỏ qua hành vi mới.** Ca đặt vé cũ không chạm đổi suất. Giữ ca cũ để kiểm hồi quy, thêm ca thực sự chạm luồng mới.
6. **Cách kiểm tùy bối cảnh.** Đặt bàn nội bộ có thể chỉ cần bằng chứng gọn về xung đột; phân ca mà bỏ người bàn giao gây gián đoạn có thể cần tiêu chí, biến thể và bằng chứng chặt hơn.
7. **Đúng đặc tả vẫn có thể sai đích.** Cảnh báo phân ca đúng mẫu nhưng thiếu tên người phụ trách mà ca sau cần; ngoài đặc tả phải kiểm sự phù hợp với việc sử dụng.

**1 và 7 có thể cùng đúng:** chưa thấy lỗi không có nghĩa là hết lỗi; đúng đặc tả vẫn có thể bỏ sót nhu cầu.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.3 (tr. 17–18)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=17)
