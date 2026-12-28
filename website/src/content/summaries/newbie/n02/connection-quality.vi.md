---
lessonId: newbie-n02-connection-quality
domainId: newbie
moduleId: newbie-n02
slug: connection-quality
title: "Chất lượng kết nối và lỗi mạng"
locale: vi
version: 1
---

## Ba khoảng thời gian khác nhau

**Latency** (độ trễ, khoảng thời gian dữ liệu đi qua mạng) có thể đo một chiều hoặc cả lượt đi và về giữa hai điểm. Ví dụ, độ trễ khứ hồi **200 ms** bằng **0,2 giây**. Một kết nối có thể truyền nhiều dữ liệu mỗi giây mà vẫn có độ trễ lớn.

**Tốc độ truyền** cho biết lượng dữ liệu chuyển được mỗi giây, chẳng hạn megabyte mỗi giây (MB/s). Nếu tốc độ giữ đều, thời gian riêng cho phần truyền nội dung bằng dung lượng chia cho tốc độ.

| Dung lượng (MB) | Tốc độ (MB/s) | Thời gian (giây) |
| --------------- | ------------- | ---------------- |
| 10              | 2             | 5                |
| 10              | 1             | 10               |
| 20              | 2             | 10               |
| 20              | 1             | 20               |

Hai lượt cùng mất 10 giây vẫn có thể truyền ở tốc độ khác nhau nếu dung lượng khác nhau. Dùng cùng tệp để so sánh. **Từ lúc bấm Tải đến khi mở được tệp** còn có thể gồm thời gian xử lý ở dịch vụ và trên thiết bị; nếu cả lượt mất 8 giây, không thể coi 8 giây đó là độ trễ mạng.

## So sánh các lượt làm mới lịch

Ví dụ mô phỏng giữ cùng SIT, bản ứng dụng, thiết bị, tài khoản thử và ngày học. Tính từ lúc bấm Làm mới đến khi lấy được bản mới hoặc có thông báo lỗi; phòng học sau khi cập nhật phải khớp dữ liệu mẫu.

| Điều kiện   | Ba lượt theo thứ tự                                          |
| ----------- | ------------------------------------------------------------ |
| Bình thường | Thành công sau 1, 1 và 1 giây                                |
| Chậm        | Thành công sau 6, 7 và 6 giây                                |
| Chập chờn   | Thành công sau 1 giây; lỗi sau 8 giây; thành công sau 2 giây |

Trung bình 1,5 giây của hai lượt thành công ở nhóm chập chờn bỏ mất lượt lỗi. Giữ thời gian và kết quả từng lượt, điều kiện, thông báo và số lượt tái hiện. Trong thử nghiệm thật, biểu hiện thiếu ổn định chưa đủ để xác định nguyên nhân; mốc nào là quá chậm còn tùy yêu cầu.

**Kết nối trở lại chưa có nghĩa lịch đã mới.** Lịch hiện A trước khi ngắt kết nối. Dịch vụ đổi sang B trong lúc ngắt, lượt làm mới báo lỗi và màn hình giữ A. Nối lại vẫn thấy A là phù hợp nếu bản thử yêu cầu bấm Làm mới; sau một lượt làm mới thành công cần thấy B. Nếu sản phẩm yêu cầu tự cập nhật, việc phải bấm tay mới thấy B cần được ghi nhận.

## Timeout chưa cho biết lượt đặt đã được lưu chưa

**Timeout** (hết thời gian chờ) cho biết thao tác đã quá giới hạn chờ. Dịch vụ có thể chưa nhận yêu cầu, hoặc đã lưu nhưng xác nhận chưa về kịp. Trước khi cân nhắc gửi lại, hãy kiểm tra danh sách vừa làm mới cho đúng tài khoản và buổi học; gửi lại khi kết quả chưa rõ có thể tạo lượt trùng nếu hệ thống không ngăn. Chỉ cân nhắc gửi lại khi đã xác định được trạng thái thực tế của lượt đặt và quy trình thử cho phép. Nếu trạng thái còn chưa rõ, giữ bằng chứng và hỏi lại theo quy trình.

Ví dụ đặt chỗ cho buổi vẽ của tài khoản mẫu M trên SIT: **9:00** danh sách mới còn trống; **9:02** bấm một lần, sau 8 giây ứng dụng báo hết thời gian chờ; **9:04** kết nối trở lại nhưng danh sách trống vẫn mang mốc 9:00. Bản đó có trước thao tác. Đến **9:05**, danh sách vừa làm mới có đúng một chỗ **Đã xác nhận**. Hãy bàn giao cả lần báo hết thời gian chờ lẫn kết quả mới và không đặt thêm. Xác nhận chỗ đặt không giải thích nguyên nhân hết thời gian chờ.

## Tài liệu tham khảo

- [AWS: Độ trễ là gì?](https://aws.amazon.com/vi/what-is/latency/)
- [MDN: Understanding latency](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Understanding_latency)
- [AWS: Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter)
