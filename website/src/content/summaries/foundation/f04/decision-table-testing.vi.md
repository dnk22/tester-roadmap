---
lessonId: "foundation-f04-decision-table-testing"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "decision-table-testing"
title: "Kiểm thử bảng quyết định"
locale: "vi"
version: 1
---

Dùng **Decision Table Testing** (đối chiếu từng tổ hợp điều kiện với hành động mong đợi) khi một quyết định phụ thuộc vào nhiều thông tin. Mỗi dòng nêu một điều kiện hoặc hành động; mỗi cột là một **Decision Rule** (quy tắc nối một tổ hợp điều kiện với các hành động của nó). Đọc cả cột từ trên xuống, không đọc cột như một bước chạy test.

## Lập bảng đầy đủ

**B02, cửa hàng giả lập:** tổng tiền hàng là số nguyên không âm, tính theo nghìn đồng. Miễn phí giao hàng nếu khách là thành viên **hoặc** tổng tiền hàng ≥ 500 nghìn đồng (bao gồm đúng 500.000 đồng); nếu không thì phí 30 nghìn đồng. Cả bốn tổ hợp khả thi. Không xét mã giảm giá, khu vực, thuế hoặc làm tròn.

Tách hai câu hỏi về đầu vào khỏi hai hành động có thể xảy ra. **Limited-entry decision table** (bảng dùng giá trị có/không cho điều kiện và hành động) ghi T khi điều kiện thỏa, F khi không thỏa; ở dòng hành động, X là phải làm và ô trống là đã xác định không làm. Một cột có thể yêu cầu nhiều hành động; riêng B02 chọn một trong hai cách tính phí. Phí 0/30 ở dòng cuối là chú thích số tiền, không phải giá trị có/không.

| Bảng đầy đủ               | R1  | R2  | R3  | R4  |
| ------------------------- | --- | --- | --- | --- |
| Là thành viên?            | T   | T   | F   | F   |
| Tổng tiền ≥ 500 nghìn?    | T   | F   | T   | F   |
| Miễn phí giao hàng        | X   | X   | X   |     |
| Tính phí 30 nghìn         |     |     |     | X   |
| Phí mong đợi (nghìn đồng) | 0   | 0   | 0   | 30  |

R3 miễn phí vì tổng tiền đạt ngưỡng, dù khách không phải thành viên. Ở R4, cả hai điều kiện đều không thỏa nên tính phí. Nếu một tổ hợp khả thi chưa có hành động hoặc có các hành động mâu thuẫn trong yêu cầu, hãy làm rõ yêu cầu cho tổ hợp đó, không tự điền mặc định hay coi nó là không thể xảy ra.

## Gộp, loại hay ghi N/A?

**Gộp cột.** R1 và R2 chỉ khác ở điều kiện tổng tiền; đổi giá trị đó không làm đổi bất kỳ hành động nào. Cả hai đều khả thi và cùng đi vào M. Dấu **–** nói rằng điều kiện có giá trị, nhưng giá trị nào cũng không làm đổi hành động trong quy tắc ấy. R3 và R4 không gộp được vì phí đổi khi tổng tiền đi qua mốc 500. Không gộp hai cột khác ở cả hai điều kiện chỉ vì chúng cùng một mức phí.

| Bảng rút gọn              | M (R1, R2) | H (R3) | L (R4) |
| ------------------------- | ---------- | ------ | ------ |
| Là thành viên?            | T          | F      | F      |
| Tổng tiền ≥ 500 nghìn?    | –          | T      | F      |
| Miễn phí giao hàng        | X          | X      |        |
| Tính phí 30 nghìn         |            |        | X      |
| Phí mong đợi (nghìn đồng) | 0          | 0      | 30     |

**Loại tổ hợp không khả thi.** Ở ví dụ riêng, khi bước chọn cách nhận hàng đã hoàn tất, khách phải chọn **đúng một** trong hai cách. Chỉ loại cột vì trái ràng buộc, không loại vì ít gặp.

| Tại cửa hàng? | Giao tận nơi? | Kết luận và lý do               |
| ------------- | ------------- | ------------------------------- |
| T             | T             | Loại: chọn cả hai.              |
| T             | F             | Khả thi: chỉ nhận tại cửa hàng. |
| F             | T             | Khả thi: chỉ giao tận nơi.      |
| F             | F             | Loại: không chọn cách nào.      |

