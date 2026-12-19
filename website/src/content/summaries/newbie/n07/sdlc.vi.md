---
lessonId: "newbie-n07-sdlc"
domainId: "newbie"
moduleId: "newbie-n07"
slug: "sdlc"
title: "Vòng đời phát triển phần mềm (SDLC)"
locale: "vi"
version: 1
---

## Một tính năng đi qua vòng đời

SDLC nhìn từ nhu cầu đến sử dụng, vận hành và thay đổi. Các hoạt động có thể lặp, gối nhau hoặc quay lại; đây là ví dụ, không phải lịch cố định.

| Công việc              | Đầu ra dùng tiếp ở đâu?                                                                               |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| Từ nhu cầu đến yêu cầu | Khách muốn biết phí trước Đặt. Khu A: 25.000 ₫; chưa chọn: lời nhắc, không hiện 0 ₫.                  |
| Thiết kế và phát triển | Mẫu chỗ hiện phí và cách lấy phí; dùng để tạo bản chạy G07.                                           |
| Kiểm thử               | Trước bản chạy: hỏi khi chưa chọn thì sao, chuẩn bị dữ liệu. Trên G07: ghi kết quả đối chiếu yêu cầu. |
| Triển khai             | Đưa bản vào môi trường đích, chưa chứng minh đã mở cho khách.                                         |
| Vận hành và xem lại    | Phản hồi vùng C có thể bổ sung yêu cầu, thiết kế hoặc kiểm tra ở lượt sau.                            |

## Đọc đúng phiên bản

G07 chưa chọn khu vực: mong lời nhắc, thực tế 0 ₫. Ghi bản thử, điều kiện và sai lệch, không đoán lớp gây lỗi. Nếu lượt sau quyết định mặc định khu A, giữ bằng chứng G07 theo yêu cầu lúc đó. Không gọi thiếu vùng C là lỗi bản cũ nếu C chưa thuộc phạm vi.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1: Vòng đời phát triển và kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=25)
- [Winston W. Royce: Managing the Development of Large Software Systems](https://holub.com/goodies/royce.waterfall.pdf)
