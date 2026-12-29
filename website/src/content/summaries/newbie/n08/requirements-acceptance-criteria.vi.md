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

- **Yêu cầu chất lượng:** trong môi trường thử đã chỉ định, giỏ có 20 dòng, cả mạng và tải đều theo cấu hình T1, tổng mới phải hiện trong 2 giây kể từ lúc tăng số lượng. Mốc 2 giây chỉ áp dụng cho ví dụ với những điều kiện này.
- **Ràng buộc giải pháp:** tích hợp với dịch vụ tồn kho do cửa hàng chọn. Cả giới hạn tích hợp và yêu cầu 2 giây đều ghi riêng, không tự trở thành tiêu chí chấp nhận của GI-12.

## GI-12/R1: Thêm nhiều sản phẩm vào giỏ hàng

**User Story** (cách mô tả ai cần gì và vì sao): người mua muốn thêm nhiều sản phẩm vào cùng giỏ để mua chung một đơn. Không phải yêu cầu nào cũng cần viết thành User Story.

Giỏ ban đầu rỗng. A giá 40.000 ₫, tồn 3; B giá 25.000 ₫, tồn 5. Giá và tồn cố định trong ví dụ. Tổng chỉ tính tiền hàng, chưa gồm voucher, phí và thuế. Thêm lại một mã thì tăng lượng trên dòng có sẵn. R1 không nói cách xử lý tồn thay đổi đồng thời hay cách giữ hàng.

**Acceptance Criteria** (AC, các điều kiện để chấp nhận yêu cầu) cho biết kết quả cần thấy:

- **AC1:** từ giỏ rỗng, thêm 1 A rồi 1 B. Hai dòng A = 1, B = 1; tổng 65.000 ₫ (40.000 + 25.000).
- **AC2:** từ kết quả AC1, thêm 1 A. Vẫn hai dòng A = 2, B = 1; tổng 105.000 ₫ (2 × 40.000 + 25.000).
- **AC3:** A đã là 3, tồn áp dụng 3; thử thêm 1 A. Hệ thống từ chối, giữ nguyên lượng A và tổng trước thao tác. R1 không quy định câu chữ thông báo.

### Các thông tin đi cùng AC

Mẫu giao diện đặt tổng dưới danh sách; nhiệm vụ triển khai có thể ghi cách dùng dịch vụ tồn kho. **Test Case** (ca kiểm thử) ghi điều kiện, dữ liệu, thao tác và **Expected Result** (kết quả mong đợi theo quy tắc). Một AC có thể cần nhiều ca.

**Definition of Done** (DoD, chuẩn chất lượng để phần tăng thêm của sản phẩm được coi là hoàn thành trong Scrum) có thể yêu cầu đã tích hợp thay đổi và qua kiểm tra hồi quy. Đạt các AC không chứng minh đạt DoD, thử đủ mọi ca hay phát hành.

## Đọc kết quả và giới hạn kết luận

**Ca minh họa AC1:** từ giỏ rỗng, thêm 1 A rồi 1 B. AC1 yêu cầu hai dòng A = 1, B = 1 và tổng 65.000 ₫. **Actual Result** (kết quả thực tế) là điều bạn ghi khi thử. Nếu màn hình trong ca này hiện đúng hai dòng, lượng và tổng như trên, kết quả khớp AC1. Kết quả đó không thay cho các ca khác.

**Ca minh họa riêng cho AC3:** giỏ bắt đầu với một dòng A = 3, tồn áp dụng 3, tổng 120.000 ₫ (3 × 40.000). Bạn thử thêm 1 A, hệ thống từ chối và giữ nguyên lượng, tổng. Kết quả khớp AC3; R1 chưa cho biết phải hiện câu thông báo nào.

**Tự đối chiếu B14:** ở bản thử giả lập, từ giỏ A = 1, B = 1, bạn thêm 1 A. Màn hình hiện hai dòng A = 2, B = 1 và tổng tiền hàng 65.000 ₫. So từng phần với AC2: màn hình khớp điều nào, không khớp điều nào? Việc nhận ra chênh lệch, nếu có, không đồng nghĩa với biết nguyên nhân.

**Voucher:** loại voucher khỏi tổng tiền hàng không cho biết có được dùng chung với ưu đãi khác hay không. Nhờ **Business Analyst** (BA, người phân tích nghiệp vụ) tìm chính sách; người có quyền mới chốt quy tắc. Chưa tự đặt kỳ vọng hay ghi lỗi.

## Đặt câu hỏi khi tài liệu còn thiếu

Với “luôn cho thêm”, hỏi về giới hạn tồn. Với “tính đúng tổng”, ghi giá, lượng và khoản loại trừ. Với “cập nhật nhanh”, ghi thời gian, mốc bắt đầu và kết thúc, môi trường, số dòng, mạng và tải.

Nếu cùng nói về thêm một mã đã có mà một tài liệu yêu cầu tăng lượng trên dòng cũ, tài liệu kia yêu cầu mỗi lần thêm tạo một dòng mới, ghi lại tên và phiên bản của cả hai nguồn. Nhờ BA đối chiếu và hỏi người được quyền chốt quy tắc nào áp dụng trước khi dùng làm kỳ vọng.

“Được hủy trước giờ hẹn” cần nêu thời lượng và liệu đúng mốc có được phép. Nếu chính sách giả định nói “còn ít nhất 24 giờ”, với hẹn 10:00 thứ Ba, cùng múi giờ, hủy lúc 10:00 thứ Hai thì được; 10:01 chỉ còn 23 giờ 59 phút nên không. Nếu chưa có quy tắc, chưa dùng mốc này làm kỳ vọng.

## Tài liệu tham khảo

[IREB: Thuật ngữ yêu cầu và AC](https://cpre.ireb.org/en/downloads-and-resources/glossary) · [Scrum Guide 2020: DoD](https://scrumguides.org/scrum-guide.html) · [IIBA: Nhu cầu và giá trị](https://www.iiba.org/knowledgehub/the-business-analysis-standard/2-understanding-business-analysis/2-1-defining-business-analysis/)
