---
lessonId: "newbie-n05-data-formats"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "data-formats"
title: "Các định dạng dữ liệu phổ biến"
locale: "vi"
version: 1
---

## Một sản phẩm ở ba định dạng

Theo quy ước của mẫu, mã `0007` phải giữ đủ bốn ký tự; tên là “Bánh mè, nhỏ”, tồn kho là số `0` và `active` là Boolean `false` (không mở bán). Ba dạng văn bản sau mang cùng thông tin theo quy ước này.

**JSON** (định dạng biểu diễn đối tượng, mảng và giá trị) thường gặp trong phản hồi **API** (giao diện để các phần mềm trao đổi dữ liệu). Trong đối tượng, `code` và `name` là chuỗi, còn `stock` là số, `active` là giá trị đúng/sai. JSON cũng có giá trị riêng `null`.

```json
{ "code": "0007", "name": "Bánh mè, nhỏ", "stock": 0, "active": false }
```

**XML** (định dạng dùng thẻ đánh dấu) thường gặp trong tài liệu có cấu trúc. Mã nằm ở thuộc tính `code`, còn `name`, `stock` và `active` là các phần tử con của `product`. Bên đọc hiểu phần chữ `0` và `false` theo quy ước; chúng không vốn mang kiểu số hay Boolean như trong JSON.

```xml
<product code="0007">
  <name>Bánh mè, nhỏ</name>
  <stock>0</stock>
  <active>false</active>
</product>
```

**CSV** (định dạng văn bản dạng bảng, với các trường phân cách) thường dùng để nhập hoặc xuất bảng. Mẫu có tên cột và một dòng dữ liệu: mã, tên, tồn kho, cờ mở bán lần lượt là các trường 1–4. Dòng tên cột có thể được bỏ nếu hai bên đã thống nhất thứ tự trường. Bên đọc vẫn phải biết trường nào là mã, số hay cờ đúng/sai.

```csv
code,name,stock,active
0007,"Bánh mè, nhỏ",0,false
```

## Đọc đúng dòng rồi mới đọc giá trị

Nếu bỏ dấu nháy kép quanh tên, dòng dưới đây có năm trường thay vì bốn theo quy ước phân cách bằng dấu phẩy. Tên tách thành `Bánh mè` và ` nhỏ` (có dấu cách đầu); `0` chuyển sang vị trí thứ tư, dù `stock` là cột thứ ba. Công cụ nhập có thể xử lý khác nhau, nên chỉ từ dòng này chưa thể nói nó sẽ nhận hay từ chối.

```csv
0007,Bánh mè, nhỏ,0,false
```

## So văn bản gốc với kết quả đọc

Quy ước yêu cầu mỗi đối tượng JSON có trường `active` với giá trị Boolean `false`. Hai mẫu dưới đây là hai phản hồi riêng, mỗi mẫu là một đối tượng đầy đủ.

### Mẫu 1: Thiếu trường

```json
{ "code": "0007", "name": "Bánh mè, nhỏ", "stock": 0 }
```

Không thấy trường `active`, khác với trường có giá trị `false`.

### Mẫu 2: Giá trị không khớp

```json
{ "code": "0007", "name": "Bánh mè, nhỏ", "stock": 0, "active": true }
```

`active` có mặt và JSON đúng cú pháp, nhưng `true` không khớp với `false` theo quy ước.

### Khi công cụ đọc tệp

- **Mã hiển thị:** Nếu tệp gốc ghi `0007` còn bảng tính hiện `7`, đối chiếu cùng dòng và kiểm tra bảng tính đọc cột mã dưới dạng chuỗi hay số. Dấu nháy trong CSV không bảo đảm bảng tính giữ các số 0 đầu.
- **Dấu tiếng Việt:** UTF-8 là quy ước ghi ký tự thành các byte (đơn vị lưu trữ dữ liệu) rồi đọc các byte đó trở lại thành chữ. Nếu trình xem đọc cùng dòng là “Bánh mè, nhỏ” nhưng màn hình nhập hiện “Banh me, nho”, hãy kiểm tra hai công cụ có dùng UTF-8 như đã thống nhất không. Riêng sự khác nhau đó chưa cho biết nguyên nhân hay chứng minh tệp gốc bị hỏng.

## Tài liệu tham khảo

- [RFC 8259: Cấu trúc JSON](https://www.rfc-editor.org/rfc/rfc8259.html)
- [XML 1.0: Phần tử và thuộc tính](https://www.w3.org/TR/xml/)
- [RFC 4180: Quy ước CSV phổ biến](https://www.rfc-editor.org/rfc/rfc4180.html)
