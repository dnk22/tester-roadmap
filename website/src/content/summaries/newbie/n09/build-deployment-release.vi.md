---
lessonId: "newbie-n09-build-deployment-release"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "build-deployment-release"
title: "Xây dựng, triển khai và phát hành phần mềm"
locale: "vi"
version: 1
---

## Chuỗi bằng chứng

Build chuẩn bị phần mềm; artifact có định danh và có thể nối với revision. Deployment đưa gói/cấu hình tới nơi chạy; release mở phiên bản/tính năng cho nhóm người dùng. CI tích hợp thường xuyên và kiểm tra tự động. Continuous delivery giữ bản có thể bàn giao, có thể chờ quyết định phát hành; continuous deployment tự đưa thay đổi đạt điều kiện đến PROD theo chính sách. Không có thứ tự kiểm tra chung.

## Ca CART-27

09:50 TEST chạy 142 từ 7cf142a. 10:00 PR #41 merge e7a019b. 10:06 build 143 và check đạt. 10:11 triển khai 143 không hoàn tất; 10:13 TEST vẫn 142. Chưa retest bản sửa; hỏi đầu mối xác nhận 143 thực sự đang hoạt động rồi thử lại trên TEST.

## Phạm vi mở

Một cờ tính năng có thể chỉ mở nhắc hẹn cho vai trò Lễ tân dù bản đã có tính năng. Ghi chú phát hành không thay bằng chứng sử dụng. Rollback đưa về trạng thái/bản trước nếu được hỗ trợ, không tự đảo dữ liệu và không do tester tự thực hiện.

## Tài liệu tham khảo

- [AWS Prescriptive Guidance: CI, continuous delivery và continuous deployment](https://docs.aws.amazon.com/prescriptive-guidance/latest/strategy-cicd-litmus/understanding-cicd.html)
- [The Twelve-Factor App: Tách lúc dựng và lúc chạy](https://12factor.net/build-release-run)
- [OpenFeature: Cờ tính năng và ngữ cảnh đánh giá](https://openfeature.dev/docs/reference/intro/)
