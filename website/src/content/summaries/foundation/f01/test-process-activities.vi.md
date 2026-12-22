---
lessonId: "foundation-f01-test-process-activities"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "test-process-activities"
title: "Quy trình và hoạt động kiểm thử"
locale: "vi"
version: 1
---

**Test process** (quy trình kiểm thử) nối các nhóm công việc để đạt mục tiêu kiểm thử trong vòng đời phát triển phần mềm (SDLC). Đầu ra của việc này giúp việc khác tiến hành, nhưng các nhóm có thể lặp lại hoặc làm song song. Có thể đọc yêu cầu trước khi có phần mềm để chạy, viết ca trong khi chuẩn bị dữ liệu cho ca khác, rồi điều chỉnh dựa trên thông tin từ cả hai.

## B24: từ quy tắc giảm giá đến lượt chạy

Trong ví dụ giả lập, B24 là **build** (bản phần mềm cụ thể) của cửa hàng. Giỏ có **200.000 ₫**, không phí, thuế hay ưu đãi khác. Hai **acceptance criteria** (tiêu chí chấp nhận, AC) làm chuẩn: **AC-01 v1** yêu cầu G10 còn hiệu lực giảm 10%; **AC-02 v1** yêu cầu mã hết hạn không làm giảm tổng. Mỗi ca cần giỏ sạch và mã có trạng thái phù hợp.

| Nhóm việc              | Quyết định và đầu ra trong phiên B24                                                                                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lập kế hoạch           | Từ rủi ro thu quá tiền hay áp ưu đãi hết hạn, chọn kiểm cả hai trạng thái; ghi mục tiêu, thời gian, bản chạy và bằng chứng cần giữ.                                                    |
| Phân tích              | Từ hai AC chọn điều kiện mã hợp lệ và mã hết hạn. Làm rõ hiệu lực hoặc dùng dữ liệu có trạng thái đã xác nhận. Đầu ra là điều kiện ưu tiên và điểm cần hỏi lại.                        |
| Thiết kế               | Chọn giỏ, thao tác áp mã và điểm đọc tổng. G10: 200.000 ₫ trừ 20.000 ₫, kỳ vọng **180.000 ₫**. Mã hết hạn kỳ vọng **200.000 ₫**. Ghi yêu cầu về mã, dữ liệu và môi trường.             |
| Chuẩn bị triển khai    | Nạp giỏ và mã G10 thật sự dùng được trong bài giả lập, xác nhận B24, sắp thứ tự và chuẩn bị trình tự mở giỏ, áp mã, đọc tổng, đặt lại giỏ. Mã hết hạn chưa sẵn.                        |
| Theo dõi và điều chỉnh | Phát hiện mới đủ dữ liệu cho một trong hai ca là **theo dõi**; đổi thứ tự để chạy G10 trước, giao người chuẩn bị mã hết hạn song song là **điều chỉnh**.                               |
| Thực thi               | Áp G10 còn hiệu lực, thấy **190.000 ₫** thay vì 180.000 ₫. Ghi **không đạt (Fail)** cho lượt này; lưu sai lệch, chưa kết luận nguyên nhân. Mã hết hạn **chưa chạy**, không có kết quả. |
| Hoàn tất               | Báo kết quả, việc còn mở và rủi ro; bàn giao ca/hồ sơ còn dùng, thống nhất trả môi trường về trạng thái phù hợp nếu cần. Phiên sau nên xác nhận cả hai trạng thái mã từ đầu.           |

Phân tích xác định **kiểm điều gì**; thiết kế xác định **kiểm bằng cách nào và kỳ vọng gì**; chuẩn bị cung cấp **đúng thứ để có thể chạy**. Viết “cần mã hết hạn” chưa tạo ra mã đó, và đã dựng giỏ cũng chưa nghĩa là đã kiểm tổng tiền. Theo dõi và điều chỉnh có thể xảy ra trước, trong hoặc sau một lượt, không nhất thiết đợi đến cuối phiên. Hoàn tất một mốc không tự quyết định phát hành.

