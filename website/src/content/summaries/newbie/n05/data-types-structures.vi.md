---
lessonId: "newbie-n05-data-types-structures"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "data-types-structures"
title: "Kiểu dữ liệu và cấu trúc dữ liệu"
locale: "vi"
version: 1
---

## Giá trị, kiểu và định dạng

Chuỗi `"0007"` giữ bốn ký tự của mã; số 7 dùng để tính. Giá `19.995` có thể được làm tròn thành `20.00` khi hiển thị: so quy tắc và mốc làm tròn, đừng suy kiểu lưu trữ. Ngày `2026-12-19` không phải một thời điểm; cùng ngày, 09:00 ở UTC+07:00 và 02:00 ở UTC là cùng một thời điểm.

## Đọc phiếu 0072

```json
{
  "orderCode": "0072",
  "items": [
    { "productCode": "0007", "quantity": 0 },
    { "productCode": "0008", "quantity": 2 }
  ]
}
```

Đối tượng gốc chứa trường `orderCode` và mảng `items`. Hai phần tử trong mảng là đối tượng. Tìm theo mã `0007` (chuỗi), rồi đọc số lượng bằng 0 (số); đừng lấy vị trí dòng làm định danh. Khi mã nguồn `0072` thành `72` trong tệp xuất, đối chiếu chính sách giữ mã trước khi kết luận.

`"note": null` là trường có giá trị null; `"note": ""` là chuỗi rỗng; thiếu `note` là không có khóa. Số 0 và boolean `false` đều là giá trị có mặt. Giá trị mặc định chỉ áp dụng theo điều kiện của hợp đồng.

## Tài liệu tham khảo

- [RFC 8259: Cấu trúc JSON](https://www.rfc-editor.org/rfc/rfc8259.html)
- [RFC 3339: Ngày giờ và độ lệch UTC](https://www.rfc-editor.org/rfc/rfc3339.html)
