---
lessonId: "foundation-f01-test-roles-skills-independence"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "test-roles-skills-independence"
title: "Vai trò, kỹ năng và tính độc lập trong kiểm thử"
locale: "vi"
version: 1
---

## Nhìn vào việc đang làm, không nhìn chức danh

Trong ví dụ giả lập B24, hai ca kiểm mã giảm giá đã được thiết kế nhưng mã hết hạn chưa sẵn sàng. Người theo dõi có thể xếp ca G10 lên trước, đồng thời báo rằng ca mã hết hạn chưa có bằng chứng. Đây là **vai trò quản lý kiểm thử (test management role)**: điều phối quy trình và đội qua lập kế hoạch, theo dõi, điều chỉnh và tổng hợp khi hoàn tất.

Người tính tổng kỳ vọng, dựng giỏ, áp G10 và ghi số thực tế đang đảm nhận **vai trò thực hiện kiểm thử (testing role)**: phân tích, thiết kế, chuẩn bị và thực thi phần kỹ thuật. Một người có thể vừa chạy ca, vừa cùng nhóm quyết định khi nào quay lại phần còn thiếu. Hai nhóm trách nhiệm không ấn định chức danh hay quyền duyệt phát hành.

## Sáu nhóm kỹ năng giúp tạo bằng chứng hữu ích

Thay vì “Dev đặt nhầm mức giảm thành 5%”, có thể báo:

> Trên B24, giỏ 200.000 ₫ không phí, thuế hay ưu đãi khác; G10 còn hiệu lực. Theo AC-01 v1, G10 giảm 10%, kỳ vọng 180.000 ₫. Màn hình hiện 190.000 ₫. Chưa rõ nguyên nhân; cần đối chiếu tỷ lệ thực sự áp dụng cho lượt này.

Người nhận biết cách dựng lại điều kiện, căn cứ để so và việc cần làm tiếp. Số hiển thị phù hợp với giảm 5%, nhưng chưa xác nhận nguyên nhân, người gây lỗi hay số tiền thật sự bị trừ.

| Nhóm kỹ năng                     | Hành động cụ thể                                                                             |
| -------------------------------- | -------------------------------------------------------------------------------------------- |
| Kiến thức kiểm thử               | Giữ giỏ sạch để kiểm đúng mức giảm; dùng ca riêng để kiểm trạng thái hết hạn.                |
| Tỉ mỉ, tò mò, làm có phương pháp | Ghi phiên bản tiêu chí, bản chạy, hiệu lực mã và giỏ ban đầu.                                |
| Giao tiếp, lắng nghe, cộng tác   | Xác nhận căn cứ với nghiệp vụ; nêu sai lệch đủ dữ kiện mà không quy kết.                     |
| Phân tích, phản biện, sáng tạo   | Tìm dấu vết có thể bác giả thuyết 5%, chẳng hạn chính lượt đó ghi G10 đã áp 10%.             |
| Hiểu kỹ thuật                    | So hai màn trên cùng giỏ, bản chạy và mốc quan sát trước khi nghi lỗi đồng bộ.               |
| Hiểu nghiệp vụ                   | Nhận ra chênh 10.000 ₫ có thể khiến khách thấy hoặc trả sai giá; ưu tiên kiểm vì hậu quả đó. |

**Thiên kiến xác nhận (confirmation bias)** có thể gặp ở người viết, người kiểm và người sử dụng: chú ý tới chứng cứ thuận với điều mình đã tin, xem nhẹ chứng cứ trái lại. Hãy nêu trước dữ kiện nào khiến mình đổi ý rồi giữ cả bằng chứng thuận lẫn nghịch.

## Đổi đối tượng, xét lại tính độc lập

**Tính độc lập trong kiểm thử (test independence)** phụ thuộc quan hệ với người tạo ra chính đối tượng đang kiểm:

| Người kiểm một đối tượng                   | Mức và giá trị có thể thêm                                                         |
| ------------------------------------------ | ---------------------------------------------------------------------------------- |
| Tác giả hoặc đồng tác giả                  | **Không độc lập.** Quen công việc, phản hồi nhanh; dễ giữ nguyên giả định ban đầu. |
| Cùng nhóm, không đồng tác giả              | **Một phần.** Biết bối cảnh nhưng có thể thử thêm điều tác giả chưa nghĩ tới.      |
| Nhóm khác cùng tổ chức, không đồng tác giả | **Cao.** Có góc nhìn khác; cần tiếp cận đúng dữ liệu và căn cứ.                    |
| Ngoài tổ chức, không đồng tác giả          | **Rất cao.** Có thể đánh giá tách biệt hơn, nếu đủ quyền, thời gian và bối cảnh.   |

Trong ứng dụng đặt lịch bảo trì giả lập, Lan bên vận hành cùng Hà bên phát triển viết quy tắc xử lý hai yêu cầu tranh một khung giờ. Hà cũng viết phần xử lý trên bản chạy. Minh cùng nhóm với Hà, không tham gia tạo hai đối tượng này.

- **Soát quy tắc:** Lan giải thích vì sao việc cấp trùng sẽ gây trở ngại; Lan và Hà là đồng tác giả nên không độc lập với quy tắc. Minh có thể đọc riêng, ghi điều khoản liên quan và chỗ chưa rõ về kết quả hoặc thông báo cho từng yêu cầu. Không tự chọn bên thắng khi tiêu chí chưa quy định.
- **Kiểm bản chạy:** Hà tự kiểm nhanh; Minh có mức độc lập một phần với phần xử lý của Hà. Minh ghi bản chạy, hai phản hồi và lịch còn hiệu lực để đối chiếu với quy tắc đã thống nhất. Lan có thể đánh giá thông báo đủ dùng chưa; chưa thể xếp mức độc lập của Lan với phần xử lý chỉ từ tên công việc của Lan.

Các mức trên không phải điểm số, bảo đảm tìm lỗi hay quyền ký duyệt. Khi hậu quả cao hoặc có yêu cầu tách biệt, có thể thêm người ngoài nhóm tác giả cho phần cần kiểm. Đưa mọi việc ra ngoài dễ chậm phản hồi, thiếu ngữ cảnh hoặc khiến tác giả đẩy trách nhiệm chất lượng sang người khác.

**Cách tiếp cận cả đội (whole-team approach)** giữ trách nhiệm chất lượng chung và dùng đúng chuyên môn. Nghiệp vụ giúp làm rõ kết quả cần đạt, dev và tester bàn cách chuẩn bị dữ liệu và quan sát, rồi cả nhóm cùng xem tiêu chí, bản chạy và hồ sơ trong không gian chung. Chia sẻ bối cảnh để giảm hiểu nhầm không buộc người đánh giá độc lập phải theo kết luận của tác giả. Có thể giữ cả lượt tự kiểm nhanh lẫn lượt chất vấn giả định, tùy hậu quả và nguồn lực.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.4.5–1.5.3 (tr. 21–23)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=21)
