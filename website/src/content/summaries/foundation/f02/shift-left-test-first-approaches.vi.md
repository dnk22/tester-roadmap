---
lessonId: "foundation-f02-shift-left-test-first-approaches"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "shift-left-test-first-approaches"
title: "Kiểm thử sớm và phát triển định hướng kiểm thử"
locale: "vi"
version: 1
---

**Shift left** là đưa phản hồi kiểm thử có ích về sớm hơn, không bắt mọi phép kiểm chạy trước. Bản nháp giúp phát hiện chỗ thiếu quy tắc; dữ liệu đã xác định giúp chuẩn bị lượt kiểm; bản chạy và môi trường phù hợp mới cho quan sát thực thi. Đội dành thời gian phối hợp, chuẩn bị công cụ và dữ liệu từ sớm để tránh làm lại vì một cách hiểu chưa thống nhất. Đo thời gian một phần chạy riêng với tải và mốc so sánh đã định chưa chứng minh độ trễ của cả hệ thống.

## Hai kênh của cùng một lượt nhắc

Bản nháp **MNT-12 r0** chỉ nói báo cho người được nhắc tên. Một tác giả khác nhắc thành viên hợp lệ trong chủ đề T-09 bật mute, không có thông báo cũ. Quan sát mô phỏng trên **M11**, sự kiện E-17: **1 trong app, 1 email đến hộp thư thử**. Hộp thư thử chỉ ghi nhận thư chuyển tới nó. Nếu chưa có quy tắc định rõ mute ảnh hưởng kênh nào, số 1 của email không chứng minh r0 bị vi phạm.

Ngay lúc làm rõ bản nháp, đội đặt hai ví dụ bật mute và tắt mute cạnh nhau rồi hỏi người phụ trách sản phẩm (PO) về từng kênh. Quy tắc **r1** được chốt trước khi viết bản sửa: mute chặn email nhưng vẫn giữ nhắc tên trong app. Cùng điều kiện một lần nhắc, đặt lại dữ liệu giữa hai trường hợp:

| T-09     | Mong đợi trong app | Email hộp thư thử |
| -------- | -----------------: | ----------------: |
| Bật mute |                  1 |                 0 |
| Tắt mute |                  1 |                 1 |

R1 làm rõ cách so sánh kết quả trên bản phù hợp; không biến r1 thành yêu cầu mà M11 đã có trước. Phép kiểm tích hợp theo r1 cần khởi tạo lại dữ liệu, đi qua phần xử lý việc chờ, đợi hết việc của E-17 rồi đếm riêng cả hai kênh. **Chưa chạy.** Kể cả phép kiểm này qua, hộp thư thử không xác nhận email đến người thật.

## Đọc bằng chứng để nhận ra cách đội làm

- **ATDD (phát triển định hướng kiểm thử chấp nhận):** nghiệp vụ, tester và người phát triển cùng chốt hai trường hợp quan sát được trong bảng **trước khi viết phần sửa**. Đội dùng chúng để quyết định cần xây gì; bảng không phải là log đã chạy.
- **TDD (phát triển định hướng kiểm thử):** viết và chạy phép kiểm nhỏ trước. Với cùng lượt bật mute, quyết định riêng “yêu cầu gửi email?” mong đợi `false` nhưng mô phỏng trả `true` (đỏ vì sai hành vi); sửa vừa đủ cho `false` (xanh); chỉnh cấu trúc rồi chạy lại vẫn `false`, lượt tắt mute bảo vệ kết quả `true`. Điều này không kiểm hộp thư, giao diện hoặc phần xử lý việc chờ.
- **BDD (phát triển định hướng hành vi):** dùng từ ngữ chung để mô tả điều hệ thống làm. **Given** T-09 bật mute và thành viên hợp lệ chưa có thông báo; **When** tác giả khác nhắc một lần; **Then** sau khi xử lý hết việc của E-17, trong app có 1 thông báo và hộp thư thử nhận 0 email. Hướng tới chuyển ví dụ thành phép kiểm chạy được bằng cách chuẩn bị trạng thái, tạo sự kiện và so cả hai số đếm với mong đợi. Chuẩn bị một phép kiểm chạy được không có nghĩa đã thực thi; ba nhãn không tự chạy phép kiểm và không bắt buộc công cụ cụ thể.

TDD dẫn thay đổi ở phần nhỏ, ATDD dẫn tính năng bằng kỳ vọng chấp nhận đã thống nhất, BDD giữ cách hiểu chung về hành vi. Các cách có thể cùng dùng: ví dụ chấp nhận viết theo BDD, phép kiểm TDD bảo vệ quyết định nhỏ. Một bài kiểm tra viết sau mã không tự chứng minh rằng đội phát triển theo test-first.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §2.1.3 và §2.1.5](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=26): test-first và shift left.
- [Agile Alliance: Acceptance Test-Driven Development](https://agilealliance.org/glossary/atdd/): cùng hình thành kiểm thử chấp nhận.
- [Dan North: Introducing BDD](https://dannorth.net/blog/introducing-bdd/): ví dụ hành vi chung và khả năng thực thi.
