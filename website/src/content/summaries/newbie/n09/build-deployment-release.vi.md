---
lessonId: "newbie-n09-build-deployment-release"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "build-deployment-release"
title: "Xây dựng, triển khai và phát hành phần mềm"
locale: "vi"
version: 1
---

## Từ mã nguồn đến bản đang chạy

**Build** (dựng bản) tạo đầu ra từ **Revision** (mốc trạng thái mã nguồn) và thiết lập; việc gom tệp, biên dịch hay đóng gói tùy dự án. **Artifact** là đầu ra được nhận diện và lưu lại. Gói ứng dụng đã dựng có thể dùng ngay làm gói triển khai; báo cáo kiểm tra kiểu cũng là artifact nhưng chỉ cho biết phần đã kiểm tra, không phải gói chạy.

**Lần theo bằng chứng:** Bản ghi hợp nhất nối thay đổi với nhánh đích và revision; thông tin gói nối revision và đầu vào với mã gói. **Deployment** (triển khai) đưa gói và thiết lập tới nơi chạy; bản ghi cho biết gói, đích và kết quả. Xác nhận mã bản dựng theo thành phần, nơi truy cập và thời điểm: triển khai thành công không bảo đảm mọi lượt truy cập gặp cùng bản.

**Release** (phát hành) đưa phiên bản/tính năng tới nhóm người dùng; phạm vi cho biết ai nhận gì, từ lúc nào. Retest (thử lại) mới cho biết hành vi trên đúng bản với quyền, dữ liệu và thao tác đã dùng. Trong Twelve-Factor, _release_ có nghĩa khác: bản dựng ghép cấu hình, sẵn chạy.

**Pipeline** tổ chức việc dựng, kiểm tra và chuyển bản. Kiểm tra kiểu có thể chạy trước đóng gói; smoke test (kiểm tra nhanh luồng chính) có thể chạy sau triển khai. Các việc có thể chạy song song hoặc theo điều kiện, không có thứ tự chung. Dấu xanh chỉ xác nhận các kiểm tra đã chạy đạt.

- **CI (continuous integration):** hợp nhất thay đổi nhỏ thường xuyên, kiểm tra tự động để phát hiện vấn đề sớm.
- **Continuous delivery:** giữ bản đủ điều kiện để triển khai; người phụ trách có thể quyết định bước lên PROD.
- **Continuous deployment:** tự đưa bản lên PROD khi đáp ứng chính sách. Tự động đưa bản vào TEST chưa nói đội áp dụng cách CD nào.

## Đọc hồ sơ CART-27 ở TEST

Dữ liệu mẫu, giờ ICT (UTC+07). Bản 142 và 143 có thể cùng mang nhãn 1.4.0.

| Thời điểm | Bản ghi                                                                        |
| --------- | ------------------------------------------------------------------------------ |
| 09:50     | TEST chạy web 142 từ `7cf142a`.                                                |
| 10:00     | PR #41 cho CART-27 hợp nhất vào `dev` tại `e7a019b`.                           |
| 10:06     | Build 143 từ `e7a019b` tạo gói; kiểm tra tính tổng cơ bản và kiểu dữ liệu đạt. |
| 10:11     | Triển khai 143 đến TEST chưa hoàn tất; web vẫn chạy 142.                       |
| 10:13     | Tester mở TEST: About báo 1.4.0, web 142.                                      |

**Tự đọc:** Lúc 10:11, gói nào đã có, bản nào đang chạy, căn cứ ở đâu? Đã đủ bằng chứng rollback chưa? Lúc 10:13, bạn ghi gì về bản quan sát và việc thử bản sửa? Cần hỏi ai, xác nhận gì và dùng lại dữ liệu nào?

Đối chiếu bản cần thử với bản quan sát. Nhờ đầu mối có quyền xác nhận thông tin thành phần còn thiếu; khi đủ điều kiện, thử lại cùng thao tác và dữ liệu, không tự triển khai.

## Có trong gói chưa có nghĩa mọi nhóm đã dùng

Ví dụ riêng: Build 207 đã triển khai ở Staging, chứa mã nhắc hẹn, nhưng **Feature Flag** (thiết lập điều khiển việc mở tính năng) chỉ mở cho nhóm thử có vai trò Lễ tân. Nhóm khác không thấy nút có thể đúng phạm vi mở dần. Release Notes mô tả phạm vi dự kiến hoặc đã công bố, không xác nhận bản đang chạy hay hành vi thực tế.

**Hotfix** là thay đổi gấp, vẫn cần kiểm tra và phê duyệt; không bỏ bước hay tự sửa PROD. **Rollback** quay về bản/trạng thái đã biết khi được hỗ trợ và cho phép. Cần bằng chứng lần quay về; triển khai dở không chứng minh rollback, đổi gói không tự đảo dữ liệu hay cấu trúc đã đổi.

## Tài liệu tham khảo

[AWS: CI/CD](https://docs.aws.amazon.com/prescriptive-guidance/latest/strategy-cicd-litmus/understanding-cicd.html) · [Twelve-Factor: Dựng và chạy](https://12factor.net/build-release-run) · [OpenFeature: Cờ tính năng](https://openfeature.dev/docs/reference/intro/)
