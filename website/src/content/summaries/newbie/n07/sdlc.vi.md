---
lessonId: "newbie-n07-sdlc"
domainId: "newbie"
moduleId: "newbie-n07"
slug: "sdlc"
title: "Vòng đời phát triển phần mềm (SDLC)"
locale: "vi"
version: 1
---

## Đọc vòng đời

SDLC mô tả công việc từ nhu cầu đến xây dựng, kiểm thử, triển khai, vận hành/bảo trì. Mô hình là biểu diễn cách tổ chức ở mức cao. Hoạt động có thể lặp hoặc gối nhau; không phải dự án nào cũng có chặng riêng theo cùng thứ tự.

## Dấu vết của một thay đổi

Cửa hàng muốn khách biết phí trước khi đặt. Yêu cầu mẫu: khu A hiện 25.000 ₫; nếu chưa chọn khu vực thì hiện lời nhắc, không hiện 0 ₫. Thiết kế nêu cách màn hình nhận phí, phát triển tạo bản G07, kiểm thử đối chiếu G07 với yêu cầu. Triển khai đưa bản vào môi trường đích; không tự chứng minh khách đã thấy. Phản hồi khu C có thể mở yêu cầu mới.

## Ghi bằng chứng

G07 chưa chọn khu vực: mong lời nhắc, thực tế 0 ₫. Ghi bản thử, dữ liệu và sai lệch, không đoán lớp gây lỗi. Có thể phát hiện câu chữ mơ hồ trước khi có bản chạy. Giữ mốc yêu cầu cũ khi một quyết định mới được đưa ra.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1: Vòng đời phát triển và kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=25)
- [Winston W. Royce: Managing the Development of Large Software Systems](https://holub.com/goodies/royce.waterfall.pdf)
