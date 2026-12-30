---
lessonId: "foundation-f05-test-case-prioritization"
domainId: "foundation"
moduleId: "foundation-f05"
slug: "test-case-prioritization"
title: "Ưu tiên Test Case"
locale: "vi"
version: 1
---

## Điều gì đáng kiểm trước?

Một **Test Case** (mô tả cách kiểm thử một tình huống, gồm dữ liệu và kết quả mong đợi) giúp bạn thực hiện một công việc cụ thể. Khi không thể chạy hết, **Test Case Prioritization** (sắp thứ tự chạy các ca để sớm có thông tin nhóm cần) giúp bạn chọn phần sẽ kiểm trước và giải thích phần phải dời lại.

- **Theo rủi ro:** Chạy trước ca kiểm những rủi ro quan trọng nhất theo kết quả đánh giá. Ví dụ, nhóm lo việc tính sai phí hơn việc hiển thị phí chậm.
- **Theo độ bao phủ:** So số mục mỗi ca kiểm theo cùng một tiêu chí. Nếu đã xếp một số ca, có thể ưu tiên ca bổ sung nhiều mục chưa có trong lịch nhất.
- **Theo mức ưu tiên của yêu cầu:** Chạy trước các ca gắn với yêu cầu mà các bên liên quan xếp cao hơn. Nếu hai yêu cầu ngang mức, có thể dùng rủi ro hoặc nhu cầu biết sớm kết quả để phân thứ tự. Mức ưu tiên của yêu cầu không phải điểm rủi ro.

Thứ tự đó còn phải vừa thời gian và đúng điều kiện chạy. Kiểm tra dữ liệu, người, công cụ và môi trường có sẵn lúc nào. Nếu ca ưu tiên hơn cần trạng thái do ca khác tạo ra, xếp ca tạo trạng thái trước.

## Đếm đúng phần sẽ kiểm

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm theo tiêu chí đang xét) cần có tiêu chí và mẫu số rõ ràng. Trong lúc xếp lịch, bạn chỉ tính **độ bao phủ dự kiến**, chưa có kết quả chạy. Chẳng hạn, cửa hàng giả lập Project B miễn phí giao hàng nếu khách là thành viên hoặc tiền hàng từ 500.000 đồng trở lên; nếu không, phí là 30.000 đồng. Theo tiêu chí **bốn quy tắc tính phí B02**, cần phân biệt bốn trường hợp:

| Quy tắc | Thành viên? | Tiền hàng từ 500.000 đồng? |
| ------- | ----------- | -------------------------- |
| 1       | Có          | Có                         |
| 2       | Có          | Không                      |
| 3       | Không       | Có                         |
| 4       | Không       | Không                      |

Giả sử ba cụm kiểm tra đều sẵn sàng và tốn thời gian tương đương. Cụm A kiểm quy tắc 1, 2, 3; B kiểm 1, 2; C kiểm 4. Nếu xét từng cụm riêng, số mục lần lượt là 3, 2, 1, nên có thể xếp A, rồi B, rồi C. Theo **Additional Coverage Prioritization** (ưu tiên cách kiểm bổ sung nhiều mục chưa phủ nhất), sau A bạn chọn C: C thêm quy tắc 4, còn B thêm 0. A và C phủ 4/4 quy tắc trong lịch, không phải 4/4 ca đạt. Chỉ đếm một lần mỗi mục trùng và không gộp tỷ lệ của các tiêu chí khác nhau.

## Ví dụ: xếp ba ca trong 45 phút

Một tester có 45 phút trên môi trường kiểm thử, chạy lần lượt. Nhóm muốn xem phí ngay dưới ngưỡng và kiểm thanh toán rồi nhận hàng trên cùng một đơn. Mỗi số phút chỉ là ước lượng để chạy ca.

| Ca   | Dữ liệu, thao tác và kết quả mong đợi                                                                     | Phút |
| ---- | --------------------------------------------------------------------------------------------------------- | ---- |
| TC05 | Khách không phải thành viên, 499.000 đồng. Phí phải là 30.000 đồng ở màn hình xem lại trước xác nhận đơn. | 12   |
| TC07 | Thanh toán giả lập đơn Chờ thanh toán. Đơn phải chuyển sang Đã thanh toán.                                | 15   |
| TC08 | Nhận hàng trên cùng đơn sau TC07. Đơn phải chuyển sang Hoàn tất.                                          | 15   |

Nếu sai phí là rủi ro được đánh giá cao hơn, xếp **TC05, rồi TC07, rồi TC08** để xem phí trước. Lịch dùng 12 + 15 + 15 = 42 phút, còn 3 phút. Nếu hai yêu cầu ngang mức và nhóm cần biết về luồng trạng thái sớm hơn, **TC07, rồi TC08, rồi TC05** cũng vừa 42 phút. TC08 không thể đứng trước TC07 vì trong ví dụ này hai ca dùng lại cùng một đơn.

Lịch mới nhắm tới quy tắc 4 của B02 (1/4) và hai chuyển trạng thái hợp lệ của B03 (2/3). Chưa có chuyển thứ ba: từ Chờ thanh toán sang Đã hủy khi hủy đơn. Nếu thiếu đơn riêng, hãy nhờ chuẩn bị dữ liệu để xếp ca hủy; chưa thể kết luận hệ thống xử lý hủy đúng hay sai. Hai chuyển hợp lệ cũng chưa kiểm việc hệ thống từ chối thao tác sai trạng thái và giữ nguyên đơn, chẳng hạn khi khách thử hủy đơn đã thanh toán. Khi bàn lịch với nhóm, nêu cả mục chưa được kiểm, thay vì báo rằng đã đánh giá xong toàn bộ rủi ro.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §5.1.5: Ưu tiên Test Case](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=50)
