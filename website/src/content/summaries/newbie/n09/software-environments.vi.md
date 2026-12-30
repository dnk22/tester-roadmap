---
lessonId: "newbie-n09-software-environments"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "software-environments"
title: "Môi trường phần mềm"
locale: "vi"
version: 1
---

## Nơi phần mềm chạy không chỉ là địa chỉ

**Environment** (môi trường phần mềm) gồm bản đang chạy, cấu hình, tài nguyên, dịch vụ, dữ liệu và quyền. Trình duyệt dùng thiết lập của **Frontend** (giao diện web) để gọi **API** (giao diện trao đổi giữa các phần mềm). Dịch vụ kiểm tra quyền, xử lý dữ liệu và có thể gọi thêm đối tác.

Cùng URL có thể chạy bản khác sau triển khai; hai URL có thể dùng chung dịch vụ. Nhánh Git tổ chức mã nguồn, không phải nơi chạy. Tách môi trường giúp bảo vệ người dùng thật và lặp lại ca thử, nhưng không bảo đảm cấu hình hay dữ liệu giống PROD.

- **Local:** thử nhanh trên máy cá nhân với cấu hình và dữ liệu giả riêng. **DEV:** đội dự án tích hợp thay đổi bằng dữ liệu phát triển.
- **TEST/QA:** người kiểm thử được cấp quyền xác minh với điều kiện và dữ liệu đã giao. **UAT:** đại diện nghiệp vụ/người dùng nghiệm thu theo phạm vi, có thể dùng chính TEST theo lịch.
- **Staging:** đội được phép thử một số điều kiện gần PROD với dữ liệu được phép dùng. **PROD:** phục vụ người dùng thật, không tự thử nghiệm ngoài quyền được cấp.

Đây không phải sáu nấc bắt buộc. **Sandbox** là vùng hoặc dịch vụ thử có kiểm soát. Sandbox thanh toán dưới đây mô phỏng chấp nhận hoặc từ chối, không chuyển tiền thật; điều đó không đúng cho mọi sandbox.

## LOGIN-6: Nối phiếu thử với lần quan sát

- **DEV – `shop-dev.example`, web build 144:** API và dữ liệu DEV; chỉ D-B02 để phát triển; thanh toán mô phỏng.
- **TEST – `shop-qa.example`, web build 142:** API TEST, lô thử Q7, T-A17 (Người mua) sau khi Q7 được nạp; sandbox thanh toán.
- **PROD – `shop.example`, web build 140:** dịch vụ, dữ liệu và người dùng thật; không thuộc lượt thử, không thử thanh toán.

LOGIN-6 được giao ở TEST với T-A17. TEST làm mới lúc **08:45**, nạp xong Q7 lúc **09:00**. Lúc **09:05**, thao tác với T-A17 ở DEV trả “Không thể đăng nhập”. Đây là quan sát ở DEV: chưa biết nguyên nhân và chưa biết kết quả trên TEST.

Trước khi ghi kết quả, hãy đối chiếu đúng nơi, bản, lô và quyền đã giao. Nếu tài khoản chưa có hoặc quyền chưa rõ, làm rõ thiết lập trước. Nếu đã xác nhận các điều kiện, tài khoản hợp lệ vẫn bị từ chối dù yêu cầu đã thống nhất là phải cho đăng nhập, bạn có căn cứ ghi sai lệch, chưa đủ để kết luận nguyên nhân.

## Cùng nhãn phiên bản vẫn cần so điều kiện

About đều hiện **1.4.0**, nhưng DEV là build **144** và có nút gợi ý cho hồ sơ thử của đội; TEST là build **142**, không mở gợi ý cho T-A17, vốn chỉ dùng biểu mẫu thông thường. Nút hiện khác nhau giữa hai nơi chưa đủ để báo lỗi. Hãy xác nhận nơi, bản, dữ liệu và nhóm được mở tính năng. Nếu có **Feature Flag** (thiết lập điều khiển việc mở tính năng), hãy xem nhóm được áp dụng thay vì suy từ nút.

Safari trên điện thoại so với Chrome trên máy tính đổi cả trình duyệt lẫn thiết bị. Muốn tách yếu tố trình duyệt, giữ nguyên thiết bị phù hợp, build, vai trò và dữ liệu khi có thể.

Khi ghi ca, nêu nơi thử được phép và URL, giờ/múi giờ, build web và API nếu biết, điều kiện mở tính năng, lô dữ liệu và giờ nạp, tài khoản giả/vai trò, thiết bị và trình duyệt. Đánh dấu thông tin chưa xác minh, không ghi bí mật.

## Tài liệu tham khảo

- [GitHub Docs: Môi trường triển khai và phạm vi bảo vệ](https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments)
- [The Twelve-Factor App: Sự tương đồng giữa môi trường](https://12factor.net/dev-prod-parity)
