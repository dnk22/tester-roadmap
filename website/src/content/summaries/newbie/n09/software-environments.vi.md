---
lessonId: "newbie-n09-software-environments"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "software-environments"
title: "Môi trường phần mềm"
locale: "vi"
version: 1
---

## Môi trường gồm những gì?

Môi trường gồm bản chạy, thiết lập, tài nguyên, API/dữ liệu và quyền. URL là điểm vào; nhánh Git không phải nơi chạy. Tách môi trường không nhất thiết tách máy.

| Tên            | Mục đích thường gặp                                             |
| -------------- | --------------------------------------------------------------- |
| Local / DEV    | Thử trên máy cá nhân / tích hợp thay đổi.                       |
| TEST/QA / UAT  | Kiểm tra có kiểm soát / nghiệp vụ nghiệm thu, có thể dùng TEST. |
| Staging / PROD | Thử gần điều kiện thật / phục vụ người dùng thật.               |

Không có thứ tự bắt buộc. Sandbox là vùng hoặc dịch vụ thử có kiểm soát; ca mẫu không chuyển tiền thật, nên không chứng minh luồng thu tiền thật.

## LOGIN-6: đọc các lớp, không đoán theo URL

| Bản web ở đâu?                 | Dịch vụ, lô và tài khoản                     |
| ------------------------------ | -------------------------------------------- |
| DEV · 144 · `shop-dev.example` | API/dữ liệu DEV; chỉ có D-B02.               |
| TEST · 142 · `shop-qa.example` | API TEST; Q7 nạp lúc 09:00, T-A17 Người mua. |
| PROD · 140 · `shop.example`    | Dịch vụ thật; không thuộc lượt thử.          |

09:05 T-A17 bị từ chối ở DEV; xác minh đúng TEST và Q7 trước khi thử lại. Hai nơi có thể cùng nhãn 1.4.0 nhưng khác build hoặc phạm vi mở tính năng. Ghi nơi/URL, mốc, web/API build nếu biết, lô, vai trò, phạm vi bật, thiết bị và trình duyệt; không ghi bí mật.

## Tài liệu tham khảo

- [GitHub Docs: Môi trường triển khai và phạm vi bảo vệ](https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments)
- [The Twelve-Factor App: Sự tương đồng giữa môi trường](https://12factor.net/dev-prod-parity)
