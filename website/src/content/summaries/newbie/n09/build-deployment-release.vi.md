---
lessonId: "newbie-n09-build-deployment-release"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "build-deployment-release"
title: "Xây dựng, triển khai và phát hành phần mềm"
locale: "vi"
version: 1
---

## Đọc trạng thái theo đúng bằng chứng

**Pipeline** tổ chức việc dựng bản, kiểm tra và triển khai, thường tự động hóa một phần. Kiểm tra có thể chạy ở nhiều mốc hoặc song song.

**Build** tạo đầu ra từ revision (mốc mã nguồn), không nhất thiết biên dịch hay đóng gói. Đầu ra lưu lại là artifact; đầu ra được chọn đưa tới đích là artifact triển khai. Báo cáo có thể là artifact, không phải bản ứng dụng để triển khai.

**Lần theo bằng chứng:** tìm artifact từ revision, xem lượt triển khai đến đích, xác nhận build đang phục vụ (active) và nhóm đã được mở tính năng (release), rồi đọc kết quả thử lại. Merge, CI xanh hay bắt đầu deploy không chứng minh các mốc sau.

**CI** (continuous integration, tích hợp liên tục) đưa thay đổi vào chung thường xuyên và kiểm tra tự động. **Continuous delivery** giữ bản sẵn để đưa lên PROD, có thể chờ duyệt. **Continuous deployment** tự động đưa bản đủ điều kiện lên PROD theo chính sách.

## Lần theo CART-27 tại TEST

```text
09:50  TEST active 142 từ 7cf142a.
10:00  PR #41 merge vào dev tại e7a019b.
10:06  Build 143 từ e7a019b, check tính tổng và kiểu đạt.
10:11  Deploy 143 không hoàn tất; TEST active 142.
10:13  Tester mở đúng TEST; vẫn là 142.
```

Chưa thử bản sửa: nhờ đầu mối xác nhận 143 đang phục vụ đúng nơi, rồi mới thử lại. Nhãn 1.4.0 không thay cho mã build.

**Đã có trong gói không phải đã mở.** Nhắc hẹn có trong gói 207 ở Staging, cờ chỉ bật cho Lễ tân. Hotfix sửa gấp theo quy trình; rollback được phép mới quay về bản/trạng thái đã biết, không tự đảo dữ liệu. Deploy lỗi không chứng minh đã rollback.

## Tài liệu tham khảo

[AWS: CI/CD](https://docs.aws.amazon.com/prescriptive-guidance/latest/strategy-cicd-litmus/understanding-cicd.html) · [Twelve-Factor: Dựng và chạy](https://12factor.net/build-release-run) · [OpenFeature: Cờ tính năng](https://openfeature.dev/docs/reference/intro/)
