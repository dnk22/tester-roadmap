---
lessonId: "newbie-n08-requirements-acceptance-criteria"
domainId: "newbie"
moduleId: "newbie-n08"
slug: "requirements-acceptance-criteria"
title: "Yêu cầu phần mềm và tiêu chí chấp nhận"
locale: "vi"
version: 1
---

## Từ nhu cầu đến bằng chứng

Mục tiêu nói vì sao; chức năng nói hệ thống làm gì; yêu cầu chất lượng/ràng buộc nêu mức cần đạt hoặc giới hạn; quy tắc nghiệp vụ nêu chính sách. Story thường nêu ai, muốn gì, vì sao. AC là điều kiện chấp nhận riêng của việc, không phải mẫu UI, công việc triển khai, test case, Definition of Done hay kết quả quan sát.

## Tự đọc GI-12

R1: giỏ ban đầu rỗng; A 40.000 ₫, tồn 3; B 25.000 ₫, tồn 5; tổng tiền hàng chưa gồm ưu đãi/phí/thuế. AC1: thêm A và B mỗi mã 1: hai dòng, tổng 65.000 ₫. AC2: thêm 1 A: A = 2 cùng dòng, B = 1, tổng 105.000 ₫. AC3: nếu A đã 3 với tồn 3, thêm bị từ chối, lượng/tổng giữ nguyên. B14 hiện A = 2 nhưng tổng 65.000 ₫: sai lệch với AC2, chưa biết nguyên nhân.

## Hỏi đúng điều thiếu

R1 không nói cộng voucher: hỏi BA và người có quyền chốt chính sách. Nếu được hủy khi còn ít nhất 24 giờ trước hẹn 10:00 thứ Ba, 10:00 thứ Hai được phép, 10:01 không. Nếu tài liệu chỉ nói “trước giờ hẹn”, hỏi mốc và điều kiện tại đúng mốc. AC đã đạt không chứng minh các tình huống khác đều được bao phủ.

## Tài liệu tham khảo

- [IREB CPRE: Thuật ngữ yêu cầu và tiêu chí chấp nhận](https://cpre.ireb.org/en/downloads-and-resources/glossary)
- [Scrum Guide 2020: Trách nhiệm và Definition of Done](https://scrumguides.org/scrum-guide.html)
- [IIBA: Phân tích nghiệp vụ, nhu cầu và bên liên quan](https://www.iiba.org/knowledgehub/the-business-analysis-standard/2-understanding-business-analysis/2-1-defining-business-analysis/)
