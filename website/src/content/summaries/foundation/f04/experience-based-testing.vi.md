---
lessonId: "foundation-f04-experience-based-testing"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "experience-based-testing"
title: "Kiểm thử dựa trên kinh nghiệm"
locale: "vi"
version: 1
---

Kinh nghiệm giúp bạn chọn **nên kiểm gì**, không tự cho biết **kết quả đúng là gì**. Test Oracle (căn cứ để xác định kết quả mong đợi hoặc đánh giá điều quan sát được) có thể là một quy tắc đã thống nhất. Đừng dùng giả thuyết do mình nghĩ ra làm căn cứ chấm kết quả.

| Cách làm                                                                     | Bắt đầu từ đâu?                                                        | Bạn làm gì và giữ lại gì?                                                                                                                             |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Error Guessing (dựa vào kinh nghiệm để nghĩ chỗ dễ lỗi)                      | Kiểu lỗi trước đây, sự cố tương tự hoặc danh sách kiểu lỗi thường gặp. | Nêu giả thuyết có thể kiểm, chọn thao tác có thể làm lộ hiện tượng. Ghi lại lý do và phép kiểm đề xuất.                                               |
| Exploratory Testing (vừa tìm hiểu, nghĩ cách kiểm, chạy và đánh giá)         | Một mục tiêu và phần cần khám phá, còn gọi là test charter.            | Chạy phép kiểm, dùng điều vừa thấy để đổi hướng tìm hiểu hoặc chọn phép kiểm khác. Ghi đường đi, kỳ vọng, điều thấy, bước tiếp và phần chưa khám phá. |
| Checklist-based Testing (dùng danh sách các điểm cần kiểm để chọn phép kiểm) | Yêu cầu, điều người dùng coi trọng và kiểu lỗi nhóm từng gặp.          | Kiểm từng điểm có thể quan sát độc lập; lưu bằng chứng và làm mới danh sách khi có thông tin mới.                                                     |

## Ví dụ: Phí có theo giỏ vừa chỉnh không?

Trong mô hình giả lập, khách là thành viên **hoặc** có tiền hàng từ 500.000 đồng trở lên được miễn phí giao hàng. Các trường hợp còn lại có phí 30.000 đồng. Khách phải thấy phí trên màn hình xem lại trước khi xác nhận.

**Từ kinh nghiệm đến phép kiểm.** Một bản demo hư cấu từng hiện phí cũ sau khi sửa giỏ. Bạn nghi màn hình xem lại có thể giữ phí theo giỏ cũ. Với khách không phải thành viên, mở xem lại khi giỏ là 499.000 đồng, quay về tăng đúng 1.000 đồng rồi mở xem lại lần nữa. Mong thấy phí 30.000 đồng ở lượt đầu và 0 đồng ở lượt sau, vì mức 500.000 đồng đã thuộc nhóm miễn phí. Đây là **kỳ vọng thiết kế**, chưa phải kết quả chạy.

Nếu kiểu lỗi cũ là tạo bản ghi trùng khi gửi lặp, bạn vẫn cần hỏi nhóm kết quả đúng của lần gửi thứ hai; mô hình chưa quy định việc đó.

**Từ quan sát đến bước tiếp.** Trong một lượt minh họa 12 phút, mục tiêu là tìm hiểu phí trước xác nhận khi người mua quay lại sau khi sửa giỏ. Quan sát _được cung cấp trong kịch bản_ là giỏ đã sửa lên 500.000 đồng vẫn hiện phí 30.000 đồng thay vì 0. Đề xuất phép so sánh: mở màn hình xem lại của giỏ **mới** cũng có 500.000 đồng tiền hàng, vẫn dùng khách không phải thành viên.

- Nếu giỏ mới hiện 0, nên xem kỹ đường đi quay lại sau khi sửa giỏ.
- Nếu giỏ mới vẫn hiện 30.000 đồng, nên kiểm dữ liệu và cách xử lý đúng ngưỡng.

Cả hai kết quả trên chỉ là khả năng, không phải dữ liệu đã đo. Phép so sánh giúp chọn đường tìm hiểu tiếp, không chứng minh nguyên nhân. Mang đường đi, số liệu, kỳ vọng, quan sát hư cấu, bước chưa chạy và phần chưa xét (như gửi lặp hay tốc độ) vào debrief (trao đổi ngắn sau lượt kiểm). Lượt 12 phút chỉ là một cách bố trí thời gian, không phải định nghĩa của Exploratory Testing.

## Từ mục quá rộng đến mục kiểm được

Thay “Checkout hoạt động tốt” bằng câu hỏi có thông tin, nơi và thời điểm để đối chiếu: “Trước khi xác nhận đơn, khách có thấy phí giao hàng trên màn hình xem lại không?”

| Điểm cần kiểm riêng                                                     | Căn cứ đối chiếu                                                                                                                                                      |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Có thấy khoản phí trước khi xác nhận?                                   | Mở màn hình xem lại của giỏ hợp lệ, chưa xác nhận; kiểm sự xuất hiện của khoản phí.                                                                                   |
| Phí của khách không phải thành viên với giỏ 499.000 đồng có đúng không? | Đọc giá trị và so với 30.000 đồng. Có hiển thị và hiển thị đúng là hai việc khác nhau.                                                                                |
| Hệ thống có từ chối số lượng 11 không?                                  | Quy tắc cho đầu vào số nguyên chỉ nhận 1 đến 10, tính cả hai đầu. Kiểm nhận hay từ chối, không tự đặt thông báo hay suy rộng sang dữ liệu trống hoặc số không nguyên. |

Danh sách có thể giúp đồng đội nhất quán về **điểm cần nhớ** dù mỗi người chọn dữ liệu và đường đi khác nhau. Nếu cần lặp chính xác, ghi thêm dữ liệu và bước thực hiện. Cập nhật danh sách có lý do; đừng coi nó là bằng chứng đã kiểm hết. Dùng Equivalence Partitioning (chia dữ liệu theo cách quy tắc xử lý) và Boundary Value Analysis (chọn giá trị sát nơi quy tắc đổi) để bổ sung nhóm hoặc giá trị biên chưa thử, thay vì chỉ dựa vào kinh nghiệm.

**Đọc thêm:** [ISTQB Certified Tester Foundation Level Syllabus v4.0.1, §4.4, tr. 43–45](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=43).
