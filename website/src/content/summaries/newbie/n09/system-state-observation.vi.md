---
lessonId: "newbie-n09-system-state-observation"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "system-state-observation"
title: "Quan sát và xác định trạng thái hệ thống"
locale: "vi"
version: 1
---

## Thẻ bối cảnh CART-27

| Bối cảnh             | Lượt giả lập                                                              |
| -------------------- | ------------------------------------------------------------------------- |
| TEST, 10:13 ICT      | Chromium · T-A17 Người mua.                                               |
| About và bảng deploy | 1.4.0/build 142 active từ `7cf142a`.                                      |
| Còn thiếu            | 143/`e7a019b` deploy dở lúc 10:11; `cart-api-test.example` chưa rõ build. |

Cấu hình có thể gắn lúc build hoặc đọc lúc chạy. Hai nơi cùng gói vẫn có thể nối sandbox hoặc bật cờ khác. Đó là hướng kiểm tra, chưa phải nguyên nhân.

**Ba bản ghi đã lọc:**

```text
10:13:22 ICT  UI/INFO        CX-17  Đổi lượng; web 142
03:13:23Z     API/INFO       CX-17  Nhận yêu cầu
03:13:23Z     Sandbox/ERROR  CX-99  Không sẵn sàng
```

03:13:23Z là 10:13:23 ICT. CX-17 nối UI với API; không gán ERROR CX-99 cho lượt đó. Nhận yêu cầu chưa chứng minh tổng đúng; thiếu dòng trích chưa chứng minh không có sự kiện.

**Bàn giao:** A × 1 (40.000 ₫), B × 1 (25.000 ₫); thêm A, kỳ vọng 105.000 ₫, thấy 65.000 ₫ trên web 142. Chưa thử 143 hay biết nguyên nhân. Nhờ xác nhận 143 active và build API được phép biết rồi thử lại cùng dữ liệu; không chép bí mật.

## Tài liệu tham khảo

- [OpenTelemetry: Mô hình dữ liệu bản ghi sự kiện](https://opentelemetry.io/docs/specs/otel/logs/data-model/)
- [OpenFeature: Cờ tính năng và ngữ cảnh đánh giá](https://openfeature.dev/docs/reference/intro/)
- [The Twelve-Factor App: Tách lúc dựng và lúc chạy](https://12factor.net/build-release-run)
