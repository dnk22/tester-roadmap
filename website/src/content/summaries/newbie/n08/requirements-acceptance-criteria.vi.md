---
lessonId: "newbie-n08-requirements-acceptance-criteria"
domainId: "newbie"
moduleId: "newbie-n08"
slug: "requirements-acceptance-criteria"
title: "Yêu cầu phần mềm và tiêu chí chấp nhận"
locale: "vi"
version: 1
---

## Từ nhu cầu đến điều có thể đối chiếu

Mục tiêu: mua nhiều mã trong một đơn. Chức năng: thêm từng mã. Quy tắc: không vượt tồn. Chất lượng: ví dụ hiện tổng mới trong 2 giây từ lúc tăng lượng, giỏ 20 dòng, mạng/tải T1. Ràng buộc: dùng dịch vụ tồn kho đã chọn. Story nêu ai cần gì, vì sao; không thay các yêu cầu khác.

## GI-12/R1 và ba tiêu chí chấp nhận (AC)

Giỏ rỗng; A 40.000 ₫, tồn 3; B 25.000 ₫, tồn 5. Tổng chưa gồm ưu đãi, phí và thuế.

| Điều kiện và thao tác             | Kết quả theo R1                               |
| --------------------------------- | --------------------------------------------- |
| AC1: thêm 1 A rồi 1 B             | Hai dòng, mỗi dòng 1, tổng 65.000 ₫.          |
| AC2: từ AC1, thêm 1 A             | Vẫn hai dòng, A = 2 và B = 1, tổng 105.000 ₫. |
| AC3: A đang 3 với tồn 3, thêm 1 A | Từ chối, giữ lượng và tổng trước đó.          |

**Thiết kế UI** mô tả màn hình và tương tác; **việc triển khai** nêu phần cần xây. **AC** nêu điều kiện chấp nhận. **Test case** ghi điều kiện, dữ liệu, thao tác và kết quả mong đợi; một AC có thể cần nhiều ca.

**DoD** là chuẩn chất lượng chung của Increment (phần tăng thêm) trong Scrum; đạt AC chưa chứng minh đạt DoD hay đã phát hành. **Quan sát B14:** A lên 2 nhưng tổng là 65.000 ₫, thay vì 105.000 ₫ theo AC2. Đây là kết quả thực tế, không phải yêu cầu; nguyên nhân chưa biết.

## Nhìn ra chỗ còn thiếu

“Hợp lý” là gộp hay tạo dòng? “Nhanh” bao lâu, trong điều kiện nào? Nếu quy tắc cho hủy trước hẹn ít nhất 24 giờ, với hẹn 10:00 thứ Ba thì 10:00 thứ Hai được, 10:01 không (cùng múi giờ). Thiếu quy tắc voucher hoặc có mâu thuẫn: ghi nguồn và hỏi người có quyền chốt.

## Tài liệu tham khảo

[IREB: Thuật ngữ yêu cầu và AC](https://cpre.ireb.org/en/downloads-and-resources/glossary) · [Scrum Guide 2020: DoD](https://scrumguides.org/scrum-guide.html) · [IIBA: Nhu cầu và giá trị](https://www.iiba.org/knowledgehub/the-business-analysis-standard/2-understanding-business-analysis/2-1-defining-business-analysis/)
