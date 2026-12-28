---
lessonId: newbie-n02-client-server
domainId: newbie
moduleId: newbie-n02
slug: client-server
title: "Giao tiếp Client–Server"
locale: vi
version: 2
---

## Hai vai trò và một quy ước chung

**Client** (bên gửi yêu cầu sử dụng dịch vụ) gửi **Request** (yêu cầu gửi đi). **Server** (bên tiếp nhận và cung cấp dịch vụ) xử lý rồi gửi **Response** (phản hồi nhận về). Đây là vai trò trong từng lần trao đổi: dịch vụ lịch là Server khi trả lời điện thoại, nhưng là Client khi hỏi dịch vụ khác về phòng trống.

**Protocol** (giao thức, quy tắc để hai bên trao đổi dữ liệu) giúp bên nhận đọc được thông điệp. Hai bên còn phải hiểu thống nhất ý nghĩa của dữ liệu. Chẳng hạn, chuỗi “03/04” có thể chỉ hai ngày khác nhau, còn theo quy ước năm, tháng, ngày của Lịch lớp, `2026-04-03` chỉ ngày 3 tháng 4 năm 2026.

Danh sách rỗng và lời từ chối xem lịch đều có thể là phản hồi. Một vòng tròn đang xoay thì chưa cho biết yêu cầu đã được gửi hay phản hồi đã về hay chưa.

## Đối chiếu yêu cầu, phản hồi và màn hình

Bản web Lịch lớp trên SIT dùng lớp M, ngày thứ Ba 07/04/2026. Lịch mẫu đã xác nhận **14:00 · Phòng B**; máy thử và trường dùng cùng múi giờ, ứng dụng hiển thị theo định dạng 24 giờ.

| Chỗ kiểm tra                    | Dữ liệu trong ví dụ               |
| ------------------------------- | --------------------------------- |
| Network · `logo.svg`            | Dữ liệu ảnh logo, không phải lịch |
| Network · `lich-lop` · Request  | Lấy lịch lớp M, thứ Ba 07/04/2026 |
| Network · `lich-lop` · Response | 14:00 · Phòng B                   |
| Màn hình                        | 04:00 · Phòng B                   |

Mở **DevTools** (bộ công cụ dành cho nhà phát triển) bằng F12 nếu phím này hoạt động, hoặc qua menu trình duyệt. Mở **Network** trước khi chọn ngày. Tìm dòng lịch theo tên, xem lớp và ngày trong **Headers** hoặc **Payload** khi có, rồi đọc **Response** của cùng dòng.

Yêu cầu đúng lớp, đúng ngày. Phản hồi khớp giờ đã xác nhận, nhưng màn hình hiện 04:00. Ngay cả khi có đủ yêu cầu, phản hồi và màn hình như trên, bạn vẫn chưa đủ căn cứ để xác định nguyên nhân của chênh lệch giờ. Khi ghi nhận, nêu cả hai giá trị và múi giờ; không gửi thông tin đăng nhập hoặc sao chép cả nhật ký Network. Nếu chỉ có ảnh màn hình, đối chiếu giờ đang hiện với lịch đã xác nhận, đừng suy đoán dịch vụ đã trả giá trị nào hay vì sao giờ khác nhau.

## Một lần bấm không cho biết số yêu cầu

Lọc ảnh có thể không gửi thêm yêu cầu nếu dữ liệu cần lọc đã có trên thiết bị. Khi mở album mới, ứng dụng có thể lấy danh sách và ảnh thu nhỏ, nên tên album có thể hiện trước ảnh. Câu “Tên album đã hiện, ba ảnh cuối vẫn trống sau 10 giây” mô tả được phần có và phần thiếu mà không cần đoán số yêu cầu.

## Tài liệu tham khảo

- [Chrome for Developers: Network panel](https://developer.chrome.com/docs/devtools/network/overview/)

- [MDN: How the web works](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works)
