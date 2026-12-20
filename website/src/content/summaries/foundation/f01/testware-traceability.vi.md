---
lessonId: "foundation-f01-testware-traceability"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "testware-traceability"
title: "Sản phẩm công việc kiểm thử và khả năng truy vết"
locale: "vi"
version: 1
---

**Object** là thứ được kiểm; **basis** giúp chọn điều kiểm và đối chiếu kỳ vọng. AC là basis khi kiểm B24, là object khi review AC. **Testware** là đầu ra do kiểm thử tạo, không phải mọi đầu vào.

**Từ kế hoạch đến thiết kế.** Kế hoạch ghi lịch, rủi ro, tiêu chí. Theo dõi/điều chỉnh ghi tình trạng và quyết định. Phân tích tìm điều cần kiểm (condition), như mã hợp lệ, và ghi chỗ thiếu căn cứ. Thiết kế cho ra ca có setup, thao tác, kỳ vọng, hoặc charter, item và yêu cầu dữ liệu/môi trường. “Cần giỏ 200.000 và mã hết hạn” chưa phải dữ liệu có thể dùng.

**Từ chuẩn bị đến hoàn tất.** Chuẩn bị dựng fixture, thủ tục, bộ ca và môi trường. Giỏ đã chuẩn bị nhưng chưa áp mã; G10 còn hiệu lực sẵn riêng, chưa có mã hết hạn. Mở giỏ, áp G10, ghi tổng là bước của TC-01. Thủ tục: dựng giỏ, chạy TC-01, hoàn nguyên, chạy TC-02 khi có mã hết hạn, rồi dọn dữ liệu. Bộ “Mã giảm giá” gom ca, không tự nêu thứ tự chạy. Khi chạy, log giữ lượt và số thấy; result ghi so sánh và kết luận. Khi hoàn tất, report tổng hợp, nêu bằng chứng thiếu, giữ hồ sơ bàn giao và cải tiến. Có thể cùng một hồ sơ.

Cả hai ca dùng giỏ 200.000 ₫, không phí, thuế hay ưu đãi khác.

- **AC-01 v1:** G10 hợp lệ giảm 10%. COND-01: mã hợp lệ; TC-01: kỳ vọng 180.000. RUN-01: thấy 190.000, Fail, ghi OBS-01. Chỉ gắn BUG-01 sau khi xác minh cấu hình 5% thay vì 10%.
- **AC-02 v1:** mã hết hạn không giảm. COND-02: mã hết hạn; TC-02: kỳ vọng 200.000. Thiếu mã: chưa chạy, không có kết quả.

**Truy vết (traceability):** từ OBS lần ngược qua lượt, ca đến AC đúng phiên bản. Đọc xuôi AC-01 v2 giảm 15%: kỳ vọng 170.000; rà điều kiện, ca, dữ liệu, lượt; giữ lịch sử v1. Thiếu link không tự chứng minh app sai. Liên kết 2/2 AC; chạy 1/2 ca; đạt 0/1 ca đã chạy. Nếu hai AC là tập mục và ca đã chạy kiểm đúng mục của nó, đã kiểm 1/2 mục dù ca fail. Bao phủ không phải tỷ lệ đạt. RUN-01 cho thấy nguy cơ thu quá tiền ở TC-01; TC-02 chưa chạy nên nguy cơ cho hưởng mã hết hạn chưa được đánh giá trong lượt này.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1 §1.4.3–1.4.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=20)
- [IREB CPRE Glossary: Traceability](https://cpre.ireb.org/en/downloads-and-resources/glossary)
