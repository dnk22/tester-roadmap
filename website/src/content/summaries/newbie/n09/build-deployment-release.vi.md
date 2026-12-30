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

**Build** (dựng bản) chuẩn bị đầu ra từ **Revision** (mốc trạng thái mã nguồn) và thiết lập cần thiết. Việc gom tệp, biên dịch hay đóng gói tùy dự án. **Artifact** là đầu ra có thể nhận diện và đã được lưu. Ví dụ, một lần chạy lưu cả gói ứng dụng kèm revision và báo cáo kiểm tra kiểu. Có thể chọn chính gói đã dựng để triển khai, không cần tạo gói thứ hai. Báo cáo cho biết phần nào đã được kiểm tra, không phải một gói chạy.

**Lần theo bằng chứng:** bản ghi hợp nhất nối thay đổi với nhánh đích và revision. Thông tin gói nối revision và đầu vào đã dùng với mã gói. Bản ghi **Deployment** (triển khai) cho biết gói được chọn, môi trường đích và kết quả. Tại nơi chạy, đối chiếu build theo thành phần, nơi truy cập và thời điểm thử: triển khai thành công không bảo đảm mọi lượt truy cập gặp cùng build.

Phạm vi **Release** (phát hành) cho biết ai nhận tính năng nào và từ lúc nào. Kết quả retest (thử lại) mới cho biết hành vi trên đúng bản với quyền, dữ liệu và thao tác đã dùng. Trong Twelve-Factor, _release_ là bản dựng ghép cấu hình, sẵn chạy; đó là nghĩa khác với phạm vi mở tính năng.

**Pipeline** tổ chức việc dựng, kiểm tra và chuyển bản. Kiểm tra kiểu có thể chạy trước khi đóng gói; smoke test (kiểm tra nhanh luồng chính) có thể chạy sau triển khai. Các việc có thể chạy song song hoặc theo điều kiện khác nhau. Không có một thứ tự áp dụng cho mọi đội; CI xanh chỉ nói về những kiểm tra đã chạy.

- **CI (continuous integration):** hợp nhất thay đổi nhỏ thường xuyên và kiểm tra tự động để biết sớm vấn đề.
- **Continuous delivery:** giữ bản đủ điều kiện để triển khai, bước lên PROD có thể do người phụ trách quyết định.
- **Continuous deployment:** tự đưa bản lên PROD khi đáp ứng chính sách. Tự động dựng, kiểm tra và đưa vào TEST chưa nói đội áp dụng cách CD nào.

## Đọc hồ sơ CART-27 ở TEST

Dữ liệu mẫu, giờ ICT (UTC+07). Bản 142 và 143 có thể cùng mang nhãn 1.4.0.

| Thời điểm | Bản ghi                                                                        |
| --------- | ------------------------------------------------------------------------------ |
| 09:50     | Trên TEST đang chạy web 142 từ `7cf142a`.                                      |
| 10:00     | PR #41 cho CART-27 hợp nhất vào `dev` tại `e7a019b`.                           |
| 10:06     | Build 143 từ `e7a019b` tạo gói; kiểm tra tính tổng cơ bản và kiểu dữ liệu đạt. |
| 10:11     | Lượt triển khai 143 đến TEST chưa hoàn tất; web đang hoạt động là 142.         |
| 10:13     | Tester mở TEST. About báo 1.4.0, web 142.                                      |

**Tự đọc:** (1) Đến 10:11, gói nào đã có, bản nào đang hoạt động và bằng chứng ở đâu? Có đủ để nói đã quay về bản trước không? (2) Đến 10:13, bạn ghi nhận được gì về lần thử và tình trạng kiểm tra bản sửa? Cần nhờ ai xác nhận thông tin nào, và dùng dữ liệu nào trước khi so sánh?

Để kết quả thử lại có giá trị, đối chiếu build cần thử với build bạn quan sát; nhờ đầu mối có quyền xác nhận thông tin thành phần còn thiếu, không tự khởi chạy triển khai. So sánh với cùng thao tác và dữ liệu khi điều kiện đã phù hợp.

## Có trong gói chưa có nghĩa mọi nhóm đã dùng

Ví dụ riêng: Build 207 ở Staging có mã nhắc hẹn, nhưng **Feature Flag** (thiết lập điều khiển việc mở tính năng) chỉ mở cho nhóm thử có vai trò Lễ tân. Nhóm khác không thấy nút có thể là đúng phạm vi mở dần. Release Notes mô tả phạm vi dự kiến hoặc đã công bố, không xác nhận bản đang chạy hay hành vi thực tế.

**Hotfix** đưa thay đổi gấp qua các bước kiểm tra và phê duyệt của đội; không cho phép bỏ qua các bước này hay tự sửa trực tiếp trên PROD. **Rollback** quay về bản hoặc trạng thái đã biết khi có hỗ trợ và được phép. Cần bằng chứng lần quay về; deploy dở không tự chứng minh rollback, và đổi gói không tự đảo dữ liệu hay cấu trúc đã đổi.

## Tài liệu tham khảo

[AWS: CI/CD](https://docs.aws.amazon.com/prescriptive-guidance/latest/strategy-cicd-litmus/understanding-cicd.html) · [Twelve-Factor: Dựng và chạy](https://12factor.net/build-release-run) · [OpenFeature: Cờ tính năng](https://openfeature.dev/docs/reference/intro/)
