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

Màn hình hiện **190.000 ₫** sau khi áp mã. Muốn biết số đó đúng hay sai, trước hết hãy nêu đang kiểm thứ gì và so với đâu. Trong ví dụ, phần tính tổng giỏ của bản B24 là **đối tượng kiểm thử** (test object). Hai tiêu chí chấp nhận (AC) là **căn cứ kiểm thử** (test basis): AC-01 v1 quy định mã G10 hợp lệ giảm 10%; AC-02 v1 quy định mã hết hạn không giảm giá. Nếu việc đang làm là đọc soát văn bản AC để tìm mâu thuẫn, chính văn bản đó lại là đối tượng kiểm thử. Một thiết kế hoặc mô hình cũng có thể làm căn cứ nếu trả lời được điều cần kiểm.

Từ AC-01 v1, chọn **điều kiện kiểm thử** (test condition) COND-01: tính tổng khi mã hợp lệ. Điều kiện nói cần kiểm hành vi nào, chưa chỉ giỏ và thao tác. **Ca kiểm thử** (test case) TC-01 cụ thể hóa: dùng giỏ 200.000 ₫ chưa áp mã, không phí, thuế hay ưu đãi khác; áp G10 còn hiệu lực rồi đọc tổng. Giảm 10% tức giảm 20.000 ₫, nên kỳ vọng **180.000 ₫**. Với AC-02 v1, COND-02 là tính tổng khi mã đã hết hạn. TC-02 dùng giỏ tương đương và một mã hết hạn; tổng kỳ vọng vẫn là **200.000 ₫**.

“Cần giỏ sạch, mã hợp lệ và mã hết hạn” mới là **yêu cầu dữ liệu**. Khi đã nạp giỏ và xác nhận G10 còn hiệu lực, nhóm có **dữ liệu kiểm thử** (test data) dùng được cho TC-01, nhưng TC-02 vẫn thiếu mã hết hạn. “Cần chạy đúng B24 và nhìn được tổng” là yêu cầu môi trường; phiên đã mở và đối chiếu đúng B24 là thiết lập sẵn dùng.

## Chuẩn bị, chạy và bàn giao

**Thủ tục kiểm thử** (test procedure) nói cách tổ chức thực thi: dựng giỏ sạch, chạy TC-01, hoàn nguyên giỏ, chạy TC-02 khi có mã hết hạn rồi dọn dữ liệu. Hoàn nguyên giúp lượt sau không thừa hưởng ưu đãi của lượt trước. _Mở giỏ, áp mã, đọc tổng_ là các bước bên trong TC-01. **Bộ kiểm thử** (test suite) “Mã giảm giá” gom các thủ tục đã chọn cho đợt kiểm, gồm thủ tục chạy TC-01 và TC-02. Danh mục theo chủ đề giúp tìm ca nhưng không nói ca nào đã được chọn. Đọc thủ tục để biết thứ tự và cách chuẩn bị; đọc nhật ký để biết ca nào đã chạy.

Khi chạy TC-01, **nhật ký kiểm thử** (test log) ghi RUN-01 trên B24 và tổng 190.000 ₫. **Kết quả kiểm thử** (test result) đối chiếu số đó với 180.000 ₫: lượt không đạt (Fail), sai lệch ghi ở OBS-01. **Báo cáo kiểm thử** (test report) dùng các ghi nhận để bàn giao: một ca sai lệch, một ca chưa chạy vì thiếu dữ liệu. Nhật ký trả lời _đã làm và thấy gì_, kết quả trả lời _lượt đó có đạt không_, báo cáo trả lời _người nhận cần biết gì và kiểm tiếp gì_. Chúng có thể nằm chung trong một hồ sơ.

Các đầu ra của hoạt động kiểm thử là **sản phẩm công việc kiểm thử** (testware). Kế hoạch có thể ghi phạm vi, lịch, rủi ro và tiêu chí sẵn sàng/kết thúc. Theo dõi và điều chỉnh cập nhật tình trạng, chẳng hạn quyết định chạy TC-01 trước vì thiếu mã. Phân tích chọn điều kiện và chỗ cần làm rõ; thiết kế tạo ca, mục đo bao phủ, yêu cầu dữ liệu và môi trường. Một đề cương khám phá (test charter) có thể định hướng phiên mà không ấn định mọi bước. Chuẩn bị biến thiết kế thành dữ liệu và thủ tục chạy được; thực thi để lại nhật ký và kết quả; hoàn tất tổng hợp báo cáo, bằng chứng cần lưu và việc còn mở. Không cần một tệp cho mỗi hoạt động, và AC không tự thành testware chỉ vì được dùng làm đầu vào.

