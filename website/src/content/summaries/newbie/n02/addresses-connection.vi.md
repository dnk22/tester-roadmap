---
lessonId: newbie-n02-addresses-connection
domainId: newbie
moduleId: newbie-n02
slug: addresses-connection
title: "Địa chỉ và điểm kết nối"
locale: vi
version: 2
---

## Đọc địa chỉ trong phiếu thử

Phiếu giao thử đơn hàng ở `sit.shop.example:8443`, nhưng trang đang mở là `uat.shop.example:8443`. Trang giống nhau và cùng cổng không có nghĩa là cùng môi trường. Trước khi báo lỗi thiếu đơn mẫu, so tên, cổng và bản ứng dụng hoặc dữ liệu mà nhóm cấp.

| Môi trường                       | Mục đích thường gặp                                         |
| -------------------------------- | ----------------------------------------------------------- |
| Local                            | Chạy trong chính môi trường làm việc hiện tại.              |
| DEV                              | Nhóm phát triển thử thay đổi đang làm.                      |
| SIT (System Integration Testing) | Thử các phần của hệ thống phối hợp với nhau.                |
| UAT (User Acceptance Testing)    | Người dùng đại diện kiểm tra ứng dụng có đáp ứng công việc. |
| PROD (Production)                | Phục vụ người dùng thật, không thay cho môi trường thử.     |

Tên, dữ liệu và quyền truy cập tùy dự án; phiếu thử của nhóm mới cho biết đích cần dùng. Các địa chỉ dưới đây là ví dụ giả định.

## Tra tên trước, thử kết nối sau

Trong `sit.shop.example:8443`, **Domain Name** (tên miền dễ đọc và dễ nhớ, dùng để tìm địa chỉ) là `sit.shop.example`; sau dấu hai chấm là **Port** (điểm nhận dữ liệu được đánh số) `8443`. Đây là cổng logic, không phải ổ cắm dây mạng.

1. Ứng dụng trên máy thử hỏi **DNS** (Domain Name System, hệ thống tra cứu thông tin theo tên miền) về `sit.shop.example`. Kết quả minh họa là `192.0.2.24`. Đây là một **IP Address** (địa chỉ dùng để chuyển dữ liệu qua mạng); một tên có thể cho nhiều địa chỉ IP.
2. Chính ứng dụng dùng địa chỉ và cổng để thử kết nối tới `192.0.2.24:8443`, không gửi dữ liệu đến dịch vụ qua DNS. Tra được địa chỉ chưa chứng tỏ dịch vụ đang hoạt động. Trên cùng máy trong ví dụ, hai dịch vụ dùng cùng cách trao đổi dữ liệu: cổng `8443` nhận cho dịch vụ đơn hàng của lượt thử, còn `8444` nhận cho dịch vụ hướng dẫn. Cùng IP chưa bảo đảm đúng dịch vụ, bản ứng dụng hay dữ liệu; số `8443` không mặc định chỉ SIT.

Cùng máy tính và cùng cổng `3000`, `unknown.example` không cho địa chỉ trong mô hình, còn `sit.shop.example` cho `192.0.2.24` nhưng ở cổng này không có dịch vụ nhận. Cả hai lượt đều không mở được dịch vụ, dù dừng ở hai bước khác nhau. Một đích mở được cũng có thể sai: `uat.shop.example:8443` mở dịch vụ UAT, không phải SIT trong phiếu.

## Cùng chữ localhost, khác máy

**localhost** chỉ chính môi trường đang thực hiện kết nối. Với trình duyệt chạy trực tiếp trên máy tính, `localhost:3000` tìm ứng dụng mẫu trên máy tính đó. Trên điện thoại, cùng chuỗi tìm ở chính điện thoại, nơi không có ứng dụng mẫu ở cổng `3000` trong ví dụ. Dùng chung Wi-Fi không làm hai đích thành một. Nếu thử trên điện thoại, xin nhóm xác nhận địa chỉ và cổng được phép dùng.

## Tài liệu tham khảo

- [MDN: How the web works](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works)
- [MDN: Port](https://developer.mozilla.org/en-US/docs/Glossary/Port)
- [IETF: Localhost names (RFC 6761, mục 6.3)](https://www.rfc-editor.org/rfc/rfc6761.html#section-6.3)
