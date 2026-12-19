---
lessonId: "newbie-n05-data-types-structures"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "data-types-structures"
title: "Kiểu dữ liệu và cấu trúc dữ liệu"
locale: "vi"
version: 1
---

## Kiểu và hiển thị

Chuỗi giữ ký tự; số nguyên biểu diễn số đếm, số thập phân dùng cho giá trị có phần lẻ; boolean nhận true/false. Mã hàng `"0007"` không tương đương số 7 nếu phải giữ đủ ký tự. Giá `19.995` có thể hiện `20.00` theo quy tắc làm tròn; kiểm tra quy tắc thay vì suy kiểu lưu trữ. Ngày `2026-12-19` khác một thời điểm: `09:00+07:00` cùng ngày là `02:00Z`.

## Đọc cấu trúc

Đối tượng gom trường theo tên, mảng xếp phần tử có thứ tự và có thể chứa các đối tượng. Trong phiếu `0072`, dòng mã `0007` có số lượng 0 và dòng `0008` có 2: hãy tìm theo mã nếu danh sách đổi thứ tự.

## Không gộp các trạng thái

`note: null` là trường có giá trị null; `note: ""` chứa chuỗi rỗng; thiếu note là không có trường. 0 và false là giá trị có mặt. Giá trị mặc định chỉ áp dụng theo điều kiện đã định. Khi xuất phiếu `0072` mà tệp ghi `72`, ghi đúng phiếu, hai giá trị và quy tắc cần giữ mã; không suy đoán nguyên nhân.

## Tài liệu tham khảo

- [RFC 8259: Cấu trúc JSON](https://www.rfc-editor.org/rfc/rfc8259.html)
- [RFC 3339: Ngày giờ và độ lệch UTC](https://www.rfc-editor.org/rfc/rfc3339.html)