## Đọc ngược từ quan sát, đọc xuôi từ thay đổi

**Truy vết** (traceability) là giữ liên kết đủ rõ để người khác đọc lại bằng chứng, không chỉ để biết hai tài liệu có liên quan.

| Căn cứ và điều kiện                                   | Ca, kỳ vọng và bằng chứng                                           |
| ----------------------------------------------------- | ------------------------------------------------------------------- |
| AC-01 v1: G10 hợp lệ giảm 10%. COND-01: mã hợp lệ.    | TC-01: kỳ vọng 180.000 ₫. RUN-01: thấy 190.000 ₫, Fail, ghi OBS-01. |
| AC-02 v1: mã hết hạn không giảm. COND-02: mã hết hạn. | TC-02: kỳ vọng 200.000 ₫. Chưa chạy vì thiếu mã; chưa có kết quả.   |

**Đọc ngược.** Từ OBS-01, tìm RUN-01 để biết số thực tế và bản B24; mở TC-01 để biết thiết lập và kỳ vọng; lần qua COND-01 về AC-01 v1 để giải thích vì sao mốc so là 180.000 ₫. Có thể ghi và báo OBS-01 ngay, dù chưa rõ nguyên nhân. 190.000 ₫ khớp với giảm 5%, nhưng thấy một dòng cấu hình 5% chưa đủ để biết B24 có dùng dòng đó không. Trong ví dụ này, bản ghi tính tiền gắn với đúng RUN-01 trên B24 xác nhận G10 đã dùng tỷ lệ 5% từ dòng đó, giảm 10.000 ₫ trên giỏ 200.000 ₫. So với AC-01 v1, đó là căn cứ nối OBS-01 với lỗi cấu hình BUG-01; chưa giải thích vì sao tỷ lệ 5% được nhập.

### Đọc xuôi khi tiêu chí thay đổi

Nếu AC-01 v2 đổi mức giảm thành 15%, cùng giỏ giảm 30.000 ₫, kỳ vọng mới **170.000 ₫**. Lần từ quy tắc mới đến điều kiện, ca, dữ liệu cần rà và lượt phải tạo bằng chứng mới. Giữ RUN-01 là lịch sử B24/v1, không sửa kết luận cũ bằng số mới. AC-02 không tự đổi theo.

## Mẫu số nói lên điều gì?

Một ca có thể nối nhiều quy tắc nếu thật sự đánh giá từng quy tắc. Thiếu liên kết cho thấy hồ sơ chưa chỉ ra bằng chứng, không chứng minh phần mềm sai.

- **2/2 AC có ca liên kết:** đã có thiết kế cho cả hai trong phạm vi bảng.
- **1/2 ca đã chạy:** chỉ TC-01 có lượt thực thi.
- **0/1 ca đã chạy đạt:** TC-01 Fail; TC-02 chưa thực hiện, không phải Fail.
- **1/2 mục được kiểm:** nếu mỗi AC là một mục đo và chỉ đếm mục thực sự được đánh giá, thì chỉ AC-01 được tính, dù không đạt.

Không dùng tỷ lệ đạt hoặc số ca có liên kết thay cho độ bao phủ thực thi.

Với nguy cơ tính tổng cao hơn cam kết, RUN-01 ghi màn hình cao hơn kỳ vọng 10.000 ₫, chưa cho biết khách có thực sự bị thu thêm. Với nguy cơ cho hưởng mã hết hạn, TC-02 chưa chạy nên chưa có bằng chứng hành vi đó trên B24. Báo cáo cần nói đúng khoảng trống và việc kiểm tiếp, thay vì xếp toàn bộ tính năng tốt hay xấu từ một chỉ số.

**Thử áp dụng.** Quy tắc đặt hẹn v1 chỉ hiện nút Hủy khi còn ít nhất 60 phút. Lượt v1 ghi nút hiện khi còn 90 phút. V2 đổi ngưỡng thành 120 phút. Hãy lần ngược từ quan sát đến căn cứ v1 rồi lần xuôi tới bằng chứng cần thu cho v2. Lượt cũ vẫn là lịch sử: đúng theo v1 không thay cho lượt mới. Với v2, 90 phút phải không hiện nút; chọn đúng bản và quan sát lại ở điều kiện đó.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1 §1.4.1 và §1.4.3–1.4.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=19)
- [IREB CPRE Glossary: Traceability](https://cpre.ireb.org/en/downloads-and-resources/glossary)
