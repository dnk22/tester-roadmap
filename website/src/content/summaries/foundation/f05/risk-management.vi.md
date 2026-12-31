---
lessonId: "foundation-f05-risk-management"
domainId: "foundation"
moduleId: "foundation-f05"
slug: "risk-management"
title: "Quản lý rủi ro"
locale: "vi"
version: 1
---

## Nhận diện và đọc mức rủi ro

**Product Risk** (rủi ro về chất lượng hoặc hành vi của sản phẩm) như khả năng phần mềm tính sai phí giao hàng. **Project Risk** (rủi ro cản trở dự án đạt mục tiêu) như khả năng thiếu dữ liệu nên không kiểm được thao tác hủy đúng lịch. Cả hai là điều có thể xảy ra, không phải lỗi đã xác nhận.

**Risk Matrix** (ma trận để tra mức rủi ro) dưới đây dùng thang 1–5, từ thấp đến cao, cho khả năng xảy ra (L) và mức ảnh hưởng nếu xảy ra (I). Điểm L × I được phân nhóm **T = Thấp (1–7), V = Vừa (8–14), C = Cao (15–25)**. Đây là quy ước minh họa, không phải tỷ lệ phần trăm hay **Severity** (mức độ ảnh hưởng của vấn đề đã ghi nhận).

| Hàng L / Cột I |   1 |    2 |    3 |    4 |    5 |
| -------------- | --: | ---: | ---: | ---: | ---: |
| 1              | 1 T |  2 T |  3 T |  4 T |  5 T |
| 2              | 2 T |  4 T |  6 T |  8 V | 10 V |
| 3              | 3 T |  6 T |  9 V | 12 V | 15 C |
| 4              | 4 T |  8 V | 12 V | 16 C | 20 C |
| 5              | 5 T | 10 V | 15 C | 20 C | 25 C |

Tra hàng L rồi cột I. Ở cửa hàng giả lập Project B, bốn rủi ro sản phẩm nằm ở các ô: R01 tính sai phí (L=4, I=5; 20 điểm, Cao), R02 chấp nhận số lượng không hợp lệ (L=3, I=4; 12 điểm, Vừa), R03 cho phép chuyển trạng thái sai (L=3, I=5; 15 điểm, Cao) và R04 hiện phí chậm (L=2, I=3; 6 điểm, Thấp). PR01, nguy cơ thiếu đơn riêng để kiểm hủy, cùng ô với R02 nhưng là rủi ro dự án: chuẩn bị dữ liệu để tránh trễ lịch, không phải sửa một lỗi đã tìm thấy.

## Chọn phạm vi và độ sâu

**Risk-based Testing** (chọn, ưu tiên và điều chỉnh kiểm thử dựa trên rủi ro) giúp nhóm kiểm sớm điều quan trọng và chọn cách kiểm phù hợp. Mức Cao không ấn định số lượng ca; mức Thấp không bỏ được tiêu chí đã thống nhất.

Quy tắc phí ở Project B: thành viên hoặc khách có tiền hàng từ 500.000 đồng trở lên được miễn phí; các trường hợp còn lại trả 30.000 đồng.

| Ca dự kiến | Thành viên |    Tiền hàng | Phí mong đợi |
| ---------- | ---------- | -----------: | -----------: |
| TC05       | Không      | 499.000 đồng |  30.000 đồng |
| TC06       | Không      | 500.000 đồng |       0 đồng |
| TC04       | Có         | 499.000 đồng |       0 đồng |

So TC05 với TC06 để kiểm tác động của ngưỡng tiền hàng, rồi so TC05 với TC04 để kiểm tác động của tư cách thành viên khi tiền hàng không đổi. Ba ca chạm tới 3/4 tổ hợp khả thi trong bảng quy tắc đầy đủ; còn thiếu giỏ thành viên có tiền hàng từ 500.000 đồng. Đây là phần dự kiến bao phủ, không phải bằng chứng các ca đã chạy hoặc rủi ro đã hết.

## Ứng phó và xem lại

- **Nhận diện và đánh giá:** ghi điều có thể xảy ra, hệ quả và lý do chọn L/I. Dùng mức đánh giá để quyết định phần cần kiểm sâu, phần cần chuẩn bị hoặc cần người có chuyên môn hỗ trợ.
- **Chọn cách ứng phó:** có thể giảm rủi ro bằng rà soát, kiểm thử và xử lý lỗi; lập phương án dự phòng, chuyển giao trách nhiệm có thỏa thuận, hoặc trình người có thẩm quyền cân nhắc chấp nhận phần còn lại.
- **Theo dõi rồi đánh giá lại:** với ca hủy, giao người chuẩn bị đơn riêng còn Chờ thanh toán, hẹn thời điểm xác nhận đơn dùng được và điều chỉnh lịch nếu thiếu. Có đơn chỉ giúp ca hủy bắt đầu, không chứng minh sản phẩm xử lý đúng. Khi báo kết quả, nêu cả **Residual Risk** (rủi ro còn lại sau khi đã ứng phó), chẳng hạn một quy tắc phí chưa được kiểm.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §5.2: Phân tích và kiểm soát rủi ro](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=51)
