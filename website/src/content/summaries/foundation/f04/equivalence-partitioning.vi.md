---
lessonId: "foundation-f04-equivalence-partitioning"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "equivalence-partitioning"
title: "Phân vùng tương đương"
locale: "vi"
version: 1
---

**Equivalence Partitioning** (EP, chia dữ liệu thành các nhóm dự kiến có cùng cách xử lý, rồi chọn giá trị thử đại diện) giúp bạn chọn test theo quy tắc thay vì thử nhiều giá trị gần như nhau. Chốt miền dữ liệu trước. Mỗi vùng phải có ít nhất một giá trị; các vùng không chồng lấn và cùng bao hết miền đang xét. Vùng có thể chỉ gồm một giá trị, không cần cùng kích thước.

## Một quy tắc, ba vùng cần đại diện

Trong ví dụ cửa hàng, quy tắc B01 xét số lượng q trên miền **mọi số nguyên**. Quy tắc chấp nhận từ 1 đến 10, kể cả 1 và 10, và từ chối các số nguyên khác.

| Vùng của q               | Kết quả mong đợi | Đại diện |
| ------------------------ | ---------------- | -------- |
| q ≤ 0 (gồm 0)            | Từ chối          | 0        |
| 1 ≤ q ≤ 10 (gồm 1 và 10) | Chấp nhận        | 5        |
| q ≥ 11 (gồm 11)          | Từ chối          | 15       |

Hai vùng ngoài khoảng từ 1 đến 10 có cùng kết quả mong đợi: từ chối. Ta vẫn tách hai vùng để chọn dữ liệu ở cả hai phía; B01 không nói mỗi phía phải có thông báo lỗi riêng. Ô trống, chữ “abc” và số 1,5 không thuộc miền số nguyên. Hãy hỏi hệ thống phải xử lý chúng thế nào thay vì đoán kết quả.

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) theo EP lấy số **vùng khác nhau** có đại diện chia cho tổng số vùng. Theo thiết kế, bộ {0, 5, 15} có đại diện ở 3/3 vùng. Bộ {5, 6, 15} chỉ đạt 2/3 vì 5 và 6 cùng vùng, còn vùng q ≤ 0 chưa có đại diện. Thử một giá trị trong vùng không chứng minh hệ thống xử lý đúng mọi giá trị trong vùng đó.

Với một **Test Case** (mô tả cách kiểm thử một tình huống, gồm dữ liệu và kết quả mong đợi), hãy chuẩn bị màn hình có thể nhận q, nhập một số và đối chiếu quyết định theo bảng. TC-B01-E1 nhập 0, TC-B01-E2 nhập 5, TC-B01-E3 nhập 15. Cả ba mới được thiết kế, chưa có kết quả thực tế. B01 không xét tồn kho, phí hay đơn hàng có được đặt thành công không.

EP cũng dùng được với nhóm không có thứ tự như phương thức giao nhận, và với dữ liệu rời rạc, liên tục, hữu hạn hoặc vô hạn nếu có quy tắc phù hợp. Với dữ liệu cấu hình, đầu ra, trao đổi giữa hệ thống, thời gian hoặc giá trị bên trong hệ thống, cần kiểm tra khả năng thiết lập hoặc quan sát.

## Hai đầu vào: bao phủ từng nhóm khác với bao phủ từng cặp

Trong mô hình riêng, hệ thống xử lý theo phương thức nhận tại điểm (pickup) hoặc giao qua đơn vị (courier), và từ chối phương thức khác như drone. Trạng thái thành viên hiển thị phải tương ứng với Có hoặc Không. Theo giả định của ví dụ, bạn có thể gửi cả sáu cặp và quan sát riêng hai kết quả: cách xử lý phương thức và trạng thái thành viên hiển thị. Điều đó không có nghĩa cả sáu đều là đơn hàng hợp lệ. Ví dụ không xét phí.

| Phương thức      | Thành viên Có | Thành viên Không |
| ---------------- | ------------- | ---------------- |
| Nhận tại điểm    | Đã chọn       | Chưa chọn        |
| Giao qua đơn vị  | Chưa chọn     | Đã chọn          |
| Phương thức khác | Đã chọn       | Chưa chọn        |

Bộ đã chọn đạt **Each Choice** (mỗi vùng của từng đầu vào xuất hiện ít nhất một lần): 3/3 nhóm phương thức và 2/2 nhóm thành viên. Tuy vậy, chỉ có 3/6 cặp.

Để kiểm thử rủi ro hiển thị sai khi khách là thành viên và chọn giao qua đơn vị, hãy thêm **giao qua đơn vị, thành viên Có**. So với cặp giao qua đơn vị, thành viên Không đã chọn, bạn giữ phương thức và chỉ đổi trạng thái thành viên. Theo thiết kế, bộ mới bao phủ 4/6 cặp, còn thiếu hai cặp: nhận tại điểm với thành viên Không và phương thức khác với thành viên Không. Thêm một trong hai cặp đó thay thế cũng đưa tỷ lệ lên 4/6, nhưng không kiểm thử trực tiếp rủi ro đang xét.

## Đọc thêm

- [ISTQB CTFL Syllabus v4.0.1, §4.2.1: Equivalence Partitioning và Each Choice](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=39).
- [ISTQB Glossary: Coverage](https://glossary.istqb.org/en_US/term/coverage?exact_matches_first=true).
