---
lessonId: "foundation-f01-testware-traceability"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "testware-traceability"
title: "Sản phẩm công việc kiểm thử và khả năng truy vết"
locale: "vi"
version: 2
---

## Từ quy tắc đến một ca có thể chạy

Bạn đọc hồ sơ giả lập: màn hình hiện **190.000 ₫** sau khi áp mã. Để so được số đó, cần biết đang kiểm gì và dựa vào đâu. **Đối tượng kiểm thử (test object)** là phần tính tổng giỏ trên bản B24. Hai tiêu chí chấp nhận (AC) là **căn cứ kiểm thử (test basis)**: AC-01 v1 quy định G10 hợp lệ giảm 10%; AC-02 v1 quy định mã hết hạn không giảm. Nếu soát chính văn bản AC để tìm mâu thuẫn, AC lại là đối tượng. Một mô hình hoặc thiết kế cũng có thể làm căn cứ nếu phù hợp với mục tiêu.

**Điều kiện kiểm thử (test condition)** nói hành vi cần kiểm. COND-01 là tính tổng khi mã hợp lệ; COND-02 là khi mã hết hạn. **Ca kiểm thử (test case)** cụ thể hóa thiết lập, thao tác và kỳ vọng. TC-01 dùng giỏ sạch 200.000 ₫, không phí, thuế hay ưu đãi khác; áp G10 còn hiệu lực rồi đọc tổng. Giảm 20.000 ₫, nên kỳ vọng **180.000 ₫**. TC-02 dùng giỏ tương đương với mã hết hạn, kỳ vọng **200.000 ₫**.

## Mỗi sản phẩm giúp làm một việc

| Khi cần...                     | Nhìn vào...                                                                                                                                                                                                                |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Biết ca đã sẵn sàng chưa       | “Cần giỏ sạch, mã hợp lệ và mã hết hạn” là yêu cầu dữ liệu. Giỏ đã nạp đúng và G10 còn hiệu lực là **dữ liệu kiểm thử (test data)**. Nhóm đã mở và xác minh đúng B24, nhưng vẫn thiếu mã hết hạn.                          |
| Biết chạy có thứ tự ra sao     | **Thủ tục kiểm thử (test procedure)**: dựng giỏ sạch, chạy TC-01, hoàn nguyên giỏ, chạy TC-02 khi có mã hết hạn, rồi dọn dữ liệu. Áp G10 là thao tác trong TC-01; hoàn nguyên giữ cho ca sau không thừa hưởng ưu đãi.      |
| Biết đợt này chọn phần nào     | **Bộ kiểm thử (test suite)** tập hợp thủ tục đã chọn cho đợt kiểm. Danh mục ca nhằm giúp tìm, chưa nói ca nào đã chọn hay đã chạy. **Test charter** là đề cương nêu mục đích/phạm vi khám phá, không ấn định hết thao tác. |
| Biết đã làm gì và có đạt không | **Nhật ký (test log)** ghi RUN-01, B24 và tổng hiện 190.000 ₫. **Kết quả kiểm thử (test result)** so với 180.000 ₫: không đạt (Fail), ghi sai lệch OBS-01.                                                                 |
| Bàn giao cho đồng đội          | **Báo cáo kiểm thử (test report)** tổng hợp một ca không đạt, một ca chưa chạy và việc cần làm tiếp. Nhật ký, kết quả và báo cáo có thể cùng nằm trong một hồ sơ.                                                          |

**Sản phẩm công việc kiểm thử (testware)** là đầu ra do các hoạt động kiểm thử tạo. Một AC có sẵn không tự thành testware vì được dùng làm đầu vào. Không cần một tệp cho mỗi loại sản phẩm.

- **Để quyết định kiểm gì:** Lập kế hoạch tạo kế hoạch, lịch, danh sách rủi ro và tiêu chí bắt đầu/kết thúc. Theo dõi và điều chỉnh ghi tình trạng thực tế và quyết định đổi thứ tự khi thiếu mã. Phân tích xác định điều kiện cần kiểm và ghi chỗ chưa rõ trong căn cứ.
- **Để chuẩn bị một lượt có thể chạy:** Thiết kế tạo ca, đề cương khám phá, mục đo bao phủ và yêu cầu dữ liệu/môi trường. Chuẩn bị tạo dữ liệu, thủ tục, bộ kiểm thử, lịch chạy và thiết lập chạy được.
- **Để đọc lại và bàn giao:** Thực thi để lại nhật ký, kết quả và sai lệch. Hoàn tất tổng hợp báo cáo, lưu bằng chứng, ghi việc còn mở và đề xuất cải thiện.