Nếu yêu cầu chỉ nói “tối đa một”, điều đó không đủ để loại F/F. Thử gửi dữ liệu vi phạm là một mục tiêu khác, cần yêu cầu về cách xử lý dữ liệu đó.

**Ghi N/A khi điều kiện không có giá trị phù hợp.** Ở ví dụ tồn kho dưới đây, “chưa chọn sản phẩm” có thể xảy ra nhưng không thể đánh giá còn hay hết hàng khi chưa có sản phẩm để xét. Đừng ghi F, cũng đừng ghi –: không có hai giá trị tồn kho hợp lệ để so.

| Đã chọn sản phẩm? | Sản phẩm đã chọn còn hàng? | Nghĩa                            |
| ----------------- | -------------------------- | -------------------------------- |
| T                 | T                          | Đã chọn và còn hàng.             |
| T                 | F                          | Đã chọn và hết hàng.             |
| F                 | N/A                        | Chưa có sản phẩm để xét tồn kho. |

Với n điều kiện có hai giá trị, có tối đa 2 mũ n tổ hợp trước khi xét ràng buộc. Bảng rút gọn giúp giảm công kiểm thử theo bảng đó, đổi lại có thể bỏ qua khác biệt giữa các tổ hợp ban đầu. **Extended-entry decision table** (bảng cho phép nhiều giá trị như nhóm hoặc khoảng số) là lựa chọn khi đầu vào hoặc hành động không chỉ có hai trạng thái.

## Chọn dữ liệu rồi tính số cột đã phủ

Một **Test Case** (mô tả cách kiểm thử một tình huống) cần dữ liệu cụ thể, thao tác và **Expected Result** (kết quả mong đợi để đối chiếu khi chạy). B02 là căn cứ xác định phí. Ví dụ, với khách không phải thành viên và giỏ 499 nghìn đồng, yêu cầu tính phí giao hàng; mong đợi phí 30 nghìn đồng theo R4. Với ô –, vẫn chọn một giá trị cụ thể cho Test Case.

| Dữ liệu (nghìn đồng)       | Bảng đầy đủ | Bảng rút gọn | Phí (nghìn đồng) |
| -------------------------- | ----------- | ------------ | ---------------- |
| Thành viên, 500            | R1          | M            | 0                |
| Không phải thành viên, 500 | R3          | H            | 0                |
| Không phải thành viên, 499 | R4          | L            | 30               |
| Bổ sung: Thành viên, 499   | R2          | M            | 0                |

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) bằng số quy tắc khả thi khác nhau đã được bao phủ chia tổng số quy tắc khả thi của bảng đang xét. Với **ba dữ liệu đầu**:

- **Bảng đầy đủ:** R1, R3, R4 trên tổng 4 cột khả thi: **3/4 = 75%**. Còn thiếu R2.
- **Bảng rút gọn:** M, H, L trên tổng 3 cột khả thi: **3/3 = 100%**. M đã có dữ liệu từ R1.

Lặp lại dữ liệu R4 không tăng tử số. Thêm dữ liệu R2 đưa bảng đầy đủ lên 4/4, bảng rút gọn vẫn 3/3. Chỉ dùng R1 và R4 thì mỗi dòng điều kiện có cả T lẫn F nhưng mới phủ hai trong bốn cột đầy đủ.

Đây là bao phủ **theo thiết kế**, chưa chạy sản phẩm. Mô phỏng chỉ cho kết quả trong mô hình. Bao phủ đo được trên sản phẩm cần kết quả chạy và bằng chứng theo đúng tiêu chí. Ngay cả 100% theo một bảng cũng không chứng minh đã thử mọi số tiền hay không còn lỗi.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §4.2.3: Decision Table Testing](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=41): ký hiệu, cấu trúc và độ bao phủ bảng quyết định.
- [ISTQB CTAL-TA v4.0 GA, §3.3.1: Decision Table Testing](https://istqb.org/wp-content/uploads/sdm-uploads/ISTQB-CTAL-TA-Syllabus-v4.0-EN-4.pdf#page=35): cơ sở rút gọn và chọn dữ liệu cho quy tắc.
