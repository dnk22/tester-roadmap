---
lessonId: "foundation-f04-equivalence-partitioning"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "equivalence-partitioning"
title: "Phân vùng tương đương"
locale: "vi"
version: 1
---

**Equivalence Partitioning** (EP, gom dữ liệu dự kiến được xử lý giống nhau rồi chọn giá trị thử đại diện) giúp bạn chọn test theo quy tắc thay vì thử nhiều giá trị gần như nhau. Chốt miền dữ liệu trước. Mỗi vùng phải có ít nhất một giá trị; các vùng không chồng lấn và cùng bao hết miền đang xét. Vùng có thể chỉ gồm một giá trị, không cần cùng kích thước.

## Một quy tắc, ba vùng cần đại diện

Cửa hàng mô phỏng B01 xét **mọi số nguyên q**. Quy tắc chỉ quyết định chấp nhận số lượng từ 1 đến 10, kể cả hai đầu, hay từ chối số lượng đó.

| Vùng của q               | Kết quả mong đợi | Đại diện |
| ------------------------ | ---------------- | -------- |
| q ≤ 0 (gồm 0)            | Từ chối          | 0        |
| 1 ≤ q ≤ 10 (gồm 1 và 10) | Chấp nhận        | 5        |
| q ≥ 11 (gồm 11)          | Từ chối          | 15       |

Phía thấp và phía cao cùng bị từ chối, nhưng được tách để thử cả hai phía của khoảng chấp nhận. Không suy ra hai thông báo lỗi. Ô trống, chữ “abc” và số 1,5 không thuộc miền số nguyên. Hãy hỏi quy tắc xử lý chúng thay vì gán một kết quả chưa có căn cứ.

**Test Coverage** (cho biết bộ test bao phủ bao nhiêu mục theo tiêu chí đang xét) theo EP đếm các **vùng khác nhau** có đại diện. Bộ {0, 5, 15} có đại diện ở 3/3 vùng; bộ {5, 6, 15} chỉ đạt 2/3 vì 5 và 6 cùng vùng, còn phía thấp chưa có đại diện. Một mẫu trong vùng không chứng minh mọi giá trị trong vùng đều đúng.

Để chuyển giá trị thành **Test Case** (mô tả cách thử, gồm dữ liệu và kết quả mong đợi), chuẩn bị phần chọn số lượng có thể nhận q, rồi gửi từng số và kiểm tra quyết định theo bảng: TC-B01-E1 gửi 0, TC-B01-E2 gửi 5, TC-B01-E3 gửi 15. Cả ba mới được thiết kế, chưa có kết quả thực tế; không suy ra tồn kho, phí hay đặt hàng thành công.

EP cũng dùng được với nhóm không có thứ tự như phương thức giao nhận, và với dữ liệu rời rạc, liên tục, hữu hạn hoặc vô hạn nếu có quy tắc phù hợp. Với dữ liệu cấu hình, đầu ra, trao đổi giữa hệ thống, thời gian hoặc giá trị bên trong hệ thống, cần kiểm tra khả năng thiết lập hoặc quan sát.

## Hai đầu vào: bao phủ từng nhóm khác với bao phủ từng cặp

Mô hình riêng có ba nhóm: nhận tại điểm (pickup), giao qua đơn vị (courier), và phương thức khác (ví dụ drone, bị từ chối), mỗi nhóm có cách xử lý đã nêu. Thành viên Có và Không có chỉ dấu tương ứng. Cả sáu cặp đều có thể gửi vào và quan sát hai kết quả độc lập theo giả định của mô hình; không phải cả sáu đều là đơn hàng hợp lệ. Không xét phí.

| Phương thức      | Thành viên Có | Thành viên Không |
| ---------------- | ------------- | ---------------- |
| Nhận tại điểm    | Đã chọn       | Chưa chọn        |
| Giao qua đơn vị  | Chưa chọn     | Đã chọn          |
| Phương thức khác | Đã chọn       | Chưa chọn        |

Bộ đã chọn đạt **Each Choice** (mỗi vùng của từng đầu vào xuất hiện ít nhất một lần): 3/3 nhóm phương thức và 2/2 nhóm thành viên. Tuy vậy, chỉ có 3/6 cặp.

Nếu lo chỉ dấu thành viên hiển thị sai khi giao qua đơn vị, hãy thêm **giao qua đơn vị, thành viên Có**. So với cặp giao qua đơn vị, thành viên Không đã chọn, bạn giữ phương thức và đổi trạng thái thành viên. Bộ mới bao phủ 4/6 cặp, còn thiếu nhận tại điểm/Không và phương thức khác/Không. Thêm một trong hai cặp kia cũng làm tỷ lệ tăng lên 4/6, nhưng không kiểm tra trực tiếp mối lo đã nêu.

## Đọc thêm

- [ISTQB CTFL Syllabus v4.0.1, §4.2.1: Equivalence Partitioning và Each Choice](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=39).
- [ISTQB Glossary: Coverage](https://glossary.istqb.org/en_US/term/coverage?exact_matches_first=true).
