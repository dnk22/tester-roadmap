---
lessonId: "foundation-f04-boundary-value-analysis"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "boundary-value-analysis"
title: "Phân tích giá trị biên"
locale: "vi"
version: 1
---

**Boundary Value Analysis** (BVA, chọn giá trị ở mép và sát mép nơi quy tắc đổi cách xử lý) dùng cho các vùng có thứ tự và liền trong thứ tự xét. Trong B01, miền là **mọi số nguyên q**: q ≤ 0 bị từ chối, 1 ≤ q ≤ 10 được chấp nhận, q ≥ 11 bị từ chối. Mép dưới nằm giữa 0 và 1; mép trên nằm giữa 10 và 11. Mỗi số ở hai phía là giá trị biên của vùng tương ứng; các số ngoài đoạn trục minh họa vẫn thuộc miền.

**Equivalence Partitioning** (EP, chọn giá trị đại diện cho vùng cùng cách xử lý) có thể dùng 5 cho vùng chấp nhận. BVA nhắm vào chỗ đổi như 10/11. Nhóm phương thức giao nhận không có láng giềng chỉ vì được gắn mã số.

“Kề” là giá trị gần nhất **mà miền cho phép**. Trong ví dụ riêng có lưới bước 0,1, quanh mép trên 2,4 và 2,5 được chấp nhận, 2,6 và 2,7 bị từ chối. 2-value dùng 2,5/2,6; 3-value bổ sung 2,4 và 2,7. Nếu chưa biết độ phân giải, hãy hỏi; nếu miền có đầu mút thật, đừng lấy điểm kề ngoài miền.

## Lập tập điểm cần kiểm thử

- **2-value BVA** (lấy giá trị biên và điểm kề gần nhất ở vùng bên kia mép): xét 10 và 11 thì hai hướng cho cùng cặp {10, 11}.
- **3-value BVA** (lấy mỗi giá trị biên và hai điểm kề trước/sau nếu có): quanh 10 được {9, 10, 11}; quanh 11 được {10, 11, 12}. Gộp hai nhóm, đếm 10 và 11 mỗi số một lần.

| Phạm vi B01  | Tập 2-value  | Tập 3-value                |
| ------------ | ------------ | -------------------------- |
| Chỉ mép trên | 10, 11       | 9, 10, 11, 12              |
| Chỉ mép dưới | 0, 1         | −1, 0, 1, 2                |
| Cả hai mép   | 0, 1, 10, 11 | −1, 0, 1, 2, 9, 10, 11, 12 |

B01 chấp nhận 1, 2, 9, 10; từ chối −1, 0, 11, 12. Khi chuyển sang **Test Case** (mô tả cách thử, gồm dữ liệu và kết quả mong đợi), chẳng hạn gửi q = 10 trong một lần và mong đợi chấp nhận; gửi q = 11 trong lần khác và mong đợi từ chối. Kết quả thực tế chưa có.

**Ví dụ riêng:** miền mọi số nguyên, chấp nhận 18 đến 60 kể cả hai đầu. Cả hai mép, 2-value cần {17, 18, 60, 61}; 3-value cần {16, 17, 18, 19, 59, 60, 61, 62}. Theo quy tắc, 18, 19, 59, 60 được chấp nhận; 16, 17, 61, 62 bị từ chối.

## Báo độ bao phủ theo phương pháp và phạm vi

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục theo tiêu chí đang xét) theo BVA là số giá trị khác nhau trong tập cần có đã thực sự được kiểm thử, chia cho kích thước tập đó. Khi mới thiết kế, đếm số giá trị **khác nhau đã chọn trong tập cần có** để dự kiến độ bao phủ. Với bộ {10, 11} trong B01, các tỷ lệ dưới đây đều là tỷ lệ dự kiến:

| Phạm vi B01  | 2-value — theo thiết kế | 3-value — theo thiết kế       |
| ------------ | ----------------------- | ----------------------------- |
| Chỉ mép trên | 2/2; không thiếu        | 2/4; thiếu 9, 12              |
| Cả hai mép   | 2/4; thiếu 0, 1         | 2/8; thiếu −1, 0, 1, 2, 9, 12 |

Thêm 5 không tăng các tỷ lệ này. Hai tỷ lệ 2/4 có cùng số nhưng khác các điểm còn thiếu. Muốn tính độ bao phủ thực tế, cần bằng chứng chạy test xác định những điểm nào trong tập cần có đã thực sự được kiểm thử; test đúng hay sai là thông tin riêng.

**Vì sao thử thêm 9?** Chỉ xét đoạn 9 đến 12. B01 mong đợi chấp nhận 9 và 10, từ chối 11 và 12. Nếu cách xử lý giả định chỉ chấp nhận q = 10, nó vẫn cho kết quả giống B01 ở 10, 11 và 12, nhưng từ chối 9. Thử 9 mới giúp phân biệt trong ví dụ này. 12 vẫn là một điểm cần có theo 3-value ở mép trên, dù không phân biệt được hai cách xử lý giả định. Đây không phải lỗi đã quan sát; đủ giá trị theo BVA không bảo đảm phát hiện mọi lỗi.

## Đọc thêm

- [ISTQB CTFL Syllabus v4.0.1, §4.2.2: Boundary Value Analysis](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=40).
- [ISTQB Glossary: Coverage](https://glossary.istqb.org/en_US/term/coverage?exact_matches_first=true).
