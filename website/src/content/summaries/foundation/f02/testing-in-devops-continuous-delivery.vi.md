---
lessonId: "foundation-f02-testing-in-devops-continuous-delivery"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "testing-in-devops-continuous-delivery"
title: "Kiểm thử trong DevOps và phát hành liên tục"
locale: "vi"
version: 1
---

## Phản hồi để quyết định bước tiếp theo

**DevOps** (phối hợp giữa phát triển, kiểm thử và vận hành) cho các bên cùng nhìn bằng chứng và chuyển phản hồi về người có thể xử lý. **Continuous integration (CI)** (tích hợp liên tục) thường xuyên đưa thay đổi nhỏ vào nền mã chung, tạo bản có thể chạy (build) và chạy kiểm tra nhanh để sớm thấy sai lệch. **Continuous testing** (kiểm thử liên tục) lấy phản hồi ở nhiều điểm: có kiểm nhanh, kiểm sau khi lắp các phần cần thiết và đánh giá bằng tay. Không có một bước “Test” bắt buộc cho mọi đội, cũng không cần chạy hết mỗi lần tích hợp.

- **Continuous delivery**: duy trì khả năng triển khai bản đủ điều kiện khi cần. Có thể vẫn có người quyết định mỗi lần đưa bản lên môi trường phục vụ người dùng thật (PROD).
- **Continuous deployment**: bản đủ điều kiện được tự động đưa lên PROD theo chính sách, không có quyết định thủ công cho từng lần triển khai. Tự đưa bản lên môi trường kiểm thử (TEST) chưa đủ chứng minh điều này. Nhóm vẫn có thể quyết định riêng, bằng tay, khi nào mở tính năng đã triển khai cho người dùng.

## Đọc một chuỗi kiểm giữ chỗ

Trong ví dụ giả lập, một yêu cầu hợp lệ ở TEST-Tu-2 phải hiện “đã giữ” trong tối đa 5 giây. **Gate** là điều kiện để được đi tiếp; nó có phạm vi, không phải chứng nhận cả bản.

| Bước                                         | Quan sát và kết luận                                                                                                                 |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| P-203: tạo bản và kiểm nhỏ                   | Tạo bản thành công; 14/14 kiểm thành phần đạt với phụ thuộc giả báo “đã giữ”. Chưa đo thời gian của luồng tích hợp.                  |
| P-203: kiểm tích hợp                         | Giây thứ 5 vẫn “đang xử lý”: gate không đạt. Lượt kiểm khám phá vì vậy chưa chạy, không phải không đạt. Chưa biết phần nào gây chậm. |
| P-204: cùng phép kiểm, điều kiện tương đương | “Đã giữ” tại giây thứ 3: riêng phép kiểm này đạt; chưa kết luận toàn luồng hay quyền chuyển PROD.                                    |

Khi bàn giao, ghi bản, môi trường, điều kiện, kết quả mong đợi, điều quan sát và phần chưa chạy. Nếu thiếu dữ liệu thử nên chưa bắt đầu, hãy nêu rõ trở ngại chuẩn bị chứ không báo sai lệch nghiệp vụ chưa quan sát.

Kiểm tự động đáng tin cho phản hồi nhanh, lặp lại kiểm hồi quy, có thể tạo điều kiện chạy nhất quán và làm rõ tín hiệu như thời gian phản hồi. Cần đổi lại công viết, chạy và bảo trì bộ kiểm, dữ liệu thử và môi trường. Phép kiểm chập chờn hoặc mô phỏng không đại diện có thể cho tín hiệu sai. Con người vẫn cần kiểm khám phá, thử mức dễ dùng và đối chiếu nhu cầu.

## Nhìn lại bằng dấu hiệu so sánh được

**Retrospective** (buổi nhìn lại cách làm) hỏi điều gì nên giữ, điều gì nên thử cải thiện và khi nào xem tác dụng; dùng được ngoài Agile. Trong Scrum, Sprint Retrospective xem cách làm, còn Sprint Review xem kết quả Sprint và điều chỉnh hướng sản phẩm với các bên liên quan.

Ví dụ: 3/5 lượt tích hợp thiếu bộ chỗ trống thử, không phải ba lỗi giữ chỗ. Giữ bộ kiểm nhanh khoảng 2 phút. Một người bên dev/test theo dõi việc xác nhận dữ liệu trước lượt kiểm và tách nhãn “thiếu dữ liệu” khỏi “kiểm không đạt”. Sau 5 lượt tương đương, xem có thiếu không quá 1/5 lượt mà không làm phản hồi ban đầu chậm đáng kể không. Kết quả 2/5 chưa đạt mục tiêu; nếu chưa đo thời gian sau thì chưa biết tác động đến tốc độ. Mẫu nhỏ này không chứng minh nguyên nhân.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §2.1.4 và §2.1.6 (tr. 26–28)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=26): DevOps, kiểm thử và retrospective.
- [DORA: Continuous delivery](https://dora.dev/capabilities/continuous-delivery/): duy trì khả năng triển khai khi cần.
- [Scrum Guide 2020: Sprint Retrospective](https://scrumguides.org/scrum-guide#sprint-retrospective): mục đích của buổi nhìn lại trong Scrum.
