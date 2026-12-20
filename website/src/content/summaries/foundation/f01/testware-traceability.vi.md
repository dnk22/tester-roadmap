---
lessonId: "foundation-f01-testware-traceability"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "testware-traceability"
title: "Sản phẩm công việc kiểm thử và khả năng truy vết"
locale: "vi"
version: 1
---

**Object** là thứ đánh giá; **basis** là căn cứ để chọn điều cần kiểm và đối chiếu kỳ vọng. AC là basis khi kiểm B24, nhưng là object khi review chính AC. **Testware** là sản phẩm công việc do kiểm thử tạo ra, không phải mọi đầu vào.

- Lập kế hoạch: kế hoạch/lịch/rủi ro/tiêu chí. Theo dõi và điều chỉnh: tình trạng/quyết định. Phân tích: condition là điều cần kiểm, ví dụ mã hợp lệ; ghi chỗ thiếu căn cứ.
- Thiết kế: case thành setup, thao tác và expected; có charter, item, yêu cầu dữ liệu/môi trường. “Cần giỏ 200.000 và mã hết hạn” chưa phải dữ liệu dùng được.
- Chuẩn bị: fixture đã dựng, thủ tục, bộ ca, môi trường. Giỏ đã nạp với G10 còn hiệu lực không thay mã hết hạn. Mở/áp/ghi/xóa để hoàn nguyên là thủ tục; “Mã giảm giá” gom hai ca là suite.
- Thực thi: log giữ lượt và số thấy, result ghi so sánh/kết luận. Hoàn tất: report, evidence thiếu, hồ sơ bàn giao/cải tiến. Có thể cùng một hồ sơ.

## Hai dòng B24

Cùng giỏ 200.000 ₫, không phí, thuế hay ưu đãi khác.

| Basis/điều kiện                                    | Ca và kết quả                                                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| AC-01 v1 G10 hợp lệ giảm 10%, COND-01 mã hợp lệ    | TC-01 expected 180.000, RUN-01 actual 190.000 Fail, OBS-01; BUG-01 chỉ khi xác minh cấu hình 5% thay vì 10%. |
| AC-02 v1 mã hết hạn không giảm, COND-02 mã hết hạn | TC-02 expected 200.000; chưa chạy vì thiếu mã, không có result.                                              |

**Traceability** giúp đọc ngược từ OBS đến lượt/ca/AC đúng version. Đọc xuôi AC-01 v2 đổi mức giảm thành 15%: expected 170.000, rà condition/case/data/lượt, giữ lịch sử v1. Thiếu link không tự chứng minh app sai. Ba tập: 2/2 AC được liên kết; 1/2 ca chạy; 0/1 ca chạy đạt. Nếu hai AC là tập mục và một ca exercise đúng mục của nó, 1/2 item được kiểm dù ca đó fail. Bao phủ không là tỷ lệ đạt.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1 §1.4.3–1.4.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=20)
- [IREB CPRE Glossary: Traceability](https://cpre.ireb.org/en/downloads-and-resources/glossary)
