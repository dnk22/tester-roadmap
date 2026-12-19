---
lessonId: newbie-n03-application-components
domainId: newbie
moduleId: newbie-n03
slug: application-components
title: "Các thành phần của ứng dụng"
locale: vi
version: 2
---

## Phân biệt việc từng phần làm

**Frontend** là phần tương tác và trình bày cho người dùng; có thể xử lý tại máy, chẳng hạn kiểm tra ô bắt buộc bị bỏ trống. **Backend** có thể xử lý yêu cầu, kiểm tra quyền và thực thi quy tắc chung. **Cơ sở dữ liệu** lưu và cung cấp lại dữ liệu. **Quy tắc nghiệp vụ** nói điều nào được phép hoặc cách ra quyết định; ví dụ hai người không thể giữ cùng một phòng trong cùng khung giờ.

Trong ứng dụng đặt phòng dùng chung, frontend hiển thị khung 9:00 và nhận thao tác Đặt. Bộ phận xử lý đối chiếu quy tắc với các lượt đã lưu. Nếu khung giờ trống, hệ thống có thể lưu lượt mới và đưa kết quả về để frontend hiển thị. Ba vai trò trên không nhất thiết là ba máy. Ví dụ, ứng dụng đổi đơn vị chạy tại máy có thể không cần backend từ xa hay cơ sở dữ liệu.

Client-side là xử lý trên thiết bị, ví dụ kiểm tra ô bỏ trống; server-side là xử lý ở dịch vụ, ví dụ xét trạng thái dùng chung trước khi lưu. Với cửa hàng thử, frontend nhận lựa chọn 2 × M07, backend đọc giá 40.000 đồng và kho còn 3, kiểm tra đủ hàng rồi tính 80.000 đồng. Nếu đủ hàng, nơi xử lý ghi đơn và trả mã cho frontend; nếu chỉ còn 1, trả lý do và không tạo đơn mới. Đọc tồn kho và ghi đơn là hai việc khác nhau.

**Tự kiểm tra:** Dùng phòng P02 đã được giữ lúc 9:00. Tài khoản thử thứ hai không được tạo lượt trùng. Kiểm tra cả thông báo từ chối và danh sách đặt phòng sau khi làm mới. Giao diện tô đỏ chỉ cho biết màn hình báo lỗi; nếu danh sách vẫn có lượt trùng, ghi cả hai bằng chứng thay vì kết luận phần nào gây lỗi.

Cảnh báo “Thiếu giờ bắt đầu” hiện trước khi bấm nút **Đặt** chưa cho biết nơi kiểm tra: form có thể kiểm tra tại thiết bị hoặc nhận kết quả từ xa khi người dùng rời ô nhập. Ghi điều nhìn thấy trước; chỉ xác định nơi xử lý khi có tài liệu thử nghiệm hoặc bằng chứng trao đổi dữ liệu phù hợp.

## Tài liệu tham khảo

- [MDN: Introduction to the server side](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Introduction)
- [Android Developers: Guide to app architecture](https://developer.android.com/topic/architecture)
