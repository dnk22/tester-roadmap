---
lessonId: newbie-n02-client-server
domainId: newbie
moduleId: newbie-n02
slug: client-server
title: "Giao tiếp Client–Server"
locale: vi
version: 2
---

## Hai vai trò trong một lần trao đổi

**Máy khách (client)** là phía yêu cầu dịch vụ. **Máy chủ (server)** là phía tiếp nhận, xử lý và trả lời. Đây là vai trò trong một lần giao tiếp, không phân loại thiết bị theo kích cỡ hay sức mạnh.

**Giao thức (protocol)** là các quy tắc chung để hai bên biết cách trao đổi dữ liệu. Với chức năng xem lịch, hai bên còn phải thống nhất ý nghĩa dữ liệu, chẳng hạn cách biểu diễn ngày.

## Từ ngày được chọn đến giờ học trên màn hình

Trong ví dụ này, mỗi lần chọn ngày ứng dụng sẽ hỏi dịch vụ lịch.

1. Bạn chọn thứ Ba. Ứng dụng gửi **yêu cầu (request)** lấy lịch thứ Ba của lớp mẫu.
2. Dịch vụ tìm các buổi học phù hợp rồi gửi **phản hồi (response)**. Phản hồi có thể chứa lịch, thông tin không có buổi học hoặc thông báo lỗi.
3. Ứng dụng đọc dữ liệu, sắp xếp và hiển thị kết quả.

## Dùng Network để đối chiếu

Mở **DevTools → Network** trước khi chọn ngày, bằng F12 nếu hỗ trợ hoặc qua menu của trình duyệt. Chọn dòng yêu cầu lịch đúng lượt, lớp và ngày, rồi mở **Response**. Nếu cùng múi giờ mà phản hồi ghi 14:00 nhưng màn hình hiện 04:00, hãy ghi cả hai mốc. Network chỉ cho thấy điều trình duyệt quan sát được, không đủ để kết luận nguyên nhân gốc.

## Đừng đếm yêu cầu bằng số lần bấm

Lọc một danh sách đã tải có thể không cần trao đổi thêm. Ngược lại, một lần mở trang có thể khiến ứng dụng lấy lịch và ảnh riêng. Khi báo lỗi, ghi rõ phần nào đã hiện, phần nào thiếu và căn cứ của kết quả mong đợi.

## Tài liệu tham khảo

- [Chrome for Developers: Network panel](https://developer.chrome.com/docs/devtools/network/overview/)

- [AWS: Kết nối mạng máy tính là gì?](https://aws.amazon.com/vi/what-is/computer-networking/)
- [MDN: How the web works](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works)
- [MDN: Protocol](https://developer.mozilla.org/en-US/docs/Glossary/Protocol)
