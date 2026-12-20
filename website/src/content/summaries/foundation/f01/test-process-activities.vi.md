---
lessonId: "foundation-f01-test-process-activities"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "test-process-activities"
title: "Quy trình và hoạt động kiểm thử"
locale: "vi"
version: 1
---

**Quy trình kiểm thử (test process)** là các nhóm việc tạo/dùng bằng chứng trong vòng đời phát triển. Có phụ thuộc nhưng có thể lặp/song song, không phải bảy cổng bắt buộc. Ví dụ B24 là bản cửa hàng, giỏ 200.000 ₫ không phí/thuế/ưu đãi khác. AC-01 v1 yêu cầu G10 hợp lệ giảm 10%; AC-02 v1 yêu cầu mã hết hạn không giảm.

| Nhóm                   | Việc và đầu ra trong ví dụ                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Lập kế hoạch           | Chọn kiểm cả hai AC, lịch và evidence cần giữ theo mục tiêu/ràng buộc.                                                           |
| Theo dõi và điều chỉnh | Phát hiện lệch vì thiếu mã hết hạn là theo dõi; chạy G10 trước và giao chuẩn bị mã là điều chỉnh. Xuyên suốt.                    |
| Phân tích              | Chọn hai điều kiện mã hợp lệ/hết hạn, làm rõ rule và khả năng quan sát.                                                          |
| Thiết kế               | Chọn giỏ, trạng thái mã, kỳ vọng 180.000 hoặc 200.000 và yêu cầu môi trường; chưa tạo dữ liệu.                                   |
| Chuẩn bị triển khai    | Nạp giỏ, chuẩn bị mã/thủ tục/nhóm ca, xác nhận B24. G10 sẵn; thiếu mã hết hạn.                                                   |
| Thực thi               | G10 ra 190.000 vs 180.000, không đạt. Mã hết hạn chưa chạy, không gán kết quả.                                                   |
| Hoàn tất               | Báo sai lệch và bằng chứng thiếu, giữ/bàn giao hồ sơ, khôi phục khi cần, kiểm dữ liệu sớm hơn lần sau. Không tự quyết phát hành. |

Thiếu mã thì tiếp tục chuẩn bị khi ca kia chạy; rule đổi thì xác nhận lại điều kiện và tính expected mới trước khi chuẩn bị, không đổi lịch sử. Môi trường dùng chung có thể buộc chia phiên và ưu tiên theo hậu quả. Đồng bộ hai màn cần mốc/build ở cả hai. Người quyết định cần biết **rule nào còn rủi ro**, không chỉ số kết quả.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.4–1.4.2 (tr. 18–20)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=18)
