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

Ví dụ: ở cửa hàng giả lập Project B, quy tắc B02 miễn phí cho thành viên hoặc khách có tiền hàng từ 500.000 đồng; các trường hợp còn lại trả 30.000 đồng.

| Tầng                                                                   | Ví dụ kiểm thử ở Project B                                                                                  | Phạm vi kết luận                                                                                |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Đáy: **Component Testing** (kiểm thử thành phần)                       | Kiểm riêng phần tính phí: thành viên, tiền hàng 499.000 đồng, mong đợi phí 0 đồng.                          | Kiểm logic tính phí, chưa biết các phần có trao đổi đúng hay không.                             |
| Giữa: **Component Integration Testing** (kiểm thử tích hợp thành phần) | Phần giỏ gửi đúng dữ liệu khách không phải thành viên và tiền hàng 500.000 đồng; phần tính phí trả 0 đồng.  | Kiểm trao đổi giữa hai phần, chưa biết người mua có đi hết luồng được không.                    |
| Đỉnh: **End-to-End** (E2E, kiểm thử xuyên suốt)                        | Thêm số lượng hợp lệ, xem lại, xác nhận và thấy đơn Chờ thanh toán; không gọi nhà cung cấp thanh toán thật. | Kiểm sự kết nối của nhiều bước trong một tình huống; khi sai, khó khoanh vùng phần gây lỗi hơn. |

Ca nhỏ giúp thử nhiều đầu vào của B02 và dễ khoanh vùng khi phần tính phí trả sai kết quả. Khi ghép hai phần lại, ca tích hợp còn kiểm việc dữ liệu có được gửi đúng không. Ca đó vẫn chưa cho biết người mua có thấy đúng phí trên màn hình xem lại.

Nếu chỉ có một ca xuyên suốt thành công với giỏ thành viên, bạn chưa biết giỏ không phải thành viên dưới ngưỡng miễn phí sẽ ra sao. Nhóm có thể giữ vài luồng mua hàng quan trọng ở đỉnh và bổ sung các tổ hợp hữu ích ở đáy. Các tầng bổ sung cho nhau.

## Testing Quadrants: nhìn theo hai trục

**Testing Quadrants** (mô hình bốn ô phân loại hoạt động kiểm thử) kết hợp góc nhìn **nghiệp vụ hoặc kỹ thuật** và mục đích **hỗ trợ nhóm hoặc đánh giá sản phẩm**.

| Góc nhìn / Mục đích | Hỗ trợ nhóm                                                                                                                                                   | Đánh giá sản phẩm                                                                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Nghiệp vụ           | **Q2:** Kiểm thử chức năng, ví dụ theo nhu cầu người dùng và điều kiện chấp nhận, kiểm qua API hoặc mô phỏng. Ví dụ: làm rõ phí phải hiện trước khi xác nhận. | **Q3:** Kiểm thử khám phá, tính dễ sử dụng hoặc chấp nhận với người dùng. Ví dụ: quan sát người mua tìm và hiểu phí trên màn hình xem lại.                                                                         |
| Kỹ thuật            | **Q1:** Kiểm thử thành phần hoặc tích hợp thành phần. Ví dụ: kiểm riêng logic tính phí để phản hồi sớm cho người phát triển.                                  | **Q4:** Smoke Testing (kiểm nhanh các chức năng chính), kiểm thử hiệu năng hoặc bảo mật. Ví dụ: đo từ lúc mở màn hình xem lại đến khi phí hiện, so với ngưỡng không quá 2 giây trong thiết lập tham chiếu giả lập. |

Cùng một màn hình, Q2 giúp nhóm xác định hành vi cần xây, còn Q3 đánh giá cách sử dụng thực tế. Tính dễ sử dụng thường nằm ở Q3 dù có thể là kiểm thử phi chức năng. Các ô là ví dụ điển hình, không phải bốn bước theo thứ tự hay quy tắc gán cứng từng loại kiểm hoặc công cụ.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §5.1.6: Test Pyramid](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=50)
- [ISTQB CTFL v4.0.1, §5.1.7: Testing Quadrants](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=51)
