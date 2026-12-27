---
lessonId: "foundation-f04-state-transition-testing"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "state-transition-testing"
title: "Kiểm thử chuyển trạng thái"
locale: "vi"
version: 1
---

**State Transition Testing** (kiểm thử cách hệ thống xử lý mỗi sự kiện tùy theo trạng thái hiện tại) hữu ích khi cùng một thao tác có thể cho kết quả khác nhau. **State** (tình trạng có ảnh hưởng đến cách hệ thống xử lý) của đơn hàng không phải tên trang hiển thị đơn. Để dự đoán kết quả của một **Event** (sự kiện mà hệ thống nhận và xử lý), hãy xét cả trạng thái ban đầu. **State Transition** (một bước chuyển được mô hình cho phép) nối trạng thái hiện tại với trạng thái đích khi có sự kiện phù hợp.

## B03: đọc vòng đời đơn hàng

Đơn mới bắt đầu ở P · Chờ thanh toán. D là Đã thanh toán, C là Hoàn tất, X là Đã hủy. C và X là hai trạng thái kết thúc trong mô hình. Sự kiện `pay` nghĩa là thanh toán đã thành công, `cancel` là yêu cầu hủy đơn, `receive` là nhận hàng.

    P --pay--> D --receive--> C
    |
    +--cancel--> X

Trạng thái bắt đầu không phải một bước chuyển. Trong bảng, chọn hàng của trạng thái trước khi thử và cột của sự kiện. Ô hợp lệ ghi trạng thái đích; ở các ô còn lại, mô hình từ chối sự kiện và đơn không đổi trạng thái.

| Trạng thái trước | pay            | cancel         | receive        |
| ---------------- | -------------- | -------------- | -------------- |
| P                | Đến D          | Đến X          | Từ chối, vẫn P |
| D                | Từ chối, vẫn D | Từ chối, vẫn D | Đến C          |
| C                | Từ chối, vẫn C | Từ chối, vẫn C | Từ chối, vẫn C |
| X                | Từ chối, vẫn X | Từ chối, vẫn X | Từ chối, vẫn X |

Mũi tên hủy đơn từ P đến X xác định một ô: hàng P, cột `cancel`. Không suy ra cả cột `cancel` đều hợp lệ: ở hàng D, yêu cầu hủy bị từ chối.

## Giữ nguyên trạng thái: hợp lệ hay bị từ chối?

Nhãn `event [guard] / action` ghi sự kiện, **Guard** (điều kiện cần thỏa để đi theo mũi tên) và **Action** (việc hệ thống thực hiện khi đi theo mũi tên). Có thể bỏ phần không cần. Trong bảng, có thể đặt một cột cho mỗi trường hợp sự kiện kèm Guard; ô hợp lệ ghi trạng thái đích và Action nếu có.

Ví dụ riêng: bản nháp ở “Đang sửa”. Nếu có nội dung thì khi người dùng yêu cầu xem trước, hệ thống hiện bản xem trước và bản nháp vẫn ở “Đang sửa”. Mô hình có **Self-loop** (một mũi tên hợp lệ quay về chính trạng thái xuất phát). Nếu bản nháp trống, yêu cầu bị từ chối, không hiện bản xem trước và trạng thái cũng không đổi. Chỉ nhìn trạng thái sau không thể phân biệt hai trường hợp.

Nếu chỉ thử bản nháp trống, kết quả là 1/1 trạng thái, 0/1 cạnh hợp lệ và 1/2 trường hợp của sự kiện có xét Guard. Các mục trong ví dụ bản nháp không tính vào B03.

## Lập Test Case và kiểm từng bước

**Test Case** (mô tả cách kiểm thử một tình huống, gồm dữ liệu, thao tác và kết quả mong đợi) cần nêu **Precondition** (điều kiện cần chuẩn bị trước khi chạy test), như trạng thái đơn lúc bắt đầu. Đặt **Expected Result** (kết quả mong đợi để đối chiếu khi chạy) cho từng sự kiện, gồm cách hệ thống xử lý và trạng thái sau.

- **S-A:** Đơn mới ở P. Thử `pay`: chấp nhận, đến D. Từ D thử `receive`: chấp nhận, đến C.
- **S-B:** Dùng đơn mới ở P, không dùng đơn ở C của S-A. Thử `cancel`: chấp nhận, đến X.
- **S-N:** Đơn mới ở P. Thử `pay`: chấp nhận, đến D. Xác nhận đã ở D rồi thử `cancel`: từ chối, vẫn ở D.

Chuẩn bị đơn mới không phải một lần chuyển và chưa tính thêm trạng thái đã thử. Nếu có thể, chỉ thử một cặp không hợp lệ trong mỗi Test Case. Một lượt bị xử lý sai có thể làm đổi trạng thái, khiến lượt sau không còn kiểm tình huống dự định. Nếu chuẩn bị sẵn đơn ở D, không tính bước từ P đến D như thể đã thử.

## Tính Test Coverage theo ba tiêu chí

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) ở đây là số mục **khác nhau** đã thử chia cho tổng số mục trong mô hình. P chỉ được tính khi có trong một bước đã thử, không phải vì đang hiển thị.

- **All States Coverage** (tỷ lệ trạng thái có trong các bước đã thử): tính cả trạng thái trước và sau. B03 có **4** trạng thái.
- **Valid Transitions Coverage (0-switch)** (tỷ lệ cạnh hợp lệ đã đi qua): chỉ tính các bước chuyển hợp lệ. B03 có **3** cạnh.
- **All Transitions Coverage** (tỷ lệ cặp trạng thái và sự kiện đã thử, kể cả sự kiện bị từ chối): B03 có **12** ô, gồm 3 hợp lệ và 9 không hợp lệ.

| Phạm vi trong mô hình | Trạng thái | Cạnh hợp lệ | Tất cả ô |
| --------------------- | ---------: | ----------: | -------: |
| Chỉ S-A               |        3/4 |         2/3 |     2/12 |
| Chỉ S-B               |        2/4 |         1/3 |     1/12 |
| S-A và S-B            |        4/4 |         3/3 |     3/12 |
| Chỉ S-N               |        2/4 |         1/3 |     2/12 |
| S-A, S-B và S-N       |        4/4 |         3/3 |     4/12 |

S-A và S-B đi qua đủ bốn trạng thái và ba cạnh hợp lệ, nhưng chưa thử ô bị từ chối. S-N thử lại `pay` ở P (không đếm lần hai) và bổ sung `cancel` ở D (không thêm cạnh hợp lệ).

Khi mỗi Test Case bắt đầu ở P, để đến đủ D, C và X phải đi qua cả ba cạnh hợp lệ của B03 vì mỗi đích chỉ có một cạnh dẫn vào. Thử đủ 12 ô B03 cũng bao phủ cả cạnh hợp lệ và trạng thái. Với mô hình khác, bạn có thể đi qua hai trạng thái mà chưa thử cạnh nối trực tiếp giữa chúng. Đủ từng cạnh không có nghĩa đã thử mọi thứ tự sự kiện hay mọi dữ liệu. Các số liệu trên chỉ phản ánh mô hình, không phải kết quả đo trên phần mềm thật.

**Đọc thêm:** [ISTQB CTFL v4.0.1, mục 4.2.4: State Transition Testing](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=41).
