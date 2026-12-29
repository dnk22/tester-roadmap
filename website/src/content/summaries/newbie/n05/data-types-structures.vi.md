---
lessonId: "newbie-n05-data-types-structures"
domainId: "newbie"
moduleId: "newbie-n05"
slug: "data-types-structures"
title: "Kiểu dữ liệu và cấu trúc dữ liệu"
locale: "vi"
version: 1
---

## Giá trị và cách hiển thị

**Data Type** (kiểu dữ liệu) xác định hệ thống hiểu và dùng giá trị như thế nào. Mã `"0007"` là **String** (chuỗi ký tự) cần giữ đủ bốn ký tự; số lượng `7` là **Integer** (số nguyên) dùng để tính. Trường số nguyên không nhất thiết cho phép số âm. Số điện thoại có thể dùng chuỗi khi cần giữ số 0 đầu hoặc dấu cộng.

- Giá `19.995` có thể hiện thành `20.00` nếu quy tắc làm tròn cho kết quả đó. Cần biết hệ thống làm tròn lúc tính, lúc ghi hay lúc hiển thị; cách hiện này không cho biết giá được lưu bằng kiểu nào.
- **Boolean** (kiểu giá trị đúng hoặc sai) dùng `true` hoặc `false`; chuỗi `"false"` chứa chữ, không phải giá trị Boolean.

## Ngày, giờ và thời điểm

- `2026-12-19` và `19/12/2026` là cùng ngày trên lịch; `09:00` chỉ là giờ trên đồng hồ, chưa đủ để chỉ một thời điểm.
- `2026-12-19T09:00:00+07:00` (UTC+07:00) và `2026-12-19T02:00:00Z` (UTC) cùng chỉ một thời điểm. `Z` chỉ UTC, còn `+07:00` cho biết giờ ghi trong mẫu đi trước UTC bảy tiếng. Ngày sinh chỉ lưu dưới dạng ngày thì không tự đổi múi giờ.

## Phân biệt trường vắng mặt và giá trị có mặt

- `"note": null`: có trường `note`. **Null** biểu thị chưa có hoặc không có thông tin theo quy ước; không mặc nhiên là dữ liệu sai.
- `"note": ""`: có trường `note`, chứa chuỗi dài 0 ký tự. Nếu đối tượng đầy đủ không có khóa `note` thì trường này không xuất hiện.
- `"quantity": 0` và `"archived": false`: trường có mặt, lần lượt mang giá trị số `0` và Boolean `false`.
- **Default Value** (giá trị hệ thống dùng khi điều kiện đã định được đáp ứng): khi tạo phiếu, hệ thống điền `false` nếu không gửi `archived` và quy ước yêu cầu như vậy. Không suy ra gửi `"archived": null` cũng cho kết quả đó. Khi đối chiếu, hãy ghi rõ dữ liệu gửi đi thay vì nói chung là “để trống”.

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

**Object** (đối tượng gom dữ liệu theo tên trường) ngoài cùng chứa mã phiếu `orderCode` và `items`. **Array** (mảng, danh sách phần tử có thứ tự) `items` chứa hai đối tượng. Ở mẫu này, `0007` có số lượng `0` và `0008` có số lượng `2`. Đổi chỗ hai phần tử thì dòng đầu là `0008` với `2`; để tìm `0007`, đọc `productCode` trước rồi lấy `quantity` trong chính phần tử đó, vẫn là `0`.

Số `0` là giá trị đọc được trong mẫu, không có nghĩa quy tắc đặt hàng cho phép số lượng đó.

Nếu cùng phiếu có mã `0072` ở nguồn và `72` trong tệp xuất, ghi cả hai cùng yêu cầu giữ đủ bốn ký tự. Bạn biết mã không khớp, nhưng chưa biết hai số 0 mất ở bước nào.

## Tài liệu tham khảo

- [RFC 8259: Cấu trúc JSON](https://www.rfc-editor.org/rfc/rfc8259.html)
- [RFC 3339: Ngày giờ và độ lệch UTC](https://www.rfc-editor.org/rfc/rfc3339.html)
