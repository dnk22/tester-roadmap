---
lessonId: "foundation-f01-testware-traceability"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "testware-traceability"
title: "Sản phẩm công việc kiểm thử và khả năng truy vết"
locale: "vi"
version: 1
---

**Object** là thứ được kiểm; **basis** là căn cứ chọn điều kiểm và đối chiếu. AC là basis khi kiểm B24, là object khi review AC. **Testware** là sản phẩm do kiểm thử tạo, không phải mọi đầu vào.

**Kế hoạch đến thiết kế.** Kế hoạch ghi lịch, rủi ro, tiêu chí; theo dõi/điều chỉnh ghi tình trạng và quyết định. Phân tích chọn condition (như mã hợp lệ) và chỉ chỗ thiếu căn cứ. Thiết kế lập ca có thiết lập, thao tác, kỳ vọng; có thể thêm charter, mục đo, yêu cầu dữ liệu/môi trường. “Cần giỏ 200.000 và mã hết hạn” chưa phải dữ liệu sẵn.

**Từ chuẩn bị đến hoàn tất.** Chuẩn bị dữ liệu, thủ tục, bộ ca và môi trường. Giỏ chưa áp mã; G10 hợp lệ đã sẵn, mã hết hạn chưa có. Mở giỏ, áp G10, ghi tổng là bước trong TC-01. Thủ tục: dựng giỏ, chạy TC-01, hoàn nguyên, chạy TC-02 khi có mã hết hạn, rồi dọn. Bộ “Mã giảm giá” gom hai ca, không quy định thứ tự. Log ghi lượt và số thấy; result so sánh và kết luận; report tổng hợp, nêu bằng chứng thiếu và việc bàn giao/cải tiến. Có thể cùng một hồ sơ.

Cả hai ca dùng giỏ 200.000 ₫, không phí, thuế hay ưu đãi khác.

**AC-01 v1:** G10 giảm 10%; COND-01 là mã hợp lệ. TC-01 kỳ vọng 180.000; RUN-01 thấy 190.000, Fail, ghi OBS-01. Chỉ gắn BUG-01 sau khi xác minh cấu hình 5%. **AC-02 v1:** mã hết hạn không giảm (COND-02); TC-02 kỳ vọng 200.000, chưa chạy vì thiếu mã.

**Truy vết (traceability):** từ OBS lần ngược qua lượt, ca đến AC đúng phiên bản. Đọc xuôi AC-01 v2 giảm 15%: kỳ vọng 170.000; rà điều kiện, ca, dữ liệu, lượt; giữ lịch sử v1. Thiếu link không tự chứng minh app sai. Liên kết 2/2 AC; chạy 1/2 ca; đạt 0/1 ca đã chạy. Nếu lấy hai AC làm tập mục và ca chạy kiểm đúng mục, đã kiểm 1/2 mục dù ca không đạt. Bao phủ không phải tỷ lệ đạt. RUN-01 ghi tổng vượt kỳ vọng; TC-02 chưa chạy nên chưa có bằng chứng về nguy cơ cho hưởng mã hết hạn.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1 §1.4.3–1.4.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=20)
- [IREB CPRE Glossary: Traceability](https://cpre.ireb.org/en/downloads-and-resources/glossary)
