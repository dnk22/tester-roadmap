---
lessonId: "newbie-n09-system-state-observation"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "system-state-observation"
title: "Quan sát và xác định trạng thái hệ thống"
locale: "vi"
version: 1
---

## Version không phải build

Version 1.4.0 là nhãn; build 142 hoặc 143 là đầu ra xác định; commit chỉ mốc mã nguồn. About có thể chỉ báo web, không báo API. Dùng About, bảng triển khai được cấp, hoặc thông tin đội cung cấp; ghi “chưa rõ” nếu thiếu.

## Thiết lập và log

Cấu hình chọn endpoint/cờ, có thể được đưa vào bản lúc dựng hoặc đọc lúc chạy. Hai nơi cùng artifact 143 nhưng nối hai sandbox khác có thể cho hành vi khác; đó là giả thuyết cần kiểm tra an toàn, không tự sửa config. Log có thời điểm, mức và nội dung; 03:13:23Z là 10:13:23 ICT. Ghép bằng mã CX-17 trong ví dụ; ERROR CX-99 không thuộc lượt đó chỉ vì cùng giờ.

## Ca CART-27

TEST, Chromium, T-A17 Người mua, 10:13 ICT: tăng A lên 2, B vẫn 1, tổng 65.000 thay vì 105.000 ₫. Web 1.4.0/build 142; dự kiến 143, build API chưa biết. Hỏi đầu mối xác nhận 143 đang phục vụ ở TEST rồi thử lại cùng dữ liệu. Không kết luận đã kiểm tra bản sửa hay tìm được nguyên nhân. Che token, cookie và dữ liệu thật.

## Tài liệu tham khảo

- [OpenTelemetry: Mô hình dữ liệu bản ghi sự kiện](https://opentelemetry.io/docs/specs/otel/logs/data-model/)
- [OpenFeature: Cờ tính năng và ngữ cảnh đánh giá](https://openfeature.dev/docs/reference/intro/)
- [The Twelve-Factor App: Tách lúc dựng và lúc chạy](https://12factor.net/build-release-run)
