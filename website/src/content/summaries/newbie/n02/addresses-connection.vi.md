---
lessonId: newbie-n02-addresses-connection
domainId: newbie
moduleId: newbie-n02
slug: addresses-connection
title: "Địa chỉ và điểm kết nối"
locale: vi
version: 1
---

## Đọc một địa chỉ môi trường thử

Nhóm giao kiểm tra tại **sit.shop.example:8443** (ví dụ giả định). Nếu đang mở **uat.shop.example:8443**, hãy đối chiếu lại môi trường, bản ứng dụng và dữ liệu thử trước khi báo lỗi. Tên và cổng đúng theo phiếu thử quan trọng hơn việc hai trang trông giống nhau.

**Local** chạy ngay tại môi trường làm việc hiện tại; **DEV** dùng khi phát triển; **SIT** thử các phần hệ thống phối hợp; **UAT** kiểm tra mức đáp ứng nhu cầu người dùng đại diện; **PROD** phục vụ người dùng thật. Tên và quyền truy cập tùy dự án.

- **Tên miền (domain name)** là tên dễ đọc, ở đây là **sit.shop.example**.
- **Địa chỉ IP (IP address)** là địa chỉ số dùng để chuyển dữ liệu đến đích trên mạng. Ví dụ minh họa: **192.0.2.24**.
- **Hệ thống tên miền (DNS)** giúp tìm địa chỉ IP ứng với tên. Một tên có thể cho nhiều địa chỉ. Tra được địa chỉ chưa chứng tỏ dịch vụ đang hoạt động.
- **Cổng (port)** là điểm liên lạc được đánh số. Với cùng địa chỉ và cùng cách truyền, số cổng giúp phân biệt nơi nhận dữ liệu. **8443** và **8444** là hai cổng khác nhau; không tự thay thế cho nhau.

## Cùng chữ localhost, khác máy

**localhost** chỉ chính môi trường đang thực hiện kết nối. Khi trình duyệt chạy trực tiếp trên máy tính, **localhost:3000** trỏ về máy tính đó. Nhập cùng chuỗi trên trình duyệt của điện thoại thì đích lại ở điện thoại, dù cả hai cùng dùng một mạng Wi-Fi.

**Ghi nhớ:** đối chiếu tên hoặc IP, cổng và thiết bị đang mở ứng dụng với thông tin nhóm cấp. Nếu chỉ có địa chỉ dùng trên máy đồng nghiệp, hãy xin địa chỉ thử được phép dùng trên thiết bị của bạn.

## Tài liệu tham khảo

- [MDN: How the web works](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works)
- [MDN: Port](https://developer.mozilla.org/en-US/docs/Glossary/Port)
- [IETF: Localhost names (RFC 6761, mục 6.3)](https://www.rfc-editor.org/rfc/rfc6761.html#section-6.3)
