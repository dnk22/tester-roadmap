---
lessonId: "newbie-n09-software-environments"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "software-environments"
title: "Môi trường phần mềm"
locale: "vi"
version: 1
---

## Bối cảnh chạy

Môi trường gồm bản đang chạy, runtime/tài nguyên, cấu hình, API/dữ liệu và quyền. URL là điểm vào, nhánh Git là lịch sử mã; không cái nào tự xác định cả hệ thống. Hai URL có thể nối chung dịch vụ. Tách môi trường giúp kiểm tra an toàn nhưng sandbox, quyền và dữ liệu thử có thể khác nơi thật.

## Đọc tên theo mục đích

Local: thử trong máy cá nhân; DEV: tích hợp; TEST/QA: kiểm tra có kiểm soát; UAT: hoạt động nghiệp vụ nghiệm thu, không nhất thiết một nơi riêng; Staging: xác minh gần điều kiện PROD; PROD: người dùng thật. Không có một chuỗi bắt buộc cho mọi dự án. Cùng nhãn 1.4.0 có thể là DEV build 144 và TEST build 142. So đúng build, vai trò, phạm vi mở tính năng, trình duyệt và thiết bị đã được giao.

## Ca đăng nhập

LOGIN-6 giao TEST `shop-qa.example`, tài khoản T-A17 có sau khi lô Q7 nạp 09:00, build 142. DEV `shop-dev.example`, build 144, chỉ có D-B02. T-A17 bị từ chối ở DEV chưa chứng minh TEST lỗi. Kiểm tra đúng URL, vai trò, lô đã nạp, bản và mốc. Ghi thông báo quan sát, không sao chép bí mật. Một ca đặt lịch UAT có thể dùng cùng máy TEST nhưng bộ dữ liệu khác.

## Tài liệu tham khảo

- [GitHub Docs: Môi trường triển khai và phạm vi bảo vệ](https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments)
- [The Twelve-Factor App: Sự tương đồng giữa môi trường](https://12factor.net/dev-prod-parity)
