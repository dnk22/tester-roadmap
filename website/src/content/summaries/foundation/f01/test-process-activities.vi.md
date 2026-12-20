---
lessonId: "foundation-f01-test-process-activities"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "test-process-activities"
title: "Quy trình và hoạt động kiểm thử"
locale: "vi"
version: 1
---

“Kiểm thử tính tiền” chưa đủ để giao một lượt chạy. Đội cần biết đang hỏi gì, lấy quy tắc nào làm chuẩn và giữ kết quả ra sao để người khác dùng được. **Quy trình kiểm thử** (_test process_) nối những nhóm việc đó trong vòng đời phát triển phần mềm (_SDLC_). Có thể đọc yêu cầu khi đang thiết kế, chuẩn bị dữ liệu trước khi có bản chạy. Các nhóm việc liên quan với nhau, không phải bảy cổng cứng.

## Từ quy tắc đến ca sẵn sàng chạy

Ví dụ: **B24** là bản phần mềm cụ thể (_build_) của cửa hàng. Giỏ có giá **200.000 ₫**, không phí, thuế hay ưu đãi khác. Hai **tiêu chí chấp nhận** (_acceptance criteria_, AC) làm căn cứ: **AC-01 v1** yêu cầu G10 còn hiệu lực giảm 10%; **AC-02 v1** yêu cầu mã hết hạn không làm giảm tổng.

**Lập kế hoạch:** Từ mục tiêu và thời gian, đội cân nhắc hai hậu quả: thu quá mức đã cam kết hoặc cho hưởng ưu đãi hết hạn. Đội chọn kiểm cả hai quy tắc và ghi bằng chứng cần giữ: build, trạng thái mã, tổng kỳ vọng, tổng quan sát và ca chưa chạy. Kế hoạch nói sẽ tìm gì, chưa chứng minh phần mềm làm đúng.

**Phân tích:** Từ hai AC chọn hai điều kiện làm tập cần bao phủ: có mã hợp lệ và có mã hết hạn. Mỗi điều kiện cần ít nhất một lượt thật sự đánh giá; đã kiểm không đồng nghĩa đạt. Nếu chưa rõ hiệu lực tính theo mốc nào, hỏi lại hoặc chọn dữ liệu đã xác nhận. Đầu ra là điều kiện ưu tiên và điểm cần làm rõ, chưa phải bước chạy.

**Thiết kế:** Chuyển điều kiện thành ca có thiết lập, thao tác, điểm quan sát và kỳ vọng. Giữ giỏ 200.000 ₫ không khoản khác. G10 giảm 20.000 ₫ nên kỳ vọng **180.000 ₫**; mã hết hạn không giảm nên kỳ vọng **200.000 ₫**. Ghi “cần mã hết hạn” chưa tạo ra mã đó.

**Chuẩn bị triển khai:** Nạp giỏ, xác nhận môi trường đang chạy B24, chuẩn bị các bước mở giỏ, áp mã, ghi tổng và hoàn nguyên. Giỏ và G10 hợp lệ đã sẵn; mã hết hạn chưa có. Đầu ra là dữ liệu và ca sẵn sàng chạy, không phải viết tính năng hay kết quả chạy.

## Phiên kiểm không diễn ra đúng kế hoạch

**Theo dõi và điều chỉnh:** So kế hoạch hai ca với dữ liệu và ghi nhận thiếu mã hết hạn là _test monitoring_. Cho chạy G10 trước và phân công chuẩn bị mã sau là _test control_. Hoạt động theo dõi chỉ ra lệch ở đâu; điều chỉnh thay thứ tự hoặc chia việc. Chuẩn bị mã có thể diễn ra song song với ca đã sẵn.

**Thực thi:** Áp G10 trên B24, thấy **190.000 ₫**, cao hơn kỳ vọng **10.000 ₫**. Đối chiếu build, trạng thái mã và phép tính từ AC-01 v1 rồi ghi **không đạt (Fail)** cho lượt đó. Bằng chứng chưa nói nguyên nhân. Ca hết hạn **chưa chạy**, không có kết quả. Nếu lấy nhầm mã còn hiệu lực, lượt ấy cũng không đánh giá được AC-02 v1; sửa thiết lập thay vì dùng số vừa thấy để kết luận.

**Khi thay đổi:** Nếu chỉ thiếu mã, quay lại chuẩn bị; thiết kế có thể vẫn đúng. Nếu nghiệp vụ xác nhận **AC-01 v2** tăng giảm giá từ 10% lên 15%, quay lại phân tích để xác nhận quy tắc và điều kiện bị ảnh hưởng. Thiết kế tính lại: giảm 30.000 ₫, kỳ vọng **170.000 ₫**. Chuẩn bị đúng bản và dữ liệu rồi lấy kết quả mới. Giữ lượt B24 theo AC-01 v1 với kỳ vọng 180.000 ₫, quan sát 190.000 ₫, không đạt. AC-02 v1 vẫn là căn cứ cho mã hết hạn nếu lần sửa chỉ thay AC-01.

**Hoàn tất:** Báo rằng B24/AC-01 v1 hiển thị cao hơn kỳ vọng 10.000 ₫ trong mẫu đã chạy, nguyên nhân còn mở; AC-02 v1 chưa chạy nên chưa có bằng chứng về việc giữ nguyên tổng. Bàn giao hồ sơ và dữ liệu còn dùng được, ghi việc theo dõi, trả môi trường về trạng thái đã thống nhất nếu cần. Phiên sau nên xác nhận cả hai trạng thái mã trước khi bắt đầu. Hoàn tất một phiên không tự quyết định phát hành.

## Bối cảnh đổi thì bằng chứng cần giữ cũng đổi

Ở kho, tiêu chí là nhãn dán trên thùng phải ghi đúng mã lô **L12**. Khi máy in dùng chung đang bận, ghi xung đột là theo dõi; dời lượt in thật là điều chỉnh. Có thể xem trước bố cục, nhưng bản xem trước ghi đúng L12 không cho biết nhãn in thật có đúng. Báo rõ phần đã quan sát và phần chưa chạy.

Với tính năng đồng bộ hai màn, cần mốc thao tác, mốc quan sát và bản chạy ở cả hai đầu thay vì chỉ một ảnh. Với thay đổi nội bộ dễ sửa, ghi nhận có thể gọn hơn. Hậu quả khi sai, nhu cầu người nhận, kỹ năng, lịch môi trường và công cụ quyết định mức chi tiết; không bắt buộc mỗi nhóm việc có một tài liệu riêng.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.4–1.4.2 (tr. 18–20)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=18)
