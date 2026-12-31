---
lessonId: "foundation-f05-configuration-management"
domainId: "foundation"
moduleId: "foundation-f05"
slug: "configuration-management"
title: "Quản lý cấu hình"
locale: "vi"
version: 1
---

## Quản lý cấu hình giúp giữ đúng ý nghĩa của kết quả

**Configuration Management** (quản lý cấu hình) giúp nhận diện, kiểm soát và theo dõi thay đổi của những sản phẩm công việc cần quản lý. Mỗi **Configuration Item** (mục có danh tính, phiên bản và thay đổi được theo dõi) có thể là tài liệu yêu cầu, phần mềm, môi trường, kế hoạch, ca kiểm thử, dữ liệu hay kết quả. Một mục phức tạp như môi trường kiểm thử cần chỉ rõ cả phiên bản và mối liên hệ của các phần cấu thành.

**Baseline** là bộ mục cùng phiên bản đã được phê duyệt cho phần việc đang xét. Khi cần thay đổi bộ này, nhóm xem xét ảnh hưởng, phê duyệt theo quy trình đã thống nhất, ghi lại bộ mới và giữ thông tin bộ cũ. Nếu các thành phần cũ còn sẵn có và được phép sử dụng, nhóm có thể dựng lại điều kiện cũ để tái hiện kết quả.

## Ví dụ: lần theo một kết quả không đạt

Project B là cửa hàng giả lập. B02 v2 là nhãn phiên bản tài liệu minh họa, không đổi quy tắc phí: thành viên hoặc khách có tiền hàng từ 500.000 đồng trở lên được miễn phí; còn lại trả 30.000 đồng.

| Lần theo TC05    | Hồ sơ đã ghi                                                                                             |
| ---------------- | -------------------------------------------------------------------------------------------------------- |
| Bản và điều kiện | Checkout trên TEST, nhãn 1.4.2; chưa ghi giá trị cờ tính năng và chi tiết cấu hình.                      |
| Ca và dữ liệu    | Giỏ hợp lệ, khách không phải thành viên, tiền hàng 499.000 đồng; mở màn hình xem lại trước khi xác nhận. |
| Kết quả giả lập  | Dòng TC05 ghi mong đợi 30.000 đồng, quan sát 0 đồng: Fail (không đạt).                                   |

**Traceability** (khả năng lần theo mối liên hệ giữa các sản phẩm công việc) giúp đọc ngược từ kết quả tới quy tắc và điều kiện đã dùng, hoặc đọc xuôi từ một thay đổi tới các ca, kết quả có thể bị ảnh hưởng. Lần được về hồ sơ chưa chắc đã đủ dữ liệu để tái hiện.

Tên TEST hay nhãn 1.4.2 không tự xác nhận đúng gói phần mềm. Khi cần, hãy tra **Build ID** (mã nhận diện lần dựng hoặc gói phần mềm) đã dùng. **Feature Flag** (thiết lập điều khiển việc mở tính năng theo đối tượng hoặc điều kiện) có thể đổi hành vi ngay cả trên cùng một build. Nếu cờ dùng để chọn nhánh hiện phí đã đổi, cần xác nhận đúng bản và cấu hình rồi kiểm lại TC05. Việc thiếu giá trị cờ cũ không chứng minh cờ gây lỗi.

## Đánh giá khả năng dùng lại kết quả

Một thay đổi khác: giả sử đợt sau nhóm dùng ca TC06 với giỏ hợp lệ của khách không phải thành viên, tiền hàng đúng 500.000 đồng. Theo B02, giỏ đó phải có phí 0 đồng, khác mức mong đợi 30.000 đồng của TC05. Dòng Fail cũ không cho biết TC06 sẽ cho kết quả gì trong đợt giả định này; chưa có quan sát mới.

Khi đánh giá ảnh hưởng của một thay đổi, lần từ mục đã đổi đến những ca và hành vi liên quan. Xác minh phần thông tin còn thiếu với người phụ trách hoặc kiểm lại phần có thể bị ảnh hưởng. Kết quả cũ vẫn thuộc bộ điều kiện đã sử dụng lần đó.

Chỉ cân nhắc dùng lại kết quả cho phần không bị ảnh hưởng khi có bằng chứng đủ về sự tương đương và quy định dự án cho phép.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §5.4: Quản lý cấu hình](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=56)
- [ISTQB CTFL v4.0.1, §1.4.4: Khả năng truy vết](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=20)
