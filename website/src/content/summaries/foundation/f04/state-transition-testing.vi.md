---
lessonId: "foundation-f04-state-transition-testing"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "state-transition-testing"
title: "Kiểm thử chuyển trạng thái"
locale: "vi"
version: 1
---

**State Transition Testing** (kiểm thử hành vi dựa trên trạng thái hiện tại và sự kiện xảy ra) dùng khi cùng một sự kiện có thể cho kết quả khác nhau tùy tình trạng của đối tượng. **State** (tình trạng có ảnh hưởng đến cách xử lý) của một đơn không phải tên trang hiển thị đơn. **Event** (sự kiện có thể dẫn đến một chuyển trạng thái) chỉ đủ để đoán kết quả khi bạn biết cả trạng thái trước. **State Transition** (chuyển trạng thái được mô hình quy định) nối nguồn với đích theo sự kiện hợp lệ.

## B03: đọc vòng đời đơn hàng

P là Chờ thanh toán, D là Đã thanh toán, C là Hoàn tất và X là Đã hủy. Đơn mới bắt đầu ở P. C và X kết thúc trong mô hình. Ba mũi tên của sơ đồ là:

    P --pay--> D --receive--> C
    |
    +--cancel--> X

Bắt đầu ở P không phải một lần chuyển. Trong bảng, hàng là trạng thái trước, cột là sự kiện. Ô hợp lệ cho biết đích; những ô còn lại đều bị từ chối và không đổi trạng thái.

| Trạng thái trước | pay            | cancel         | receive        |
| ---------------- | -------------- | -------------- | -------------- |
| P                | Đến D          | Đến X          | Từ chối, vẫn P |
| D                | Từ chối, vẫn D | Từ chối, vẫn D | Đến C          |
| C                | Từ chối, vẫn C | Từ chối, vẫn C | Từ chối, vẫn C |
| X                | Từ chối, vẫn X | Từ chối, vẫn X | Từ chối, vẫn X |

Trong B03, `pay` là thanh toán thành công, `cancel` là hủy đơn, `receive` là nhận hàng. Chẳng hạn, mũi tên từ P đến X điền cho ô P × cancel, không phải cả cột: cùng `cancel` ở D bị từ chối.

## Khi trạng thái sau giống trạng thái trước

Nhãn `event [guard] / action` ghi sự kiện, **Guard** (điều kiện phải thỏa để đi theo cạnh) và **Action** (việc xảy ra khi đi theo cạnh); bỏ phần không cần. Trong bảng trạng thái, hàng là trạng thái trước; cột có thể là sự kiện kèm guard khi cần tách điều kiện; ô hợp lệ ghi trạng thái đích và action nếu có. **Self-loop** (cạnh hợp lệ quay về chính trạng thái xuất phát) khác với việc từ chối rồi giữ nguyên trạng thái.

Ví dụ riêng: bản nháp ở Đang sửa; Xem trước **[có nội dung] / hiện bản xem trước** là một cạnh quay về Đang sửa. Nếu chưa có nội dung, Xem trước bị từ chối, không hiện bản xem trước và vẫn Đang sửa. Nếu chỉ thử lúc trống thì có 1/1 trạng thái, 0/1 cạnh hợp lệ và 1/2 ô sự kiện có xét guard. Mô hình bản nháp không tính vào B03.

## Lập Test Case và kiểm từng bước

**Test Case** (mô tả cách kiểm một tình huống, gồm các bước và kết quả mong đợi) cần nêu trạng thái trước, sự kiện, **Expected Result** (kết quả mong đợi) và việc cần đối chiếu sau mỗi sự kiện.

- **S-A**: đơn mới P. `pay` được chấp nhận và đến D. Từ D, `receive` được chấp nhận và đến C.
- **S-B**: đơn mới P. `cancel` được chấp nhận và đến X. Không dùng đơn đã ở C của S-A.
- **S-N**: đơn mới P. `pay` được chấp nhận và đến D. Sau khi xác nhận D, thử `cancel`: bị từ chối và vẫn ở D.

Bắt đầu case mới là chuẩn bị, không phải một lần chuyển và không tự cộng trạng thái đã thử. Nên tách mỗi lượt thử không hợp lệ vào một case riêng khi có thể để tránh bước trước làm lệch trạng thái và che lỗi ở bước sau. Nếu case được chuẩn bị sẵn ở D, đừng tính cạnh từ P đến D như một bước đã thử trong case đó.

## Tính theo đúng tập mục đã thử

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) đếm các mục **khác nhau**, không đếm số lần lặp. P chỉ được tính khi nó xuất hiện trong bước đã thử, không phải vì đang hiển thị.

- **All States Coverage**: tỷ lệ trạng thái có trong bước đã thử (cả nguồn và đích). B03 có **4** trạng thái.
- **Valid Transitions Coverage (0-switch)**: tỷ lệ từng cạnh hợp lệ đã đi qua. B03 có **3** cạnh.
- **All Transitions Coverage**: tỷ lệ mọi ô trạng thái × sự kiện đã thử, kể cả ô bị từ chối. B03 có **12** ô: 3 hợp lệ và 9 không hợp lệ.

| Phạm vi trong mô hình | Trạng thái | Cạnh hợp lệ | Tất cả ô |
| --------------------- | ---------: | ----------: | -------: |
| Chỉ S-A               |        3/4 |         2/3 |     2/12 |
| Chỉ S-B               |        2/4 |         1/3 |     1/12 |
| S-A và S-B            |        4/4 |         3/3 |     3/12 |
| Chỉ S-N               |        2/4 |         1/3 |     2/12 |
| S-A, S-B và S-N       |        4/4 |         3/3 |     4/12 |

Sau S-A và S-B, mọi trạng thái và cạnh hợp lệ của B03 đã được đi qua, nhưng mới thử ba ô trong bảng. S-N thêm ô D × cancel, không thêm cạnh hợp lệ. P × pay xuất hiện ở cả S-A lẫn S-N, nên chỉ tính một lần khi gộp.

Trong B03, nếu mỗi case bắt đầu ở P, đi đủ bốn trạng thái cần cả ba cạnh hợp lệ vì mỗi đích D, C và X chỉ có một cạnh hợp lệ đi vào. Thử đủ mọi ô B03 cũng bao phủ đủ cạnh hợp lệ và trạng thái. Ở mô hình khác, hai trạng thái đã được đi qua vẫn có thể có một cạnh nối chưa được thử; không áp quan hệ bao hàm của B03 cho mọi mô hình. Đủ từng cạnh chưa chứng minh mọi thứ tự sự kiện, mọi dữ liệu hay phần mềm thật đã được kiểm.

**Đọc thêm:** [ISTQB CTFL v4.0.1, mục 4.2.4: State Transition Testing](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=41).
