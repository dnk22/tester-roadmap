---
lessonId: "foundation-f02-maintenance-testing"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "maintenance-testing"
title: "Kiểm thử trong giai đoạn bảo trì"
locale: "vi"
version: 1
---

## Khi hệ đang dùng phải thay đổi

**Maintenance testing** (kiểm thử trong giai đoạn bảo trì) xem phần thay đổi có đáp ứng kỳ vọng và phần cần giữ còn vận hành được không. Một hệ đã đưa vào sử dụng có dữ liệu và người phụ thuộc vào nó, dù giao diện không đổi.

| Lý do kích hoạt                                                                                             | Chứng cứ thích hợp                                                                                                           |
| ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Sửa đổi:** sửa gấp, cải tiến có kế hoạch, thay đổi hiệu năng hoặc khả năng bảo trì.                       | Kiểm kỳ vọng của phần sửa/cải tiến và hành vi liên quan cần giữ. Nếu sửa lỗi cụ thể, kiểm xác nhận đúng trường hợp từng sai. |
| **Đổi môi trường hoặc di chuyển:** chuyển máy chủ, nâng dịch vụ tích hợp, đổi nền tảng hoặc chuyển dữ liệu. | Kiểm cách các phần trao đổi kết quả và đối chiếu hồ sơ trước/sau ở môi trường được phép.                                     |
| **Ngừng vận hành:** dừng một hệ hay phần dịch vụ.                                                           | Nếu có yêu cầu lưu hồ sơ, cần thấy người được phép còn tìm, đọc hoặc khôi phục mẫu theo yêu cầu.                             |

Đây là ba nhóm tình huống, không phải ba bước bắt buộc. Bảo trì là bối cảnh; xác nhận và hồi quy là mục đích. Nâng cấp có thể cần kiểm thay đổi và hồi quy mà không có lỗi gốc để xác nhận.

## Phạm vi theo ảnh hưởng, không theo số màn hình đổi

Bắt đầu **phân tích ảnh hưởng** trước khi quyết định thay đổi: phần nào sẽ đổi, chỗ nào dùng kết quả của nó, người dùng và dữ liệu nào phụ thuộc vào đó? Cập nhật phạm vi khi có thêm chứng cứ sau thay đổi.

- **Rủi ro thay đổi:** hành vi nào có thể sai và hậu quả là gì?
- **Quy mô hệ hiện tại:** có bao nhiêu phần, loại hồ sơ hay hệ liên quan phải được xem xét?
- **Quy mô thay đổi:** thay đổi đụng đến một chỗ cô lập hay nhiều quy tắc, dữ liệu và chỗ kết nối?

Ba yếu tố này giải thích nên kiểm gì trước, không ấn định số ca. Kiểm phần đổi và phần không đổi nhưng phụ thuộc; báo cả phạm vi đã kiểm và phần chưa có chứng cứ.

## Đọc chứng cứ trên hai đơn thử

Shop nâng PayLab **v1 lên v2**, giao diện không đổi. Mọi hiện vật bên dưới đều là giả lập. Đối soát là đối chiếu các bản ghi về mã đơn, trạng thái và số tiền.

- **O-701, giao dịch mới 420.000 ₫:** Trước khi có thông báo kết quả, đơn phải còn chờ thanh toán. Khi PayLab báo chấp nhận, phải gắn đúng O-701, chuyển đơn sang “đã thanh toán” và có **một dòng đối soát 420.000 ₫**. Gửi lại cùng thông báo không được nhân đôi kết quả. Quan sát hai dòng 420.000 ₫ là sai lệch đối soát, không phải bằng chứng có hai giao dịch thanh toán hay thu tiền thật hai lần; chưa rõ nguyên nhân.
- **O-702, hồ sơ từ v1:** Khoản gốc là **420.000 ₫**. Khi thử hoàn một phần **90.000 ₫** trên v2, cần thấy khoản hoàn nối đúng hồ sơ của O-702 và số ròng **420.000 ₫ − 90.000 ₫ = 330.000 ₫**. Đọc được hồ sơ cũ là điều kiện cần, không chứng minh phép hoàn đã đạt.

Ưu tiên mã, số tiền, trạng thái, đối soát và việc dùng lại hồ sơ cũ trước việc kiểm chi tiết giao diện ít ảnh hưởng. Ghi rõ bản chạy, môi trường thử, mã hồ sơ và điều quan sát được.

## Sau khi chuyển hoặc tắt hệ, dữ liệu có còn dùng được?

- **Chuyển dữ liệu:** dự kiến giữ 12 mã duy nhất, đúng đơn vị tiền và trạng thái. Có 12 dòng nhưng một mã bị trùng và một mã mất thì vẫn không đạt. Kiểm theo mã đã biết, rồi đối chiếu nội dung theo mã.
- **Ngừng hệ cũ:** nếu cần tiếp tục tra một đơn đã lưu, hãy thử tìm và mở đúng hồ sơ thử bằng quyền đã chốt. Tệp lưu tồn tại chưa chứng minh hồ sơ đọc hoặc khôi phục được. Không tự đặt thời hạn giữ dữ liệu hay dùng hồ sơ thật để thử.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, mục 2.3, tr. 31](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=31): kích hoạt, phạm vi và phân tích ảnh hưởng trong bảo trì.
- [ISO/IEC/IEEE 14764:2022, phần tóm lược công khai](https://www.iso.org/standard/80710.html): phạm vi bảo trì phần mềm.
