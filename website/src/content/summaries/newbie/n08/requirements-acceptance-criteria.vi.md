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

**B14:** theo AC2, A đã lên 2 nhưng tổng vẫn 65.000 ₫, không phải 105.000 ₫. Chưa biết nguyên nhân. AC là điều kiện chấp nhận, khác mẫu UI, việc triển khai và ca thử. DoD trong Scrum là chuẩn chất lượng của Increment; đạt AC không tự chứng minh đã đạt DoD hay đã phát hành.

## Nhìn ra chỗ còn thiếu

Hỏi rõ “hợp lý” là gộp hay tạo dòng; “nhanh” là bao lâu, dưới điều kiện nào. Nếu đã chốt hủy khi còn ít nhất 24 giờ trước hẹn 10:00 thứ Ba, 10:00 thứ Hai được, 10:01 không (cùng múi giờ). Thiếu quy tắc voucher hoặc có câu mâu thuẫn: ghi nguồn, hỏi BA và người có quyền chốt.

## Tài liệu tham khảo

[IREB: Thuật ngữ yêu cầu và AC](https://cpre.ireb.org/en/downloads-and-resources/glossary) · [Scrum Guide 2020: DoD](https://scrumguides.org/scrum-guide.html) · [IIBA: Nhu cầu và giá trị](https://www.iiba.org/knowledgehub/the-business-analysis-standard/2-understanding-business-analysis/2-1-defining-business-analysis/)
