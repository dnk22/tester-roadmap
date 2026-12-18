---
lessonId: newbie-n02-connection-quality
domainId: newbie
moduleId: newbie-n02
slug: connection-quality
title: "Chất lượng kết nối và lỗi mạng"
locale: vi
version: 1
---

## Chậm ở đâu?

- **Tốc độ truyền:** ở mức đều 2 MB mỗi giây, truyền 10 MB cần khoảng 5 giây.
- **Độ trễ (latency):** khoảng chờ khi dữ liệu đi qua mạng, đo một chiều hoặc cả lượt đi và về. Tốc độ truyền cao vẫn có thể đi kèm độ trễ lớn.
- **Từ lúc bấm đến lúc thấy kết quả** còn có thời gian xử lý và hiển thị. Chờ 8 giây không có nghĩa độ trễ mạng là 8 giây.

## So sánh cùng thao tác làm mới

- **Chậm:** vẫn nhận được bản mới nhưng lâu hơn mốc so sánh.
- **Chập chờn:** lúc nhanh, lúc chậm hoặc thất bại. Ghi riêng từng lượt.
- **Mất kết nối:** bản cũ có thể vẫn hiện dù không lấy được bản mới qua đường đã ngắt.
- **Có mạng lại:** theo yêu cầu, lịch phải tự cập nhật hay cần bấm Làm mới?

## Hết thời gian chờ không có nghĩa là chưa lưu

**Timeout** nghĩa là đã quá giới hạn chờ. Dịch vụ có thể đã lưu lượt đặt chỗ nhưng xác nhận chưa về kịp. Khi có mạng, kiểm tra danh sách đặt chỗ đã cập nhật trước khi cân nhắc gửi lại theo quy định, tránh tạo bản trùng.

**Bằng chứng:** giữ cùng môi trường, bản ứng dụng, thiết bị, tài khoản thử và dữ liệu. Ghi điều kiện mạng, thao tác, giờ bắt đầu, thời gian chờ, số lượt tái hiện, kết quả mong đợi và kết quả quan sát sau khi có mạng. Tách quan sát khỏi suy đoán.

## Tài liệu tham khảo

- [AWS: Độ trễ là gì?](https://aws.amazon.com/vi/what-is/latency/)
- [MDN: Understanding latency](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Understanding_latency)
- [AWS: Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter)
