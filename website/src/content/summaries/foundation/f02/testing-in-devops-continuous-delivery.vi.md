---
lessonId: "foundation-f02-testing-in-devops-continuous-delivery"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "testing-in-devops-continuous-delivery"
title: "Kiểm thử trong DevOps và phát hành liên tục"
locale: "vi"
version: 1
---

DevOps là cách phát triển, kiểm thử và vận hành cùng tạo phản hồi để giao phần mềm tin cậy. **CI (tích hợp liên tục)** ghép thay đổi nhỏ vào kho chung, tạo bản chạy và trả kết quả của các kiểm tra. Mỗi kết quả cho biết **bản nào, dữ liệu nào, kỳ vọng nào, kiểm việc gì**, không phải dấu chứng nhận cả sản phẩm.

## Vì sao cả xanh lẫn đỏ đều có ích?

Trong ví dụ kho, **A17** là mã một bản chạy cụ thể. **Staging** là môi trường diễn tập ngoài môi trường thật; **SKU** là mã mặt hàng dạng chữ.

Dữ liệu staging **Z3** của A17 đã được xác nhận riêng: khu A có `0007` (5) và `0042` (12) đã duyệt, cùng `0099` (8) là nháp. Quy tắc xuất chỉ lấy dòng đã duyệt, giữ các số 0 đầu mã SKU, không quan trọng thứ tự.

| A17                               | Bằng chứng trong tình huống                                         |
| --------------------------------- | ------------------------------------------------------------------- |
| Kiểm nhanh khi tích hợp           | 18/18 qua, kể cả lượt chuyển riêng dòng `0042` thành chữ trong tệp. |
| EX-02, lượt bắt buộc trên staging | Mong đợi `0007`: 5 và `0042`: 12. Tệp mô phỏng chỉ có `0007`: 5.    |

Dòng nháp đã được loại nhưng còn thiếu một dòng duyệt, nên **EX-02 không đạt; giữ A17**. Kiểm riêng một dòng không đi qua bước chọn nhiều dòng; kết quả không mâu thuẫn và chưa chỉ ra nguyên nhân. Chia sẻ cùng hồ sơ để phát triển xem logic, tester đối chiếu quy tắc/dữ liệu, vận hành xác nhận môi trường.

Nếu chuẩn bị Z3 lỗi và EX-02 chưa chạy, chưa có tệp để kết luận thiếu dòng. Sau xử lý, chạy lại EX-02 trên đúng ứng viên đủ điều kiện, **tạo bằng chứng mới trên bản mới nếu mã đổi**. Không dùng kết quả A17 để xác nhận bản đã sửa. Trên đúng ứng viên có EX-02 đã được xác minh, kiểm tiếp ở **360 px**: nút “Tải bảng đếm” không bị khuất/cắt và trạng thái đang tải khác đã xong. Cả lượt EX-02 sau xử lý và 360 px **chưa chạy**.

Kiểm tệp lặp lại tốt bằng tự động hóa; người thao tác cho bằng chứng về giao diện. Công cụ, dữ liệu và bộ kiểm đều cần duy trì; kiểm chập chờn hoặc môi trường không đại diện dễ gây hiểu sai. **Kiểm thử liên tục** kết hợp các lượt phù hợp ở nhiều thời điểm, không phải một bước cố định.

## Sẵn sàng, cài mã và mở quyền dùng

**Continuous delivery** giữ bản có thể triển khai an toàn khi cần, có thể vẫn cần duyệt một lần cài. **Continuous deployment** tự cài lên môi trường thật khi bản đạt các điều kiện đặt trước, không duyệt thủ công từng bản; các điều kiện vẫn còn.

Với một **ứng viên khác A17, giả định** đủ điều kiện và được cài, công tắc tắt vẫn giữ tính năng mới ngoài tầm truy cập của người dùng thường. Mở cho nhóm thử là một quyết định khác; nếu được phép có thể quan sát kết quả xuất và việc thiếu dòng ở nhóm đó. Không có kết quả cài, mở hay theo dõi thật trong ví dụ. Chỉ biết mã đã cài chưa đủ để nói chính sách cài là tự động.

## Nhìn lại bằng một phép đo rõ

**Retrospective (nhìn lại cách làm)** là chọn một việc để cải tiến quy trình và đo lại, không phải tìm người có lỗi. Có thể làm sau một vòng lặp, một đợt phát hành hoặc khi cần.

**Ví dụ giả định riêng, không phải số đo A17.** Hai thay đổi xuất bảng tương đương phải chờ staging. Từ lúc bản đã sẵn sàng và đội yêu cầu kiểm đến khi nhận kết quả staging đầu tiên gắn đúng bản, dữ liệu và phép kiểm đã chạy: **09:00 → 09:45 (45 phút)** và **10:10 → 11:00 (50 phút)**. Kết quả không đạt vẫn tính nếu dùng được; tin lỗi chuẩn bị hoặc kiểm nhanh xanh không phải mốc kết thúc.

Tester Linh phối hợp với vận hành xác nhận staging và dữ liệu trước hai lượt tương đương tiếp theo. Sau hai lượt, đối chiếu khoảng chờ bằng cùng mốc và cùng loại phép kiểm; ghi riêng lượt không có kết quả hoặc không tương đương. Chưa đo lại, không kết luận nhanh hơn. Nếu còn mục tiêu giữ kiểm nhanh đúng hạn, đo riêng và đánh giá cả hai điều kiện.

**Đừng nhầm với độ đầy đủ báo cáo.** Trong bốn báo cáo đầu ở các lượt lỗi staging tương đương A14–A17, chỉ A15 có đủ mã bản, dữ liệu và lượt kiểm lỗi (**1/4**). Linh cùng phát triển và vận hành đề xuất thêm ba trường vào mẫu báo cáo đầu trước vòng sau, xem báo cáo đầu của từng lượt trong bốn lượt lỗi tương đương tiếp theo, mục tiêu **4/4 đủ**, chưa đo lại. Nếu hai trong ba đủ thì ghi **2/3**, chưa kết luận đạt. Không pha lượt không lỗi. Tỷ lệ này không đo thời gian phản hồi, độ tin cậy của bản chạy hay tổng công sức.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §2.1.4 và §2.1.6](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=26): phản hồi khi giao phần mềm và buổi nhìn lại.
- [DORA: Continuous delivery](https://dora.dev/capabilities/continuous-delivery/): giữ phần mềm có thể triển khai khi cần.
- [Pete Hodgson: Release Toggles](https://martinfowler.com/articles/feature-toggles.html#ReleaseToggles): tách cài mã và mở tính năng.
