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

**Build** tạo gói từ revision; nếu chọn gói đó để đưa tới đích, nó cũng là artifact triển khai. Báo cáo là artifact lưu lại, không phải gói ứng dụng. **Deploy** đưa bản tới đích; **active** là bản đang phục vụ; **release** nêu phạm vi được mở. Check có thể chạy ở nhiều mốc; CI xanh không phải retest.

CI tích hợp thường xuyên, có check tự động. Continuous delivery giữ bản sẵn lên PROD, có thể chờ duyệt. Continuous deployment tự đưa bản đủ điều kiện lên PROD.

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

- [AWS Prescriptive Guidance: CI, continuous delivery và continuous deployment](https://docs.aws.amazon.com/prescriptive-guidance/latest/strategy-cicd-litmus/understanding-cicd.html)
- [The Twelve-Factor App: Tách lúc dựng và lúc chạy](https://12factor.net/build-release-run)
- [OpenFeature: Cờ tính năng và ngữ cảnh đánh giá](https://openfeature.dev/docs/reference/intro/)
