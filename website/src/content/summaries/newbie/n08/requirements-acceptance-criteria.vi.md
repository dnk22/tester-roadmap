---
lessonId: "newbie-n08-requirements-acceptance-criteria"
domainId: "newbie"
moduleId: "newbie-n08"
slug: "requirements-acceptance-criteria"
title: "Yêu cầu phần mềm và tiêu chí chấp nhận"
locale: "vi"
version: 1
---

## Từ mục tiêu đến hành vi cần kiểm tra

Cửa hàng muốn khách mua nhiều sản phẩm trong một đơn. Mục tiêu này dẫn tới yêu cầu chức năng: cho khách thêm từng mã vào cùng một giỏ. **Business Rule** (quy tắc nghiệp vụ cần tuân theo) giới hạn số lượng mỗi mã ở mức tồn áp dụng, chưa quy định câu thông báo.

- **Yêu cầu chất lượng:** trong môi trường thử đã chỉ định, giỏ có 20 dòng, mạng và tải theo cấu hình T1, tổng mới phải hiện trong 2 giây kể từ lúc tăng số lượng. Đây là ví dụ, không phải ngưỡng chung.
- **Ràng buộc giải pháp:** tích hợp với dịch vụ tồn kho do cửa hàng chọn. Cả giới hạn tích hợp và yêu cầu 2 giây đều ghi riêng, không tự trở thành tiêu chí chấp nhận của GI-12.

## GI-12/R1: Thêm nhiều sản phẩm vào giỏ hàng

**User Story** (cách mô tả ai cần gì và vì sao): người mua muốn thêm nhiều sản phẩm vào cùng giỏ để mua chung một đơn. Không phải yêu cầu nào cũng cần viết thành User Story.

Giỏ ban đầu rỗng. A giá 40.000 ₫, tồn 3; B giá 25.000 ₫, tồn 5. Giá và tồn cố định trong ví dụ. Tổng chỉ tính tiền hàng, chưa gồm voucher, phí và thuế. Thêm lại một mã thì tăng lượng trên dòng có sẵn. R1 không nói cách xử lý tồn thay đổi đồng thời hay cách giữ hàng.

**Acceptance Criteria** (AC, các điều kiện để chấp nhận yêu cầu) cho biết kết quả cần thấy:

- **AC1:** từ giỏ rỗng, thêm 1 A rồi 1 B. Hai dòng A = 1, B = 1; tổng 65.000 ₫ (40.000 + 25.000).
- **AC2:** từ kết quả AC1, thêm 1 A. Vẫn hai dòng A = 2, B = 1; tổng 105.000 ₫ (2 × 40.000 + 25.000).
- **AC3:** A đã là 3, tồn áp dụng 3; thử thêm 1 A. Hệ thống từ chối, giữ nguyên lượng A và tổng trước thao tác. R1 không quy định câu chữ thông báo.

### Các thông tin đi cùng AC

Mẫu giao diện đặt tổng dưới danh sách; nhiệm vụ triển khai có thể chỉ cách dùng dịch vụ tồn kho. **Test Case** (ca kiểm thử) ghi điều kiện, dữ liệu, thao tác và kỳ vọng. Một AC có thể cần nhiều ca.

**Definition of Done** (DoD, chuẩn chất lượng để phần tăng thêm của sản phẩm được coi là hoàn thành trong Scrum) có thể yêu cầu đã tích hợp thay đổi và qua kiểm tra hồi quy. Đạt các AC không chứng minh đạt DoD, thử đủ mọi ca hay phát hành. **Actual Result** (kết quả thực tế) ghi điều đã quan sát, khác với quy tắc và kết quả mong đợi.

## Đọc kết quả và giới hạn kết luận

**Bản thử giả lập B14:** giỏ có A = 1, B = 1. Thêm 1 A, màn hình vẫn có hai dòng với A = 2, B = 1, nhưng tổng hiện 65.000 ₫ thay vì 105.000 ₫ theo AC2. Lượng và số dòng khớp; tổng thì không. Chênh lệch chưa đủ để xác định tại sao.

**Hai ca minh họa riêng:** với AC1, hai dòng A = 1, B = 1 và tổng 65.000 ₫ khớp sau khi thêm từ giỏ rỗng. Với AC3, bắt đầu bằng một dòng A = 3, tồn áp dụng 3, tổng 120.000 ₫ (3 × 40.000). Thử thêm 1 A, hệ thống từ chối và giữ nguyên lượng, tổng. Các điều này khớp; chưa có căn cứ đánh giá câu chữ thông báo.

**Voucher:** loại voucher khỏi tổng tiền hàng không cho biết có được dùng chung với ưu đãi khác hay không. Nhờ **Business Analyst** (BA, người phân tích nghiệp vụ) tìm chính sách; người có quyền mới chốt quy tắc. Chưa tự đặt kỳ vọng hay ghi lỗi.

## Đặt câu hỏi khi tài liệu còn thiếu

Với “luôn cho thêm”, hỏi về giới hạn tồn. Với “tính đúng tổng”, ghi giá, lượng và khoản loại trừ. Với mã thêm trùng, hỏi tăng trên dòng cũ hay tạo dòng mới. Với “cập nhật nhanh”, ghi thời gian, mốc bắt đầu và kết thúc, môi trường, số dòng, mạng và tải. Nếu hai nguồn nói khác nhau về cùng một thao tác, giữ cả nguồn và phiên bản để hỏi người chốt.

“Được hủy trước giờ hẹn” cần nêu thời lượng và liệu đúng mốc có được phép. Nếu chính sách giả định nói “còn ít nhất 24 giờ”, với hẹn 10:00 thứ Ba, cùng múi giờ, hủy lúc 10:00 thứ Hai thì được; 10:01 chỉ còn 23 giờ 59 phút nên không. Nếu chưa có quy tắc, chưa dùng mốc này làm kỳ vọng.

## Tài liệu tham khảo

[IREB: Thuật ngữ yêu cầu và AC](https://cpre.ireb.org/en/downloads-and-resources/glossary) · [Scrum Guide 2020: DoD](https://scrumguides.org/scrum-guide.html) · [IIBA: Nhu cầu và giá trị](https://www.iiba.org/knowledgehub/the-business-analysis-standard/2-understanding-business-analysis/2-1-defining-business-analysis/)
