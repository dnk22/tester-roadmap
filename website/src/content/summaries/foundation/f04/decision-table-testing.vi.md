---
lessonId: "foundation-f04-decision-table-testing"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "decision-table-testing"
title: "Kiểm thử bảng quyết định"
locale: "vi"
version: 1
---

Dùng **Decision Table Testing** (đối chiếu từng tổ hợp điều kiện với hành động mong đợi) khi một quyết định có nhiều điều kiện. Mỗi hàng nêu một điều kiện hoặc hành động; mỗi cột là một **Decision Rule** (quy tắc cho biết hệ thống cần làm gì với một tổ hợp điều kiện), không phải một bước chạy test.

## Lập bảng đầy đủ

**B02, cửa hàng giả lập:** tổng tiền hàng là số nguyên không âm, tính theo nghìn đồng. Khách được miễn phí giao hàng nếu là thành viên **hoặc** tổng tiền hàng từ 500 nghìn đồng trở lên, kể cả đúng 500.000 đồng. Nếu cả hai điều kiện đều không thỏa, phí là 30 nghìn đồng. Cả bốn tổ hợp đều khả thi; không xét mã giảm giá, khu vực, thuế hay làm tròn.

**Limited-entry Decision Table** (bảng ghi các điều kiện và hành động theo dạng có hoặc không): ở hàng điều kiện, T (True) là thỏa, F (False) là không thỏa. Ở hàng hành động, X là phải làm, ô trống là xác định không làm. Một quy tắc có thể yêu cầu nhiều hành động; B02 chỉ có một trong hai cách tính phí. Hàng cuối ghi số tiền để tiện đối chiếu.

| Bảng đầy đủ               | R1  | R2  | R3  | R4  |
| ------------------------- | --- | --- | --- | --- |
| Là thành viên?            | T   | T   | F   | F   |
| Tổng tiền ≥ 500 nghìn?    | T   | F   | T   | F   |
| Miễn phí giao hàng        | X   | X   | X   |     |
| Tính phí 30 nghìn         |     |     |     | X   |
| Phí mong đợi (nghìn đồng) | 0   | 0   | 0   | 30  |

R3 được miễn phí dù khách không là thành viên vì tổng tiền đạt ngưỡng. Nếu một tổ hợp khả thi chưa có hành động trong yêu cầu, hoặc có các hành động mâu thuẫn, hãy hỏi lại cách xử lý; không tự điền mặc định hay loại cột.

## Rút gọn mà không đổi quy tắc

Trong bảng rút gọn dưới đây, ta gộp R1 và R2 thành M: hai cột chỉ khác điều kiện tổng tiền, còn mọi hành động đều giống nhau. Dấu **–** nghĩa là điều kiện có giá trị, nhưng kết quả không phụ thuộc vào giá trị ấy trong quy tắc này. R3 và R4 không gộp được vì mức phí đổi tại ngưỡng 500. Cũng không gộp hai cột khác cả hai điều kiện chỉ vì cùng mức phí.

| Bảng rút gọn              | M (R1, R2) | H (R3) | L (R4) |
| ------------------------- | ---------- | ------ | ------ |
| Là thành viên?            | T          | F      | F      |
| Tổng tiền ≥ 500 nghìn?    | –          | T      | F      |
| Miễn phí giao hàng        | X          | X      |        |
| Tính phí 30 nghìn         |            |        | X      |
| Phí mong đợi (nghìn đồng) | 0          | 0      | 30     |

**Tổ hợp không thể xảy ra:** Giả sử khi đã chọn xong cách nhận hàng, khách phải chọn đúng một trong hai cách: tại cửa hàng hoặc giao tận nơi. T/T (chọn cả hai) và F/F (không chọn cách nào) trái ràng buộc; T/F và F/T khả thi. Nếu chỉ quy định “tối đa một”, không thể dùng nó để loại F/F. Thử gửi dữ liệu vi phạm là mục tiêu khác và cần biết hệ thống phải xử lý ra sao.

**Điều kiện không áp dụng:** Khi chưa chọn sản phẩm, việc “còn hàng hay không” chưa có đối tượng để xét. Ghi **N/A** (Not Applicable: không áp dụng) thay vì F hay –.

| Đã chọn sản phẩm? | Sản phẩm đã chọn còn hàng? | Ý nghĩa                          |
| ----------------- | -------------------------- | -------------------------------- |
| T                 | T                          | Đã chọn và còn hàng.             |
| T                 | F                          | Đã chọn và hết hàng.             |
| F                 | N/A                        | Chưa có sản phẩm để xét tồn kho. |

Với n điều kiện có hai giá trị, có tối đa 2 mũ n tổ hợp trước khi xét ràng buộc. Bảng rút gọn có thể giảm số lượt cần thử, nhưng không cho biết đã thử từng tổ hợp ban đầu hay chưa. **Extended-entry Decision Table** (bảng cho phép dùng thêm giá trị như nhóm hay khoảng số) không giới hạn ở hai giá trị.

## Chọn dữ liệu và tính Test Coverage

Một **Test Case** (mô tả cách kiểm thử một tình huống) cần dữ liệu cụ thể, thao tác và **Expected Result** (kết quả mong đợi để đối chiếu khi chạy). Chẳng hạn, chạy chức năng tính phí cho khách không là thành viên với giỏ 499 nghìn đồng: B02 quy định phí 30 nghìn đồng theo R4. Với ô **–**, Test Case vẫn cần một giá trị cụ thể.

| Khách và tổng tiền (nghìn đồng) | Bảng đầy đủ | Bảng rút gọn | Phí (nghìn đồng) |
| ------------------------------- | ----------- | ------------ | ---------------- |
| Thành viên, 500                 | R1          | M            | 0                |
| Không là thành viên, 500        | R3          | H            | 0                |
| Không là thành viên, 499        | R4          | L            | 30               |
| Bổ sung: Thành viên, 499        | R2          | M            | 0                |

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) ở đây là số quy tắc khả thi khác nhau đã bao phủ chia cho tổng số quy tắc khả thi của bảng đang xét. Với ba dòng dữ liệu đầu, bảng đầy đủ đạt **3/4 = 75%** (R1, R3, R4; thiếu R2), còn bảng rút gọn đạt **3/3 = 100%** (M, H, L).

Lặp R4 không tăng số quy tắc đã bao phủ. Bổ sung R2 nâng bảng đầy đủ lên 4/4 nhưng bảng rút gọn vẫn 3/3. Chỉ dùng R1 và R4 thì cả hai điều kiện đều đã có T và F, nhưng mới bao phủ hai trong bốn quy tắc đầy đủ.

Các tỷ lệ trên là **theo thiết kế**. Mô phỏng chỉ cho kết quả của mô hình. Muốn báo cáo Test Coverage quan sát trên sản phẩm, cần chạy Test Case và có bằng chứng theo đúng tiêu chí. Đủ 100% quy tắc không có nghĩa đã thử mọi số tiền hay phần mềm không có lỗi.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §4.2.3: Decision Table Testing](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=41)
- [ISTQB CTAL-TA v4.0 GA, §3.3.1: Decision Table Testing](https://istqb.org/wp-content/uploads/sdm-uploads/ISTQB-CTAL-TA-Syllabus-v4.0-EN-4.pdf#page=35)
