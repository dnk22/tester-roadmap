---
lessonId: "foundation-f07-test-execution"
domainId: "foundation"
moduleId: "foundation-f07"
slug: "test-execution"
title: "Thực hiện kiểm thử và ghi nhận kết quả"
locale: "vi"
version: 1
---

## Định nghĩa ca không phải hồ sơ đã chạy

**Test Case** (mô tả cách kiểm thử một tình huống) nêu điều kiện, dữ liệu, các bước và **Expected Result** (kết quả mong đợi theo căn cứ). **Test Run** (lượt thực hiện một tập ca) gắn việc đã làm với bản đang thử, bản ca, dữ liệu, thời điểm và phạm vi.

Ví dụ, C-TC01 của biểu mẫu giả lập Project C dùng `learner01@example.test` chưa có sẵn, tuổi 30 và đã đồng ý. Trước khi gửi, hãy đọc đúng chế độ hướng dẫn, bản và mã bộ dữ liệu, rồi đặt lại để tránh giữ trạng thái từ ca trước. Mong đợi là chấp nhận vì cả bốn điều kiện của biểu mẫu đều đạt. Chỉ sau khi nhìn thấy phản hồi mới điền **Actual Result** (kết quả thực tế quan sát được).

## Cách ghi bốn trạng thái

Ví dụ độc lập dưới đây là hồ sơ **mẫu được cung cấp**, không phải kết quả chạy Project C. Lượt khóa tủ K-R01 dùng bản K-A và bản ca r1. Phạm vi gồm kiểm mở tủ và phản hồi giao diện trong bộ dữ liệu tập.

| Mã, mong đợi                               | Điều đã thấy hoặc lý do chưa chạy             | Trạng thái                        |
| ------------------------------------------ | --------------------------------------------- | --------------------------------- |
| K-T01: Mã đúng mở tủ.                      | Nhập mã đúng, tủ mở.                          | Pass: khớp mong đợi.              |
| K-T02: Mã sai, tủ giữ khóa và báo lỗi.     | Tủ giữ khóa nhưng không hiện thông báo.       | Fail: thiếu phản hồi đã yêu cầu.  |
| K-T03: Thẻ khách mở được tủ cấp cho khách. | Không có thẻ khách trong bộ dữ liệu cần dùng. | Blocked: chưa có quan sát của ca. |
| K-T04: Hiển thị cảnh báo khi để cửa mở.    | Ca đã lên kế hoạch nhưng chưa làm vì hết giờ. | Not Run: chưa có quan sát của ca. |

Với một ca đã chạy đúng điều kiện, quyết định Pass hay Fail bằng cách so điều quan sát với mong đợi. Từ chối đầu vào sai có thể là Pass nếu đó là hành vi yêu cầu. Với Blocked hoặc Not Run như trên, để trống phần quan sát, ghi lý do thay vì chép mong đợi sang cột thực tế.

## Giữ lịch sử khi có bản khác

Nếu sau đó có K-B, tạo mã lượt khác và xác nhận bản, ca cùng dữ liệu trước khi thao tác. Dòng K-A vẫn giữ nguyên việc đã thấy trên K-A. Kể cả K-B dùng y hệt định nghĩa ca, không chuyển trạng thái của K-A sang K-B khi chưa có quan sát mới.

Để người sau lần lại được, mỗi dòng dùng mã ca và bản ca, kết nối với đầu lượt có bản đang thử, chế độ hoặc môi trường, bộ dữ liệu và thời điểm. Khi có ảnh hoặc trích đoạn quan sát phù hợp, thêm mã bằng chứng mà không thay kết quả bằng một liên kết trống nghĩa. Hồ sơ nên cho biết việc đã làm và việc chưa làm, không chỉ đếm các ca dự kiến.

## Đọc thêm

- [ISTQB CTFL v4.0.1, mục 1.4 và 5.4: Hoạt động kiểm thử và quản lý cấu hình](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
- [TestRail: Ghi kết quả cho ca trong lượt chạy](https://support.testrail.com/hc/en-us/articles/15813183376148-Submitting-test-results)
