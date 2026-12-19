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

`https://shop.example:8443/catalog?sort=price#results`: scheme là `https`, host là `shop.example`, port là `8443`, path là `/catalog`. Query `sort=price` mang thông tin cho ứng dụng; fragment `results` do trình duyệt xử lý, không gửi trong yêu cầu HTTP.

## Đọc cách trang được dựng

Trình duyệt yêu cầu tài nguyên và sử dụng phản hồi để dựng trang. **HTML** mô tả nội dung và cấu trúc, **CSS** trình bày, **JavaScript** có thể xử lý tương tác và lấy dữ liệu thêm. Ảnh hoặc dữ liệu có thể tải bằng các yêu cầu riêng. Trang hiện tiêu đề không chứng minh mọi ảnh và chức năng đã sẵn sàng.

**Đối chiếu:** Mở danh mục rồi bấm Sắp xếp. Nếu chỉ danh sách đổi, đó có thể là cập nhật một phần, không phải điều hướng lại tài liệu. Ghi địa chỉ, thao tác, vùng trống/sai và điều mong đợi. Chưa quy lỗi cho CSS hay máy chủ chỉ vì ảnh không hiện.

Khi mở URL danh mục, trình duyệt xác định nơi kết nối (DNS nếu cần), lấy tài liệu cho đường dẫn kèm query, đọc HTML để có khung và kết hợp CSS, JS, ảnh hoặc dữ liệu tải riêng. Fragment không theo yêu cầu. Chuyển sang chi tiết có thể mở tài liệu mới, nhưng sắp xếp có thể chỉ đổi danh sách từ dữ liệu đã có hoặc sau một lượt lấy dữ liệu; nhìn URL chưa đủ phân biệt.

## Tài liệu tham khảo

- [MDN: What is a URL?](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL)
- [MDN: How the web works](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works)
