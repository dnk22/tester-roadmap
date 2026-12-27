---
lessonId: "foundation-f04-white-box-test-techniques"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "white-box-test-techniques"
title: "Kỹ thuật kiểm thử hộp trắng"
locale: "vi"
version: 1
---

**White-box Testing** (kiểm thử dựa trên cấu trúc bên trong đối tượng kiểm thử) dựa vào thiết kế hoặc mã để tìm phần cần thử. Nếu chưa chạy được chương trình hoặc yêu cầu chưa rõ, bạn vẫn có thể lần theo các bước xử lý trên mô hình để tìm đầu vào cho **Test Case** (mô tả cách kiểm thử một tình huống, gồm dữ liệu, thao tác và kết quả mong đợi). Đường đi của mã không tự cho biết kết quả đúng nghiệp vụ.

## Đọc đoạn xử lý và đồ thị

Đoạn xử lý minh họa dùng `member`: `true` nếu khách là thành viên, `false` nếu không. Phí tính theo nghìn đồng.

    S1 fee = 30
    IF member THEN
      S2 fee = 0
    END IF
    S3 display(fee)

**Control Flow Graph (CFG)** (sơ đồ các đường mà chương trình có thể đi khi chạy) bắt đầu ở S1 rồi đến điểm quyết định D “Là thành viên?”. Đường T đi qua S2 để đổi phí thành 0; đường F bỏ qua S2 dù không có `ELSE`. Cả hai đường đều đến S3 để hiển thị phí rồi kết thúc.

                S1
                 | E1
                 v
             D: member?
           T/E2 |    | F/E3
                v    |
               S2    |
             E4 |    |
                +--+-+
                   v
                  S3
                   | E5
                   v
                Kết thúc

**Decision Outcome** (kết quả ở điểm quyết định, xác định đoạn mã đi theo nhánh nào) ở đây là T (True) hoặc F (False), không phải Test Case đạt hay không đạt. E2 và E3 phụ thuộc vào kết quả ở D. E1, E4 và E5 không phụ thuộc vào một quyết định mới.

## Tính Test Coverage trên mô hình

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) tính mỗi mục đã đi qua một lần, trên tổng số mục của tiêu chí đó.

- **Statement Coverage** (tỷ lệ câu lệnh có thể thực thi đã được bộ test đi qua): ở đây đếm S1, S2, S3, không đếm số dòng. Theo quy ước của bài, D là điểm quyết định, không phải câu lệnh thứ tư.
- **Branch Coverage** (tỷ lệ cạnh trong CFG đã được bộ test đi qua): đếm cả cạnh có điều kiện và không điều kiện. CFG này có **5 cạnh**, gồm E5 đến điểm kết thúc và không có cạnh riêng đi vào S1.

| Lượt thử                | Câu lệnh   | Cạnh đã đi qua | Số câu lệnh | Số cạnh |
| ----------------------- | ---------- | -------------- | ----------: | ------: |
| T · Thành viên          | S1, S2, S3 | E1, E2, E4, E5 |         3/3 |     4/5 |
| F · Không là thành viên | S1, S3     | E1, E3, E5     |         2/3 |     3/5 |
| Gộp hai lượt            | S1, S2, S3 | Tập E1–E5      |         3/3 |     5/5 |

Lượt T qua đủ ba câu lệnh nhưng bỏ sót E3. Lượt F bổ sung E3. Trong CFG này, đi qua đủ năm cạnh thì cũng đi qua đủ ba câu lệnh, nhưng chiều ngược lại không đúng. T/F chỉ là hai cạnh đi ra từ D, không phải toàn bộ Branch Coverage. Kiểm tra cách đếm trước khi so với báo cáo của công cụ. Các tỷ lệ trên thuộc mô hình, chưa phải số đo từ chương trình đang chạy.

**Condition Coverage** (tỷ lệ giá trị đúng hoặc sai đã được thử của từng điều kiện riêng) đếm các giá trị True/False thực sự được đánh giá, không phải kết quả chung của toàn quyết định. **Path Coverage** (tỷ lệ các đường thực thi đã đi qua trong phạm vi đang xét) đếm cả chuỗi cạnh theo thứ tự. Đi qua đủ từng cạnh không có nghĩa đã đi mọi đường hay thử mọi dữ liệu.

## Đối chiếu kết quả với yêu cầu nghiệp vụ

Bạn có thể chọn đầu vào F vì E3 chưa được thử sau lượt T. Muốn biết mức phí có đúng không, bạn cần **Test Oracle** (căn cứ xác định kết quả mong đợi hoặc đánh giá kết quả quan sát được). B02 quy định tổng tiền hàng là số nguyên không âm tính theo nghìn đồng. Khách được miễn phí nếu là thành viên **hoặc** có tổng tiền từ **500** trở lên. Các trường hợp còn lại trả **30**.

| Tổng tiền của khách không là thành viên | Đường | Phí mô hình (nghìn đồng) | Phí theo B02 (nghìn đồng) |
| --------------------------------------- | ----- | -----------------------: | ------------------------: |
| 499 nghìn đồng                          | F     |                       30 |                        30 |
| 500 nghìn đồng                          | F     |                       30 |                         0 |

**Black-box Testing** (kiểm thử dựa trên hành vi mong đợi) gợi ý lấy 499 và 500 ở hai phía của ngưỡng. Đoạn xử lý chỉ xét việc khách có phải thành viên, nên cả hai đầu vào cùng đi theo F và cho phí 30 nghìn đồng. Với giỏ 500 nghìn đồng, B02 lại quy định miễn phí. Đi qua đủ 5/5 cạnh không giúp phép đếm chỉ ra quy tắc còn thiếu. Đây là điểm không khớp giữa mô hình và yêu cầu, chưa phải lỗi quan sát trên sản phẩm thật.

**Experience-based Testing** (kiểm thử dựa vào kinh nghiệm để nghĩ ra tình huống đáng thử) bổ sung một cách chọn dữ liệu. Ví dụ riêng: tính thời gian trung bình bằng cách chia tổng thời gian cho số lượt. Thử với 2 lượt chưa cho biết điều gì xảy ra khi số lượt bằng 0. Phép chia thông thường không xác định khi mẫu số bằng 0, nên cần nghĩ đến Test Case này và làm rõ hệ thống phải xử lý thế nào.

Ba cách kiểm thử bổ sung cho nhau: cấu trúc chỉ ra phần chưa đi qua; yêu cầu chỉ ra hành vi và kết quả cần kiểm; kinh nghiệm gợi ý tình huống dễ bỏ sót.

**Đọc thêm**

- [ISTQB CTFL v4.0.1, mục 4.3: White-box Test Techniques](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=42)
- [JaCoCo: ví dụ về quy ước đếm coverage của một công cụ](https://www.jacoco.org/jacoco/trunk/doc/counters.html)