## Đọc hồ sơ theo đúng phiên bản

**Truy vết (traceability)** là xác lập và giữ liên kết đủ rõ để tìm được mục liên quan, kể cả căn cứ theo phiên bản và bằng chứng của đúng lượt.

| Căn cứ và điều kiện                                   | Ca, kỳ vọng và bằng chứng                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------- |
| AC-01 v1: G10 hợp lệ giảm 10%. COND-01: mã hợp lệ.    | TC-01, kỳ vọng 180.000 ₫. RUN-01 trên B24: màn hình hiện 190.000 ₫, Fail, ghi OBS-01. |
| AC-02 v1: mã hết hạn không giảm. COND-02: mã hết hạn. | TC-02, kỳ vọng 200.000 ₫. Thiếu mã hết hạn nên chưa chạy và chưa có kết quả.          |

**Đọc ngược.** Từ OBS-01, mở RUN-01 để xác nhận bản chạy và quan sát; qua TC-01 và COND-01 về AC-01 v1 để hiểu vì sao phải so với 180.000 ₫. Báo được sai lệch trước khi biết nguyên nhân. Số 190.000 ₫ và một dòng cấu hình 5% chưa đủ chứng minh B24 dùng dòng đó. Bản ghi tính tiền của chính RUN-01 xác nhận G10 đã lấy 5% từ dòng cấu hình đó, giảm 10.000 ₫ trên giỏ 200.000 ₫. Nhờ bằng chứng này mới nối được OBS-01 với lỗi cấu hình BUG-01. Chưa biết vì sao cấu hình thành 5% hoặc khách có thực sự bị thu thêm không.

**Đọc xuôi.** AC-01 v2 đổi mức giảm thành 15%. Cùng giỏ sạch: giảm 30.000 ₫, kỳ vọng **170.000 ₫**. Rà điều kiện mã hợp lệ, TC-01 và dữ liệu rồi tạo lượt mới đúng bản áp dụng v2. RUN-01 vẫn là lịch sử B24/v1, với kỳ vọng 180.000 ₫; nó không thay cho bằng chứng của v2. AC-02 không tự đổi theo. Nếu thiếu liên kết, tìm hồ sơ đúng phiên bản trước khi suy có người đã hay chưa thử.

## Chọn mẫu số trước khi báo cáo

**Độ bao phủ (coverage)** cần tập đếm và tiêu chí rõ. Chọn mỗi AC trong phạm vi là một **mục đo bao phủ (coverage item)**, ta có ở B24:

- **2/2 AC có ca liên kết:** hai tiêu chí đều có thiết kế.
- **1/2 ca đã chạy:** chỉ TC-01 có lượt thực thi.
- **1/2 AC được đánh giá:** RUN-01 thực sự so kết quả với AC-01 v1. Không đạt vẫn là đã đánh giá.
- **0/1 ca đã chạy đạt:** TC-01 không đạt; TC-02 chưa chạy không phải ca Fail.

Một ca có thể đánh giá nhiều AC nếu từng điểm kiểm thực sự được thực hiện và đem so; cùng màn hình hoặc có liên kết thiết kế chưa đủ. Báo cáo rủi ro riêng: B24 ghi tổng hiển thị cao hơn kỳ vọng 10.000 ₫; chưa có bằng chứng B24 xử lý mã hết hạn ra sao. Truy vết giúp chọn việc kiểm tiếp, đánh giá ảnh hưởng và đối chiếu hồ sơ; không tự chứng minh chất lượng hoặc tuân thủ.

**Đổi bối cảnh.** Quy tắc đặt hẹn v1 chỉ hiện nút Hủy khi còn ít nhất 60 phút. Lượt áp dụng v1 ghi nút hiện lúc còn 90 phút. Khi v2 đổi ngưỡng thành 120 phút, giữ kết luận đúng theo v1 cho lượt cũ; không kiểm lại bằng cách thay ngưỡng ngay trong hồ sơ. Trên bản áp dụng v2, cần quan sát lại ở điều kiện còn 90 phút, khi nút được kỳ vọng không hiện.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1 §1.4.1 và §1.4.3–1.4.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=19)
- [IREB CPRE Glossary: Traceability](https://cpre.ireb.org/en/downloads-and-resources/glossary)
