---
lessonId: "foundation-f02-testing-in-devops-continuous-delivery"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "testing-in-devops-continuous-delivery"
title: "Kiểm thử trong DevOps và phát hành liên tục"
locale: "vi"
version: 1
---

**DevOps** phối hợp phát triển, kiểm thử và vận hành để giao phần mềm tin cậy. **CI (tích hợp liên tục)** thường xuyên ghép thay đổi nhỏ vào kho chung, tạo bản chạy và kiểm. Mỗi kết quả chỉ có nghĩa với bản, dữ liệu, căn cứ và phạm vi đã kiểm.

## Hai tín hiệu trên cùng một bản

Ở kho giả định, **A17** là mã bản chạy; **staging** là môi trường diễn tập ngoài môi trường thật; **SKU** là mã mặt hàng dạng chữ. Dữ liệu Z3 đã xác nhận ở khu A: `0007` (5) và `0042` (12) đã duyệt; `0099` (8) nháp. Quy tắc xuất chỉ lấy dòng đã duyệt, giữ số 0 đầu SKU, không quan trọng thứ tự.

| A17                          | Bằng chứng                                                       |
| ---------------------------- | ---------------------------------------------------------------- |
| Kiểm nhanh khi tích hợp      | 18/18 qua, kể cả chuyển riêng dòng `0042` vào tệp.               |
| EX-02, bắt buộc trên staging | Mong đợi `0007`: 5 và `0042`: 12; tệp mô phỏng chỉ có `0007`: 5. |

**EX-02 không đạt; giữ A17.** Dòng nháp được loại nhưng thiếu `0042`. Kiểm riêng một dòng không qua bước chọn nhiều dòng, nên hai tín hiệu không mâu thuẫn, chưa rõ nguyên nhân. Dùng chung hồ sơ: phát triển xem logic, tester đối chiếu quy tắc/dữ liệu, vận hành xác nhận môi trường.

Nạp Z3 lỗi thì EX-02 chưa chạy, chưa thể kết luận thiếu dòng. Sau xử lý, kiểm EX-02 trên đúng ứng viên; **đổi mã thì bản mới cần kết quả mới**. Khi EX-02 đã đạt, quan sát người thử ở **360 px** tìm và dùng nút “Tải bảng đếm” không bị khuất/cắt, phân biệt đang tải với đã xong. Cả hai lượt sau xử lý chưa chạy.

Tự động hóa phép so tệp giúp lặp nhanh, giảm công tay; người thao tác cho bằng chứng giao diện. Công cụ, dữ liệu và bộ kiểm cần duy trì; kiểm chập chờn, điều kiện không đại diện dễ gây hiểu sai. **Kiểm thử liên tục** kết hợp các lượt phù hợp ở nhiều mốc, không phải một bước cố định.

## Sẵn sàng, cài mã và mở quyền dùng

**Continuous delivery** giữ bản có thể cài an toàn khi cần, có thể vẫn chờ duyệt từng lần. **Continuous deployment** tự cài bản đạt điều kiện vào môi trường thật, không duyệt thủ công riêng từng bản.

Ở bản khác A17 (giả định), đã cài nhưng công tắc tắt: người dùng thường chưa dùng tính năng mới. Nếu được phép mở cho nhóm thử, có thể theo dõi lượt xuất và việc thiếu dòng. Chỉ biết mã đã cài không suy ra chính sách cài tự động; chưa có quan sát cài, mở hay theo dõi thật.

## Nhìn lại bằng một phép đo rõ

**Retrospective (nhìn lại cách làm)** sau vòng lặp, đợt phát hành hoặc khi cần: chọn cải tiến quy trình, đo lại, không đổ lỗi.

**Ví dụ giả định khác A17:** hai thay đổi xuất bảng tương đương chờ staging. Đo từ khi bản sẵn sàng và có yêu cầu kiểm đến kết quả staging đầu tiên đã chạy, đúng bản, dữ liệu và phép kiểm, đủ để hành động. 09:00 đến 09:45: **45 phút**; 10:10 đến 11:00: **50 phút**. Yêu cầu 14:00, báo lỗi chuẩn bị 14:05, kết quả dùng được 14:20: **20 phút**. Kết quả không đạt vẫn tính nếu dùng được; tin lỗi chuẩn bị và kiểm nhanh xanh chưa kết thúc phép đo.

Tester Linh cùng vận hành xác nhận staging/dữ liệu trước hai lượt tương đương kế tiếp. So lại với cùng mốc và phép kiểm; ghi riêng lượt thiếu kết quả hoặc không tương đương. Chưa đo lại. Nếu còn mục tiêu kiểm nhanh đúng hạn, đo riêng, xét cả hai điều kiện.

**Độ đầy đủ báo cáo:** trong bốn lỗi staging tương đương A14–A17, chỉ báo cáo đầu A15 đủ mã bản, dữ liệu, lượt kiểm lỗi (**1/4**); Z3 ở chỗ khác không bù A17. Linh cùng phát triển và vận hành đề xuất thêm ba trường vào mẫu báo cáo đầu trước vòng sau. Đếm báo cáo đầu đủ của bốn lỗi tương đương tiếp theo, mục tiêu **4/4**, chưa đo lại. Hai trong ba đủ thì ghi **2/3**, chưa kết luận đạt; không pha lượt không lỗi. Tỷ lệ này không đo thời gian phản hồi, độ tin cậy bản chạy hay công sức.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §2.1.4 và §2.1.6](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=26): phản hồi khi giao phần mềm và buổi nhìn lại.
- [DORA: Continuous delivery](https://dora.dev/capabilities/continuous-delivery/): giữ phần mềm có thể triển khai khi cần.
- [Pete Hodgson: Release Toggles](https://martinfowler.com/articles/feature-toggles.html#ReleaseToggles): tách cài mã và mở tính năng.
