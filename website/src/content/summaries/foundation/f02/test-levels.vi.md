---
lessonId: "foundation-f02-test-levels"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "test-levels"
title: "Các cấp độ kiểm thử"
locale: "vi"
version: 1
---

## Chọn cấp bằng ranh giới và mục đích

Một **test level** (cấp độ kiểm thử) là nhóm hoạt động kiểm thử được tổ chức và quản lý cùng nhau. Xác định **test object** (đối tượng đang kiểm) và mục đích trước; dùng **test basis** (căn cứ kiểm thử) như quy tắc, hợp đồng giao tiếp hoặc nhu cầu để đặt kỳ vọng. API, số màn hình và chức danh không quyết định cấp. Các cấp có thể thực hiện chồng thời gian, tùy điều kiện dự án.

Trong ví dụ giả lập, **Giỏ, Tính giá, Đơn hàng và Nhận hàng đều trong Shop**. **PayLab** là hệ thanh toán bên ngoài. Giỏ gửi số lượng và mã giảm sang Tính giá, Tính giá trả số tiền; đường đó nằm trong Shop. Shop gửi mã đơn và số tiền sang PayLab, PayLab trả kết quả để Shop ghép với đơn; đường đó qua biên hệ thống. Cả hai đều thuộc **integration testing** (kiểm thử tích hợp), không có thêm cấp thứ sáu.

## Năm lượt kiểm cho một quy tắc

Đơn có 2 món × 120.000 ₫, giảm cố định 20.000 ₫ hợp lệ, nhận tại cửa hàng phí 0 ₫. Kỳ vọng **220.000 ₫**. Dưới đây là các lượt độc lập; không có giao dịch thật.

| Cấp                                                              | Đối tượng, căn cứ và ví dụ bằng chứng                                                                                                                                                                        |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Component testing** (kiểm thử thành phần hoặc đơn vị)          | Kiểm Tính giá riêng theo quy tắc. Đầu vào đúng mà trả 240.000 ₫ thay vì 220.000 ₫: kết quả tính giảm chưa đúng.                                                                                              |
| **Component integration testing** (kiểm thử tích hợp thành phần) | Kiểm việc trao đổi giữa Giỏ và Tính giá theo thỏa thuận nội bộ. Tính riêng đúng, nhưng Giỏ gửi 1 thay vì 2: sai lệch khi trao đổi trong Shop.                                                                |
| **System testing** (kiểm thử hệ thống)                           | Kiểm Shop đã ráp theo đặc tả. Từ giỏ tạo đúng đơn và tổng 220.000 ₫ với PayLab mô phỏng thành công. Phép kiểm đạt trong Shop, không xác nhận giao tiếp thật với PayLab.                                      |
| **System integration testing** (kiểm thử tích hợp hệ thống)      | Đối chiếu hợp đồng giao tiếp giữa Shop và PayLab trong môi trường thử đại diện. Shop gửi đúng số tiền, nhưng không ghép được kết quả với mã đơn theo hợp đồng: trao đổi chưa đạt, chưa biết bên nào gây sai. |
| **Acceptance testing** (kiểm thử chấp nhận, nghiệm thu)          | Đối chiếu nhu cầu quầy: tìm đúng đơn đã trả và xác nhận giao một lần. Người đại diện quầy không phân biệt được đơn chưa trả: nhu cầu chưa được đáp ứng, dù các màn hình có thể đúng đặc tả hiện có.          |

Người chọn để phối hợp tùy bằng chứng cần: người có thể cô lập thành phần; người phụ trách các phần hoặc hai hệ giao tiếp; người có quyền kiểm toàn Shop; người dùng, vận hành hoặc bên thẩm định khi nghiệm thu. Kiểm đầu-cuối (**E2E**) nói đến hành trình liền mạch trong phạm vi đã nêu, không tự là nghiệm thu.

## Nhận diện hình thức nghiệm thu

**UAT** đối chiếu công việc của người dùng; **nghiệm thu vận hành** đối chiếu khả năng tiếp quản/vận hành như khôi phục theo tiêu chí; **nghiệm thu theo hợp đồng** dựa trên điều khoản chấp nhận; **nghiệm thu theo quy định** dựa trên yêu cầu áp dụng với bên có thẩm quyền thích hợp.

**Alpha** và **beta** đều do người đảm nhiệm vai trò bên ngoài tổ chức phát triển thực hiện. Alpha ở môi trường kiểm thử của bên phát triển; beta ở địa điểm bên ngoài môi trường đó. QA nội bộ khác đội không đủ để gọi alpha hay beta; số phiên bản cũng không xác định được.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §2.2–2.2.1 (tr. 28–29)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=28): phân biệt năm cấp và mục tiêu nghiệm thu.
- [ISTQB Glossary v3.3, ghi chú thuật ngữ (tr. 6)](https://api.glossary.istqb.org/storage/help/R0uz58NqLzUz48LVUuyGSF76NFj4LHQazSs0GlNS.pdf#page=6): phân biệt alpha và beta theo người thực hiện và nơi kiểm thử.
