---
lessonId: "foundation-f04-white-box-test-techniques"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "white-box-test-techniques"
title: "Kỹ thuật kiểm thử hộp trắng"
locale: "vi"
version: 1
---

**White-box Testing** (kiểm thử dựa trên cấu trúc bên trong đối tượng kiểm thử) dùng các thao tác và đường đi trong thiết kế hoặc mã để tìm chỗ cần thử. Bạn vẫn có thể dò tay đoạn mô tả logic khi chưa chạy được mã hoặc yêu cầu còn thiếu. Đường đi của mã không tự cho biết kết quả đúng nghiệp vụ.

## Đọc đoạn xử lý và đồ thị

Đoạn mô tả dùng `member` với hai giá trị: `true` (là thành viên), `false` (không là thành viên). Phí tính theo nghìn đồng.

    S1 fee = 30
    IF member THEN
      S2 fee = 0
    END IF
    S3 display(fee)

**Control Flow Graph (CFG)** (sơ đồ các đường có thể đi khi đoạn mã chạy) bắt đầu ở S1 rồi đến điểm quyết định D “Là thành viên?”. Đường T đi qua S2 để đổi phí thành 0; đường F bỏ qua S2, kể cả khi không có `ELSE`. Hai đường gặp ở S3 để hiển thị phí rồi kết thúc.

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

T/F là kết quả logic của IF, không phải test đạt/rớt. E2 và E3 phụ thuộc vào câu trả lời ở D. E1, E4 và E5 không phụ thuộc một quyết định mới.

## Tính các mục đã đi qua trong mô hình

**Statement Coverage** (tỷ lệ câu lệnh có thể thực thi đã được test chạy qua) đếm S1, S2, S3, không đếm số dòng; D chỉ là điểm quyết định theo cách biểu diễn này. **Branch Coverage** (tỷ lệ cạnh luồng điều khiển đã được test đi qua) đếm cả cạnh có điều kiện lẫn cạnh không điều kiện. CFG này có **5 cạnh**, gồm E5 ra điểm kết thúc và không có cạnh riêng đi vào S1.

| Lượt dò tay             | Câu lệnh   | Cạnh theo thứ tự | Statements | Branches |
| ----------------------- | ---------- | ---------------- | ---------: | -------: |
| T · Thành viên          | S1, S2, S3 | E1, E2, E4, E5   |        3/3 |      4/5 |
| F · Không là thành viên | S1, S3     | E1, E3, E5       |        2/3 |      3/5 |
| Gộp hai lượt            | S1, S2, S3 | Tập E1–E5        |        3/3 |      5/5 |

Riêng T đủ ba câu lệnh nhưng còn thiếu cạnh E3; lượt F đi đúng cạnh đó. Chỉ đếm mỗi mục một lần khi gộp. Trong CFG này, đủ năm cạnh thì đủ ba câu lệnh, nhưng chiều ngược lại không đúng. Hai cạnh T/F chỉ là hai cạnh đi ra từ D, không phải toàn bộ Branch Coverage. Khi so báo cáo của công cụ, kiểm tra quy ước đếm. Đây là các phân số trên mô hình, không phải số đo thực thi.

**Condition Coverage** (mức bao phủ giá trị đúng/sai của từng điều kiện riêng) đếm các giá trị True/False thực sự được đánh giá của mỗi điều kiện, không phải kết quả chung của toàn quyết định. **Path Coverage** (mức bao phủ các đường thực thi trong phạm vi đang xét) quan tâm cả chuỗi cạnh theo thứ tự. Đi đủ từng cạnh chưa chứng minh đã đi mọi đường hoặc thử mọi dữ liệu.

## Kiểm kết quả bằng căn cứ độc lập

Khi mới có đoạn mã, nhìn E3 còn thiếu sau lượt T đủ để đề xuất test F. Muốn kết luận phí đúng hay sai, vẫn cần **Test Oracle** (căn cứ xác định kết quả mong đợi hoặc đánh giá kết quả quan sát). B02 quy định: với tổng tiền hàng là số nguyên không âm tính theo nghìn đồng, thành viên **hoặc** tổng tiền từ **500** trở lên được miễn phí; các trường hợp khác trả **30**.

| Không là thành viên | Đường | Mô hình cho (nghìn) | B02 yêu cầu (nghìn) |
| ------------------- | ----- | ------------------: | ------------------: |
| 499 nghìn           | F     |                  30 |                  30 |
| 500 nghìn           | F     |                  30 |                   0 |

**Black-box Testing** (kiểm thử dựa trên hành vi mong đợi) gợi ý lấy 499 và 500 hai phía ngưỡng. Đoạn mô tả chỉ xét thành viên nên cùng đi F và cùng cho 30; B02 lại đòi 0 ở 500. Ngay cả 5/5 cạnh cũng không nhận ra chỉ bằng cách đếm rằng đoạn mô tả thiếu quy tắc này. Đây là chỗ không khớp giữa mô hình và yêu cầu, không phải lỗi đã quan sát trên sản phẩm.

**Experience-based Testing** (kiểm thử dựa vào kinh nghiệm để nghĩ ra tình huống đáng thử) cho một hướng khác: trong ví dụ riêng tính trung bình bằng cách chia tổng thời gian cho số lượt, đã thử 2 lượt không cho biết hệ thống xử lý thế nào khi có 0 lượt. Phép chia thông thường không xác định khi mẫu số bằng 0, nên đáng đề xuất test với dữ liệu này. Cần làm rõ hệ thống phải xử lý ra sao trước khi kết luận. Ba nguồn bổ sung nhau: cấu trúc chỉ chỗ chưa đi, yêu cầu cho dữ liệu và kết quả cần kiểm, kinh nghiệm gợi tình huống đặc biệt.

**Đọc thêm**

- [ISTQB CTFL v4.0.1, mục 4.3: White-box Test Techniques](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=42)
- [JaCoCo: ví dụ về quy ước đếm coverage của một công cụ](https://www.jacoco.org/jacoco/trunk/doc/counters.html)