### Hai chỗ quay lại khác nhau

- **Thiếu dữ liệu, AC-02 v1 không đổi:** giữ thiết kế và kỳ vọng 200.000 ₫. Quay lại chuẩn bị mã thật sự hết hạn, sau đó mới chạy ca đó. G10 đã sẵn có thể tiếp tục độc lập. Không đổi trạng thái “chưa chạy” thành “không đạt”.
- **Căn cứ đổi, AC-01 v2 có hiệu lực:** nếu G10 còn hiệu lực chuyển từ 10% sang 15%, xem lại quy tắc và phạm vi bị ảnh hưởng trong phân tích; tính lại trong thiết kế. 15% của 200.000 ₫ là 30.000 ₫, nên kỳ vọng mới **170.000 ₫**. Chuẩn bị dữ liệu, xác nhận bản chạy theo v2 và lấy kết quả mới. Giữ hồ sơ B24/v1 nguyên kỳ vọng 180.000 ₫, quan sát 190.000 ₫, không đạt. Nếu chỉ AC-01 đổi, ca mã hết hạn vẫn theo AC-02 v1.

Bàn giao ở mốc B24/v1: lưu sai lệch 10.000 ₫ và giao điều tra; chuẩn bị mã hết hạn, dựng lại giỏ 200.000 ₫ rồi bổ sung kết quả lượt mới. Người đọc biết chính xác phần đã đánh giá và phần chưa có bằng chứng.

## Bối cảnh đổi thì bằng chứng và cách làm cũng đổi

Ở kho, nhãn in trên thùng phải ghi đúng mã lô L12. Khi máy in dùng chung đang bận, ghi xung đột là theo dõi; dời lượt in thật là điều chỉnh. Có thể xem trước bố cục, nhưng bản xem trước hiển thị L12 không chứng minh nhãn in thật đã được kiểm. Rủi ro, người dùng, kỹ năng, thời gian, kiến trúc, công cụ và quy định có thể làm thay đổi lượt ưu tiên, cách chia công việc, mức tự động hóa và chi tiết báo cáo.

Một yêu cầu “báo ngay” còn thiếu người nhận, mốc bắt đầu và hạn. Khi quy tắc đã rõ, chẳng hạn thông báo ở màn kho phải xuất hiện trong vòng 120 giây kể từ lúc lưu bản ghi thành công ở màn bán hàng, hãy xác nhận đúng bản chạy ở mỗi đầu, cùng bản ghi, và chưa có thông báo tương ứng trước khi lưu. Thời điểm lưu thành công là t₀. Mốc +120 giây tính vào khoảng cho phép.

| Câu cần trả lời                   | Bằng chứng đủ cho câu đó                                                                                                                       |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| “Lần đầu hiện ở +64 giây?”        | Quan sát hoặc có nhật ký đáng tin, đầy đủ từ t₀ đến +64 giây: trước đó chưa có, đúng mốc đó hiện. Không cần đợi +120 giây chỉ để biết lần đầu. |
| “Không hiện trong 120 giây?”      | Kiểm đủ từ t₀ đến hết mốc +120 giây và không thấy. Nếu lần đầu hiện đúng +120 giây thì vẫn đạt tiêu chí.                                       |
| “Một ảnh lúc +120 giây đủ không?” | Không. Ảnh chỉ ghi trạng thái tại mốc chụp, không cho biết lần đầu xuất hiện hay thông báo đã từng hiện rồi biến mất.                          |

Nhật ký phù hợp phải ghi sự kiện thông báo thực sự hiện ở nơi cần quan sát. Dòng “đã gửi” không tự chứng minh màn kho đã hiện thông báo. Chọn bằng chứng theo câu cần trả lời, không theo thứ dễ chụp nhất.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.4–1.4.2 (tr. 18–20)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=18)
