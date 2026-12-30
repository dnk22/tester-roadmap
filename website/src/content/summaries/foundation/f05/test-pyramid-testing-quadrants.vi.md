---
lessonId: "foundation-f05-test-pyramid-testing-quadrants"
domainId: "foundation"
moduleId: "foundation-f05"
slug: "test-pyramid-testing-quadrants"
title: "Test Pyramid và Testing Quadrants"
locale: "vi"
version: 1
---

## Test Pyramid: một ca kiểm bao nhiêu phần?

**Test Pyramid** (mô hình hình tháp biểu diễn phạm vi tương đối của các nhóm ca kiểm) giúp phân bổ công kiểm thử. Đáy thường rộng vì có nhiều ca nhỏ, tách riêng và chạy nhanh. Lên cao, mỗi ca đi qua nhiều phần hơn, ít tách biệt và thường chậm hơn, nên nhóm thường giữ ít ca hơn. Tên lớp và số ca phụ thuộc kiến trúc, mục tiêu và điều kiện kiểm thử; hình tháp không ấn định tỷ lệ hay người viết ca.

Ví dụ: ở cửa hàng giả lập Project B, thành viên hoặc khách có tiền hàng từ 500.000 đồng được miễn phí; các trường hợp còn lại trả 30.000 đồng.

| Lớp                       | Kiểm gì?                                                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Đáy: thành phần           | Chạy riêng phần tính phí với khách thành viên, tiền hàng 499.000 đồng; mong đợi phí 0 đồng.                                                                        |
| Giữa: tích hợp thành phần | Kiểm phần giỏ gửi đúng thông tin khách không phải thành viên và tiền hàng 500.000 đồng, rồi phần tính phí trả 0 đồng.                                              |
| Đỉnh: xuyên suốt          | **End-to-End** (E2E, kiểm từ đầu đến cuối một luồng): thêm số lượng hợp lệ, xem lại, xác nhận và thấy đơn Chờ thanh toán. Không dùng nhà cung cấp thanh toán thật. |

Ca ở đáy không cho biết các phần có trao đổi đúng hay người mua có đi hết luồng. Một ca xuyên suốt chỉ cho biết chuyện gì xảy ra trong một tình huống; không kiểm được mọi tổ hợp phí và thường khó khoanh vùng khi có lỗi. Hai cách kiểm bổ sung cho nhau.

## Testing Quadrants: nhìn theo hai trục

**Testing Quadrants** (mô hình bốn ô để phân loại hoạt động theo góc nhìn và mục đích) đặt góc nhìn **nghiệp vụ** hoặc **kỹ thuật** cạnh mục đích **hỗ trợ nhóm xây đúng** hoặc **đánh giá sản phẩm so với mong đợi**.

| Góc nhìn  | Hỗ trợ nhóm                                                                  | Đánh giá sản phẩm                                                                                       |
| --------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Nghiệp vụ | **Q2:** Dùng ví dụ để thống nhất phí phải hiện trước khi người mua xác nhận. | **Q3:** Quan sát người mua tìm và hiểu phí trên màn hình xem lại.                                       |
| Kỹ thuật  | **Q1:** Kiểm riêng logic tính phí để phản hồi sớm cho người phát triển.      | **Q4:** Đo thời gian hiện phí, đối chiếu ngưỡng không quá 2 giây trong thiết lập giả lập đã thống nhất. |

Cùng màn hình xem lại, Q2 giúp nhóm thống nhất hành vi cần xây, Q3 đánh giá trải nghiệm khi dùng. Các ô không phải bốn bước theo thứ tự, không quy định ai kiểm hoặc buộc chọn thủ công hay tự động. Muốn phân loại, hãy xác định **điều đang được kiểm và mục đích chính** của hoạt động đó.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §§5.1.6–5.1.7: Test Pyramid và Testing Quadrants](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=50)
