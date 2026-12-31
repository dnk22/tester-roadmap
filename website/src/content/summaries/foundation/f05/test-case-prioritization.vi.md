---
lessonId: "foundation-f05-test-case-prioritization"
domainId: "foundation"
moduleId: "foundation-f05"
slug: "test-case-prioritization"
title: "Ưu tiên Test Case"
locale: "vi"
version: 1
---

## Chọn căn cứ và kiểm điều kiện chạy

**Test Case Prioritization** (sắp thứ tự chạy các ca để sớm có thông tin nhóm cần) giúp nhóm chọn phần kiểm trước khi chưa thể làm hết.

- **Theo rủi ro:** Chạy sớm ca nhắm vào hành vi có rủi ro cao hơn theo đánh giá, chẳng hạn tính sai phí.
- **Theo độ bao phủ:** So số mục mỗi ca nhắm tới theo cùng một tiêu chí. Nếu đã chọn vài ca, có thể xét số mục mới mà mỗi ca bổ sung.
- **Theo mức ưu tiên của yêu cầu:** Xét mức các bên liên quan đã chốt. Nếu ngang mức, dùng rủi ro hoặc nhu cầu biết sớm để phân thứ tự. Mức này không phải điểm rủi ro.

Chỉ xếp ca khi có dữ liệu, người, công cụ và môi trường phù hợp. Nếu ca ưu tiên hơn cần trạng thái do ca khác tạo ra, phải xếp ca tạo trạng thái trước và kiểm tra tổng thời gian.

## Đếm đúng mục đã chọn

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm theo tiêu chí đang xét) cần có mẫu số riêng cho từng tiêu chí. Khi lập lịch, đó là **độ bao phủ dự kiến**, chưa phải kết quả chạy. Chẳng hạn, cửa hàng giả lập Project B miễn phí giao hàng nếu khách là thành viên hoặc tiền hàng từ 500.000 đồng; các khách còn lại trả 30.000 đồng. B02 xét đủ bốn quy tắc:

| Quy tắc | Thành viên? | Tiền hàng từ 500.000 đồng? |
| ------- | ----------- | -------------------------- |
| 1       | Có          | Có                         |
| 2       | Có          | Không                      |
| 3       | Không       | Có                         |
| 4       | Không       | Không                      |

Ba cụm cùng có thể chạy và mất thời gian tương đương: A kiểm quy tắc 1, 2, 3; B kiểm 1, 2; C kiểm 4. Đếm riêng từng cụm thì chọn lần lượt A, B rồi C.

### Ưu tiên thêm mục chưa phủ

Theo **Additional Coverage Prioritization** (ưu tiên cách kiểm bổ sung nhiều mục chưa phủ nhất), sau A chọn C vì thêm quy tắc 4; B không thêm mục nào. A và C dự kiến phủ 4/4 quy tắc, không phải 4/4 ca đạt. Chỉ đếm một lần mỗi mục trùng, không cộng tỷ lệ với tiêu chí khác.

## Ví dụ riêng: xếp ba ca trong 45 phút

Ví dụ này xếp lịch 45 phút để kiểm phí ngay dưới ngưỡng và hai bước của cùng một đơn. Đây là lịch dự kiến, **chưa thực thi**, khác bài lập lịch 80 phút yêu cầu TC05–TC08. Khi học báo cáo, nhóm dùng cùng danh sách ca nhưng đối chiếu kết quả giả lập của một buổi khác với điều kiện hoàn tất của buổi đó. 45 và 80 phút đều không phải thời gian đã chạy ở buổi kia.

| Ca · phút dự kiến | Việc sẽ kiểm                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| TC05 · 12         | Khách không phải thành viên, 499.000 đồng: phí mong đợi 30.000 đồng ở màn hình xem lại trước xác nhận đơn. |
| TC07 · 15         | Thanh toán giả lập đơn Chờ thanh toán; mong đợi đơn sang Đã thanh toán.                                    |
| TC08 · 15         | Nhận hàng trên cùng đơn sau TC07; mong đợi đơn sang Hoàn tất.                                              |

Nếu lo sai phí nhất, xếp **TC05, TC07 rồi TC08**. Nếu hai yêu cầu ngang mức và cần biết sớm về trạng thái, xếp **TC07, TC08 rồi TC05** cũng được. Cả hai dùng 12 + 15 + 15 = **42 phút, còn 3**; không đảo TC08 lên trước TC07 vì hai ca dùng cùng một đơn.

Lịch nhắm tới quy tắc 4 của B02 (1/4) và hai chuyển hợp lệ của B03 (2/3). Còn thiếu chuyển từ Chờ thanh toán sang Đã hủy: cần đơn riêng trước khi xếp thêm ca đó. Hai chuyển đã chọn cũng chưa kiểm việc từ chối thao tác sai trạng thái và giữ nguyên đơn, như hủy đơn đã thanh toán. Khi bàn lịch, nêu phần chưa được đánh giá thay vì kết luận cả rủi ro đã được kiểm.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §5.1.5: Ưu tiên Test Case](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=50)
