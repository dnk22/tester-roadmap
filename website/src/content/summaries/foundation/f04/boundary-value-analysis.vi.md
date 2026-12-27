---
lessonId: "foundation-f04-boundary-value-analysis"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "boundary-value-analysis"
title: "Phân tích giá trị biên"
locale: "vi"
version: 1
---

**Boundary Value Analysis** (BVA, chọn các giá trị tại và ngay cạnh ranh giới nơi hệ thống đổi cách xử lý) dùng cho các vùng có thứ tự và liền nhau. Nếu hai giá trị ở cùng một vùng, mọi giá trị của miền nằm giữa chúng cũng phải thuộc vùng đó.

Quy tắc số lượng B01 xét **mọi số nguyên q**: từ chối q ≤ 0; chấp nhận 1 ≤ q ≤ 10; từ chối q ≥ 11. Biên dưới nằm giữa 0 và 1; biên trên nằm giữa 10 và 11. Mỗi cặp gồm hai giá trị biên, mỗi số thuộc một vùng. Ranh giới không phải một giá trị đầu vào bổ sung, và miền số nguyên không dừng ở hai đầu hình minh họa.

**Equivalence Partitioning** (EP, chia dữ liệu thành các nhóm dự kiến có cùng cách xử lý, rồi chọn giá trị thử đại diện) có thể dùng 5 cho vùng chấp nhận. BVA kiểm thử ngay nơi quy tắc đổi cách xử lý, như cặp 10 và 11. Gắn mã số cho các phương thức giao nhận không tạo ra thứ tự để áp dụng BVA.

**Giá trị liền kề** phụ thuộc vào bước dữ liệu của miền. Nếu đầu vào chỉ nhận các bội của 0,1, thì 2,5 và 2,6 nằm liền nhau. Trong ví dụ riêng này, 2,4 và 2,5 được chấp nhận, 2,6 và 2,7 bị từ chối. 2-value dùng cặp 2,5 và 2,6; 3-value thêm 2,4 và 2,7. Nếu chưa biết bước dữ liệu, hãy hỏi trước khi chọn. Nếu không còn giá trị liền kề về một phía của miền, đừng lấy giá trị ngoài miền.

## Chọn giá trị cần kiểm thử

- **2-value BVA**: lấy mỗi giá trị biên và giá trị liền kề bên kia ranh giới. Xét từ 10 hoặc từ 11 đều thu được cặp {10, 11}.
- **3-value BVA**: với mỗi giá trị biên, lấy chính nó và giá trị liền trước, liền sau nếu có. Quanh 10 được {9, 10, 11}; quanh 11 được {10, 11, 12}. Gộp hai nhóm và chỉ đếm mỗi số một lần.

| Phạm vi B01   | Tập 2-value  | Tập 3-value                |
| ------------- | ------------ | -------------------------- |
| Chỉ biên trên | 10, 11       | 9, 10, 11, 12              |
| Chỉ biên dưới | 0, 1         | −1, 0, 1, 2                |
| Cả hai biên   | 0, 1, 10, 11 | −1, 0, 1, 2, 9, 10, 11, 12 |

B01 chấp nhận 1, 2, 9 và 10; từ chối −1, 0, 11 và 12. Để viết **Test Case** (mô tả cách kiểm thử một tình huống, gồm dữ liệu và kết quả mong đợi), bạn có thể gửi q = 10 trong một lần và mong đợi hệ thống chấp nhận; gửi q = 11 trong lần khác và mong đợi hệ thống từ chối. Đây là thiết kế test, chưa có kết quả thực tế.

**Ví dụ khác:** miền gồm mọi số nguyên, nhưng quy tắc chỉ chấp nhận từ 18 đến 60, kể cả hai đầu. Xét cả hai biên, 2-value cần {17, 18, 60, 61}; 3-value cần {16, 17, 18, 19, 59, 60, 61, 62}. Theo quy tắc, 18, 19, 59 và 60 được chấp nhận; 16, 17, 61 và 62 bị từ chối.

## Tính Test Coverage theo phương pháp và phạm vi

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) theo BVA chỉ đếm các giá trị khác nhau trong tập mà phương pháp và phạm vi yêu cầu. Mẫu số là tổng số giá trị trong tập đó. Để tính tỷ lệ dự kiến, tử số là số giá trị trong tập mà bạn đã chọn. Để tính tỷ lệ thực tế, tử số là số giá trị trong tập mà bằng chứng cho thấy đã thực sự được kiểm thử. Kết quả đúng hay sai là thông tin riêng.

Với bộ {10, 11} trong B01, các tỷ lệ dưới đây đều là **Test Coverage dự kiến**:

| Phạm vi B01   | 2-value: tỷ lệ và giá trị thiếu | 3-value: tỷ lệ và giá trị thiếu |
| ------------- | ------------------------------- | ------------------------------- |
| Chỉ biên trên | 2/2; không thiếu                | 2/4; thiếu 9, 12                |
| Cả hai biên   | 2/4; thiếu 0, 1                 | 2/8; thiếu −1, 0, 1, 2, 9, 12   |

Hai tỷ lệ 2/4 bằng nhau nhưng thiếu những giá trị khác nhau. Thêm 5 không làm tăng tỷ lệ nào, vì 5 không thuộc tập cần kiểm thử trong những trường hợp này.

**Vì sao thử thêm 9?** Chỉ xét đoạn 9 đến 12. B01 chấp nhận 9 và 10, từ chối 11 và 12. Nếu hệ thống chỉ chấp nhận q = 10, ba số 10, 11 và 12 vẫn cho cùng kết quả như B01, nhưng 9 sẽ bị từ chối nhầm. Thử 9 giúp phân biệt hai cách xử lý trong giả thuyết này. 12 vẫn là giá trị cần kiểm thử theo 3-value ở biên trên, dù không phân biệt được hai cách. Đây không phải lỗi đã quan sát. Bao phủ đủ theo BVA không bảo đảm phát hiện mọi lỗi.

## Đọc thêm

- [ISTQB CTFL Syllabus v4.0.1, §4.2.2: Boundary Value Analysis](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=40).
- [ISTQB Glossary: Coverage](https://glossary.istqb.org/en_US/term/coverage?exact_matches_first=true).
