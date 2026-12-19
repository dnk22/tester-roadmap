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

TEST, Chromium, T-A17 Người mua: trước thao tác A = 1 × 40.000 ₫ và B = 1 × 25.000 ₫. Sau khi thêm A, A = 2, B = 1, tổng hiện 65.000 thay vì 105.000 ₫. Lúc 10:11 giờ VN, deploy 143 chưa hoàn tất; 10:12 bảng active web 142 và 10:13 About báo 1.4.0/build 142. Dự kiến 143, build API chưa biết.

Log giả lập: 10:13:22 ICT UI ghi đổi lượng CX-17; 03:13:23Z API ghi nhận CX-17; cùng giây có ERROR sandbox CX-99. Ghép hai dòng CX-17, không gán dòng CX-99 cho lỗi giỏ. Hỏi đầu mối xác nhận 143 đang phục vụ ở TEST và thông tin API đã lọc rồi thử lại cùng dữ liệu. Không kết luận bản sửa đã được chạy hay xác định nguyên nhân. Che token, cookie và dữ liệu thật.

## Tài liệu tham khảo

- [OpenTelemetry: Mô hình dữ liệu bản ghi sự kiện](https://opentelemetry.io/docs/specs/otel/logs/data-model/)
- [OpenFeature: Cờ tính năng và ngữ cảnh đánh giá](https://openfeature.dev/docs/reference/intro/)
- [The Twelve-Factor App: Tách lúc dựng và lúc chạy](https://12factor.net/build-release-run)
