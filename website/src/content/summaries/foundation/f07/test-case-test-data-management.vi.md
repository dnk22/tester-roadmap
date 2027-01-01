---
lessonId: "foundation-f07-test-case-test-data-management"
domainId: "foundation"
moduleId: "foundation-f07"
slug: "test-case-test-data-management"
title: "Chuẩn bị và quản lý bộ kiểm thử"
locale: "vi"
version: 1
---

## Từ quy tắc đến ca có thể chạy

**Test Condition** (khía cạnh hoặc điều kiện cần kiểm) nêu điều cần phân biệt, như việc chấp nhận tại giới hạn tuổi. **Test Case** (mô tả cách kiểm thử một tình huống) biến điều ấy thành ca có điều kiện chuẩn bị, dữ liệu, bước và **Expected Result** (kết quả mong đợi theo căn cứ). **Test Data** (dữ liệu dùng để kiểm thử) là đầu vào và dữ liệu cần chuẩn bị để thực hiện được các bước.

Một ca với đầu vào hợp lệ có thể kiểm nhiều điều kiện cùng lúc. Muốn biết biểu mẫu xử lý đúng tại một giới hạn hay không, hãy giữ các điều kiện khác và chỉ thay đầu vào đang kiểm. Mã liên kết chỉ giúp lần lại căn cứ; muốn biết còn thiếu ca nào, đọc dữ liệu và hành vi mà ca đang kiểm.

## Ví dụ đã làm: kiểm giới hạn trên của tuổi

Trong biểu mẫu giả lập Project C, quy tắc C03 r2 nhận tuổi nguyên từ 18 đến 60, tính cả hai đầu. Quy tắc C05 chỉ cho chấp nhận khi email đúng định dạng mẫu, chưa có sẵn trong bộ dữ liệu, tuổi hợp lệ và đã đồng ý.

Dùng chế độ hướng dẫn, đặt lại biểu mẫu trước mỗi ca. Dùng cùng bộ dữ liệu trong đó `learner01@example.test` chưa có sẵn. Nhập email ấy, tuổi chỉ định, chọn đồng ý, gửi biểu mẫu tập và đọc phản hồi. Hai ca dùng cùng thao tác và chỉ đổi tuổi:

| Mã ca  | Căn cứ      | Tuổi | Mong đợi                   |
| ------ | ----------- | ---: | -------------------------- |
| C-TC04 | C03 r2, C05 |   60 | Chấp nhận.                 |
| C-TC05 | C03 r2, C05 |   61 | Từ chối vì ngoài giới hạn. |

Nếu đổi cả tuổi và ô đồng ý, phản hồi từ chối không còn cho biết riêng điều kiện tuổi có hoạt động đúng không. Các dòng trên mô tả mong đợi, không ghi biểu mẫu đã thực sự phản hồi ra sao.

## Kiểm dữ liệu riêng với kiểm nội dung ca

C-TC07 kiểm trùng theo C02. Ca cần đúng **fixture** (bộ dữ liệu và trạng thái chuẩn bị sẵn), trong đó đã có `existing@example.test`; với bộ ấy, mong đợi từ chối do trùng. Nếu chưa có bộ thì ghi “chưa sẵn sàng” ở dòng dữ liệu và yêu cầu đúng bộ cần kiểm. Đừng đổi sang email mới rồi xem đó là cùng phép thử, cũng đừng ghi Fail thay cho kết quả chưa quan sát.

Khi giao ca, giữ mã ca, bản ca, quy tắc và bản nguồn, điều kiện bắt đầu, dữ liệu, các bước và kết quả mong đợi. Ghi tình trạng chuẩn bị ở chỗ người chạy nhìn thấy được. Bảng tính có thể liên kết các dòng này bằng mã dù đã sắp xếp lại. Công cụ quản lý ca cũng tách ca có thể dùng lại khỏi bản ghi thuộc một lượt chạy; tạo ca không đồng nghĩa đã chạy.

## Đọc thêm

- [ISTQB CTFL v4.0.1, mục 1.4 và 4.2: Sản phẩm công việc và thiết kế kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
- [TestRail: Tạo Test Case](https://support.testrail.com/hc/en-us/articles/15760060756116-Creating-test-cases)
