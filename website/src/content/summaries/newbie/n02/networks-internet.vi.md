---
lessonId: newbie-n02-networks-internet
domainId: newbie
moduleId: newbie-n02
slug: networks-internet
title: "Mạng máy tính và Internet"
locale: vi
version: 2
---

## Khi nào thao tác cần Internet?

**Mạng máy tính** nối các thiết bị để trao đổi dữ liệu hoặc dùng chung tài nguyên. **LAN** (Local Area Network, mạng cục bộ) có phạm vi như một văn phòng. Máy tính đã có tệp phiếu có thể gửi tới máy in cùng LAN nếu mạng trong phòng hoạt động và máy tính được phép dùng máy in. Đường ra Internet bị ngắt không nhất thiết làm bước in này dừng.

**Internet** liên kết nhiều mạng trên thế giới. Trong ví dụ này, máy tính truy cập dịch vụ lưu phiếu ở mạng khác qua Internet. Nếu tệp chỉ có ở dịch vụ đó, máy tính cần lấy tệp về rồi mới gửi tới máy in. Muốn nhận lịch mới từ dịch vụ lịch, cần cả đường kết nối tới dịch vụ lẫn chính dịch vụ đang hoạt động.

**Wi-Fi** nối điện thoại không dây vào mạng; **Mobile Data** (dữ liệu qua mạng di động như 4G/5G) dùng mạng của nhà mạng. Vạch Wi-Fi cho biết điện thoại thu được tín hiệu. Chỉ từ dấu hiệu đó, bạn chưa biết điện thoại có vào được Internet, có dùng được một dịch vụ cụ thể hay ứng dụng đang sử dụng kết nối nào. Tin nhắn mới cho biết dịch vụ nhắn tin liên lạc được vào lúc đó, nhưng không cho biết tin đi qua kết nối nào hay dịch vụ lịch có hoạt động không.

| Việc cần làm  | Điều kiện trong ví dụ chỉ dùng Wi-Fi                          |
| ------------- | ------------------------------------------------------------- |
| In tệp đã có  | Thiết bị tới được LAN và được phép dùng máy in đang sẵn sàng. |
| Vào Internet  | Có kết nối vào LAN và đường ra Internet hoạt động.            |
| Nhận lịch mới | Ngoài đường kết nối trên, dịch vụ lịch còn phải hoạt động.    |

Khi thử **SIT** (môi trường thử các phần của hệ thống phối hợp) hoặc **UAT** (môi trường để người dùng đại diện kiểm tra ứng dụng đáp ứng công việc), dùng đúng điều kiện trong phiếu thử. Một SIT nội bộ có thể cần mạng công ty hoặc **VPN** (mạng riêng ảo được cấp phép); có Internet qua 4G/5G không bảo đảm truy cập được SIT đó.

## Dùng mốc cập nhật để đọc kết quả

Trong ví dụ Lịch lớp, ứng dụng lưu lịch vào **cache** (bộ nhớ đệm để mở lại) và chỉ đổi mốc cập nhật khi nhận bản mới. Điện thoại lưu phòng A lúc **8:00**. Người quản lý lịch mẫu xác nhận trường đổi sang phòng B lúc **9:00**. Mở ứng dụng lúc **9:05** vẫn thấy A và mốc 8:00.

| Lượt làm mới          | Kết quả                                         |
| --------------------- | ----------------------------------------------- |
| 9:05, Wi-Fi văn phòng | Báo không cập nhật được; vẫn phòng A, mốc 8:00. |
| 9:06, Mobile Data     | Hiện phòng B, mốc 9:06.                         |

Phiếu thử cho phép dùng cả Wi-Fi văn phòng và Mobile Data để vào cùng SIT. Hai lượt dùng cùng điện thoại, tài khoản mẫu và buổi học; mỗi lượt chỉ dùng kết nối ghi trong bảng và đều bấm **Làm mới**. Điện thoại nhận phòng B ở lượt thứ hai, nhưng cả giờ và kết nối đều đổi nên chưa đủ thông tin để kết luận Wi-Fi gây lỗi. Khi B đã được lưu, thử lại cần mốc cập nhật mới hoặc một thay đổi mới được xác nhận; nhìn thấy B lần nữa chưa đủ.

## Tài liệu tham khảo

- [AWS: Kết nối mạng máy tính là gì?](https://aws.amazon.com/vi/what-is/computer-networking/)
- [Microsoft: Đã kết nối Wi-Fi nhưng không có Internet](https://support.microsoft.com/vi-vn/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows)
- [MDN: How does the Internet work?](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work)
