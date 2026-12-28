---
lessonId: "newbie-n04-website-operation"
domainId: "newbie"
moduleId: "newbie-n04"
slug: "website-operation"
title: "Website hoạt động như thế nào?"
locale: "vi"
version: 1
---

## Đọc URL

**URL** (địa chỉ tài nguyên trên web) trong ví dụ là `https://shop.example:8443/catalog?sort=price#results`.

- **scheme** (cách truy cập) là `https`, trước dấu `://`; **host** (tên để xác định máy chủ) là `shop.example`.
- **port** (cổng dịch vụ) là `8443`, sau dấu `:`. Nếu không ghi cổng, **HTTPS** (cách trao đổi thông tin web qua kết nối được bảo vệ) mặc định dùng `443`.
- **path** (đường dẫn tới tài nguyên) là `/catalog`; **query** (phần tham số truy vấn trong URL) là `sort=price`, sau dấu `?`. Ứng dụng có thể dùng thông tin này để sắp xếp theo giá.
- **fragment** (phần định vị) là `results`, sau dấu `#`. Đổi phần này có thể chỉ đổi vị trí trong tài liệu.

Trong yêu cầu **HTTP** (giao thức trao đổi thông tin trên web) của ví dụ này, đường dẫn và tham số gửi lên máy chủ là `/catalog?sort=price`. Trình duyệt giữ fragment để xử lý, không gửi nó tới máy chủ.

## Đọc cách trang được dựng

Trình duyệt dùng lại kết nối hoặc mở kết nối mới, tra cứu địa chỉ máy chủ bằng **DNS** (hệ thống tra cứu thông tin theo tên miền) khi cần. Máy chủ gửi tài liệu **HTML** (nội dung và cấu trúc của trang). **CSS** (quy tắc trình bày) định bố cục và màu sắc; **JavaScript** (mã có thể chạy trong trình duyệt) xử lý tương tác hoặc lấy thêm dữ liệu. Trình duyệt có thể tải các tệp, ảnh và dữ liệu riêng, dùng bản đã lưu hoặc nhận chúng sau, không nhất thiết từ cùng máy chủ hay theo một thứ tự cố định.

## Phân biệt hai kiểu thay đổi

- Mở chi tiết M07 có thể thay tài liệu danh mục bằng tài liệu chi tiết.
- Bấm Sắp xếp có thể chỉ đổi vùng danh sách trong cùng tài liệu, bằng dữ liệu sẵn có hoặc tải thêm. Địa chỉ đổi không đủ để phân biệt hai kiểu.

Khi thử ở `/catalog?sort=price`, tiêu đề và dữ liệu danh mục có thể đã hiện trong khi ba vị trí ảnh vẫn trống. Ghi địa chỉ, thao tác, phần hiện hoặc còn thiếu và kết quả mong đợi; hình ảnh trên màn hình chưa cho biết phần nào gây ra vấn đề.

## Tài liệu tham khảo

- [MDN: What is a URL?](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL)
- [MDN: How the web works](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works)
