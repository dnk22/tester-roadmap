---
lessonId: "newbie-n07-traditional-development-models"
domainId: "newbie"
moduleId: "newbie-n07"
slug: "traditional-development-models"
title: "Các mô hình phát triển phần mềm truyền thống"
locale: "vi"
version: 1
---

## Khi nhìn theo mốc: Waterfall

Yêu cầu đã chốt dẫn đến thiết kế, bản chạy, kiểm tra và bàn giao. Mỗi chặng dựa vào đầu ra đã rõ của chặng trước, có thể phản hồi về mốc bị ảnh hưởng. Quy tắc ổn định giúp chọn đúng bản làm căn cứ; phát hiện giả định sai muộn có thể kéo theo nhiều đầu ra phải sửa.

## Khi nhìn theo cặp: V-Model

Chữ V đi từ yêu cầu đến thiết kế ở **nhánh trái**, hiện thực ở **đáy**, rồi từ kiểm tra quy tắc chi tiết đến kết quả người dùng cần ở **nhánh phải**.

| Bên định nghĩa, từ rộng đến chi tiết | Bên kiểm tra sau khi có phần chạy             |
| ------------------------------------ | --------------------------------------------- |
| Yêu cầu xuất đúng chi nhánh          | Người dùng chọn Bắc có nhận đúng báo cáo Bắc? |
| Thiết kế truyền lựa chọn Bắc         | Các phần phối hợp giữ đúng mã chi nhánh?      |
| Quy tắc lọc kỳ báo cáo               | Phần lọc chọn đúng các dòng của kỳ?           |

Mỗi hàng nối ngang một đầu ra với bằng chứng, không phải lịch thực thi. Lên tiêu chí sớm không có nghĩa đã chạy kiểm thử. Tên đầu ra tùy dự án.

## R1 sang R2

R1 xuất chi nhánh đã chọn; R2 thêm tùy chọn mọi chi nhánh được phép. Xem lại thiết kế, dữ liệu và quyền, rồi kiểm tra cách chọn cũ vẫn đúng trên bản mới. Giữ bằng chứng R1 theo yêu cầu R1, không đánh giá bản cũ bằng điều chưa có hiệu lực.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1: Vòng đời phát triển và kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=25)
- [Winston W. Royce: Managing the Development of Large Software Systems](https://holub.com/goodies/royce.waterfall.pdf)
