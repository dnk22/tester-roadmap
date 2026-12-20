---
lessonId: "newbie-n08-team-collaboration"
domainId: "newbie"
moduleId: "newbie-n08"
slug: "team-collaboration"
title: "Phối hợp trong đội phát triển phần mềm"
locale: "vi"
version: 1
---

## DIS-31: từ hiện tượng đến quyết định

R1 ghi SALE20 giảm 20.000 ₫ nếu đạt tối thiểu 200.000 ₫, chưa nói tính trước hay sau ưu đãi tự động. **B23**: giỏ 220.000 ₫ trừ 30.000 ₫ còn 190.000 ₫ trước phí, mã bị từ chối. Quan sát là số tiền và thông báo; chọn một mốc tính khi chưa chốt là giả định, chưa đủ gọi sai lệch.

BA đối chiếu chính sách; chủ chương trình chốt ngưỡng từ đủ 200.000 ₫ sau ưu đãi tự động, trước phí; PO ghi phạm vi và tiêu chí vào **DIS-31/R2**. Designer cập nhật lời nhắc, Developer cập nhật cách xử lý, Tester đối chiếu theo R2; giữ bằng chứng cũ gắn R1.

| B24, theo R2                               | Kết quả quan sát                    |
| ------------------------------------------ | ----------------------------------- |
| Còn 190.000 ₫ trước phí                    | Từ chối, không trừ thêm.            |
| 230.000 ₫ trừ 30.000 ₫, còn đúng 200.000 ₫ | Áp SALE20, còn 180.000 ₫ trước phí. |

Hai kết quả khớp R2; phản hồi “lời nhắc chưa nói rõ mốc tính” là câu hỏi riêng về cách trình bày, cần chốt và kiểm tra ở bản sau. Nếu B24 chưa sẵn ở nơi thử thì việc kiểm tra bản đó bị chặn; vẫn có thể đọc quy tắc/mẫu. Không gọi thiếu bản là lỗi chức năng.

## Bàn giao có điều kiện

Ghi phiếu, bản, mốc và dữ liệu; tách kỳ vọng đã chốt, quan sát, câu hỏi và bước tiếp. Ví dụ **BOOK-14/R1, B31**: H05 đổi 09:00 sang 11:00, nhật ký giả 08:00 vẫn ghi nhắc 09:00; không chứng minh SMS đã gửi. Hỏi BA và người sở hữu quy trình về lời nhắc cũ. **B32 chưa sẵn**: nhờ đầu mối báo khi có, đối chiếu nhật ký theo quy tắc đã chốt.

## Tài liệu tham khảo

- [IIBA: Phân tích nghiệp vụ, nhu cầu và bên liên quan](https://www.iiba.org/knowledgehub/the-business-analysis-standard/2-understanding-business-analysis/2-1-defining-business-analysis/)
- [Tuyên ngôn Agile: Hợp tác và phản hồi trước thay đổi](https://agilemanifesto.org/)
- [Scrum Guide 2020: Trách nhiệm và Definition of Done](https://scrumguides.org/scrum-guide.html)
