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

**Version** là nhãn. **Build ID** nhận diện bản dựng hoặc artifact theo quy ước dự án. **Commit SHA** chỉ mốc mã nguồn. About có thể chỉ cho biết bản web, không nói build API hay cấu hình.

| Bối cảnh             | Lượt giả lập                                                              |
| -------------------- | ------------------------------------------------------------------------- |
| TEST, 10:13 ICT      | `shop-qa.example` · Chromium · T-A17 Người mua.                           |
| About và bảng deploy | 1.4.0/build 142 active từ `7cf142a`.                                      |
| Còn thiếu            | 143/`e7a019b` deploy dở lúc 10:11; `cart-api-test.example` chưa rõ build. |

Cấu hình có thể gắn lúc build hoặc đọc lúc chạy; cùng gói vẫn có thể khác sandbox hay cờ. Đó chưa phải nguyên nhân.

**Đọc log:** Timestamp ghi thời điểm và múi giờ. Level thường có INFO (thông tin), WARN (cảnh báo), ERROR (lỗi); do hệ thống quy ước, không chỉ ra nguyên nhân. Xem thành phần và sự kiện. Request ID nhận diện một yêu cầu; Correlation ID nối sự kiện khi cùng mã được truyền và ghi nhất quán.

```text
10:13:22 ICT  UI/INFO        CX-17  Đổi lượng; web 142
03:13:23Z     API/INFO       CX-17  Nhận yêu cầu
03:13:23Z     Sandbox/ERROR  CX-99  Không sẵn sàng
```

03:13:23Z = 10:13:23 ICT. CX-17 nối UI với API; ERROR CX-99 không thuộc lượt đó. Nhận yêu cầu chưa chứng minh tổng đúng; thiếu dòng trích không chứng minh sự kiện không xảy ra.

**Bàn giao:** Giỏ có A = 1 (40.000 ₫), B = 1 (25.000 ₫). Thêm A: A = 2, B = 1; tổng 65.000 ₫ thay vì 105.000 ₫ trên web 142. Chưa thử 143. Chờ xác nhận 143 đang chạy và build API được phép biết rồi thử cùng dữ liệu; che bí mật và dữ liệu thật.

## Tài liệu tham khảo

[OpenTelemetry: Bản ghi log](https://opentelemetry.io/docs/specs/otel/logs/data-model/) · [OpenFeature: Cờ tính năng](https://openfeature.dev/docs/reference/intro/) · [Twelve-Factor: Dựng và chạy](https://12factor.net/build-release-run)
