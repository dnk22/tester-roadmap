---
lessonId: "foundation-f04-experience-based-testing"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "experience-based-testing"
title: "Kiểm thử dựa trên kinh nghiệm"
locale: "vi"
version: 1
---

## Ba cách chọn điều cần kiểm

Kinh nghiệm giúp bạn chọn **nên kiểm gì**. Để biết **kết quả nào là đúng**, bạn vẫn cần Test Oracle (căn cứ để xác định kết quả mong đợi hoặc đánh giá điều quan sát được), chẳng hạn một quy tắc đã thống nhất.

- **Error Guessing** (dựa vào kiểu lỗi từng gặp để nghĩ chỗ dễ lỗi): từ sự cố tương tự hoặc danh sách kiểu lỗi thường gặp, nêu giả thuyết và chọn cách kiểm có thể làm lộ lỗi.
- **Exploratory Testing** (vừa tìm hiểu tính năng, thiết kế và chạy test, vừa đánh giá kết quả): bắt đầu với test charter (mục tiêu và phạm vi khám phá). Dùng điều vừa thấy để chọn cách kiểm tiếp theo. Ghi cả phần chưa kiểm.
- **Checklist-based Testing** (dùng danh sách để không bỏ sót những điểm cần kiểm): dựa vào yêu cầu, nhu cầu người dùng và lỗi từng gặp. Kiểm được từng mục riêng, lưu bằng chứng và cập nhật danh sách khi có phát hiện mới.

## Ví dụ: Phí có theo giỏ vừa chỉnh không?

Trong cửa hàng giả lập, khách là thành viên **hoặc** có tiền hàng từ 500.000 đồng trở lên được miễn phí. Khách còn lại trả phí 30.000 đồng. Phí phải hiện trên màn hình xem lại trước khi xác nhận đơn.

**Từ lỗi cũ đến cách kiểm.** Giả sử bản demo cũ từng giữ nguyên phí sau khi khách sửa giỏ. Với khách không phải thành viên, mở màn hình xem lại ở 499.000 đồng. Quay về, tăng đúng 1.000 đồng rồi mở lại. Expected Result (điều cần thấy nếu phần mềm làm đúng): phí 30.000 đồng ở lượt đầu và 0 đồng ở lượt sau, vì mốc 500.000 đồng được miễn phí. Đây là bản thiết kế, chưa chạy. Nếu lỗi cũ là tạo bản ghi trùng khi gửi lặp, hãy hỏi nhóm kết quả đúng của lần gửi thứ hai; mô hình chưa quy định.

**Từ quan sát đến bước tiếp.** Giả sử trong lượt khám phá 12 phút, bạn nhận được một quan sát hư cấu: giỏ vừa sửa lên 500.000 đồng vẫn hiện phí 30.000 đồng. Hãy so sánh với giỏ **mới** cũng có 500.000 đồng tiền hàng và vẫn dùng khách không phải thành viên.

- Nếu giỏ mới hiện 0 đồng, hãy xem kỹ điều xảy ra khi khách sửa giỏ rồi mở lại màn hình.
- Nếu giỏ mới cũng hiện 30.000 đồng, hãy xem lại dữ liệu và cách hệ thống xử lý mốc 500.000 đồng.

Hai khả năng chưa phải số liệu thực tế và không chứng minh nguyên nhân. Trong debrief (trao đổi ngắn sau lượt kiểm), chia sẻ dữ liệu, thao tác, kết quả mong đợi, quan sát, bước chưa chạy và phần chưa xét như gửi lặp hay tốc độ. Mười hai phút chỉ là cách sắp xếp thời gian, không phải điều kiện để gọi đó là Exploratory Testing.

## Viết từng mục để có thể kiểm riêng

Đổi “Checkout hoạt động tốt” thành “Trước khi xác nhận đơn, khách có thấy phí giao hàng trên màn hình xem lại không?”. Câu sau nêu rõ điều cần thấy, nơi và thời điểm kiểm. Dùng giỏ hợp lệ để kiểm riêng hai việc:

1. **Có hiển thị phí:** mở màn hình xem lại nhưng chưa xác nhận, tìm khoản phí.
2. **Số tiền có đúng:** với khách không phải thành viên và giỏ 499.000 đồng, đọc số tiền và đối chiếu với 30.000 đồng.

Ví dụ khác: hỏi “Hệ thống có từ chối số lượng 11 không?”. Mô hình chỉ nhận số nguyên từ 1 đến 10, tính cả hai đầu. Hãy kiểm nhận hay từ chối; đừng tự đặt thông báo hoặc suy rộng sang dữ liệu trống, số không nguyên.

Checklist giúp cả nhóm nhớ cùng các điểm cần kiểm, không chứng minh đã thử mọi trường hợp. Nếu đồng đội cần lặp lại đúng một lượt, hãy ghi thêm dữ liệu và thao tác. Bạn có thể dùng Equivalence Partitioning (EP, chia dữ liệu theo cách hệ thống dự kiến xử lý) và Boundary Value Analysis (BVA, chọn giá trị tại và ngay cạnh ranh giới xử lý) để bổ sung nhóm hoặc giá trị biên còn thiếu.

**Đọc thêm:** [ISTQB CTFL Syllabus v4.0.1, §4.4, tr. 43–45](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=43).
