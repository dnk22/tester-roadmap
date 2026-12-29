---
lessonId: "newbie-n08-team-collaboration"
domainId: "newbie"
moduleId: "newbie-n08"
slug: "team-collaboration"
title: "Phối hợp trong đội phát triển phần mềm"
locale: "vi"
version: 1
---

## DIS-31: cùng mục tiêu, nhiều phần việc

Khách cần biết có dùng được SALE20 trước khi “Đặt đơn”. PO ưu tiên việc đó; BA ghi chính sách vào yêu cầu, Designer chuẩn bị cách hiển thị, Developer làm bản thử, Tester đọc yêu cầu và kiểm tra khi có bản. Các việc có thể diễn ra song song. Người sở hữu chương trình có quyền chốt cách tính trong ví dụ này.

**DIS-31/R1:** giảm 20.000 ₫ nếu đủ 200.000 ₫, chưa nói lấy tiền trước hay sau ưu đãi tự động, có tính phí giao hàng không. Trên **B23**, 220.000 ₫ trừ ưu đãi tự động 30.000 ₫, còn 190.000 ₫ trước phí; thông báo “Chưa đủ 200.000 ₫”. Nếu lấy 220.000 ₫ thì đủ ngưỡng; nếu lấy 190.000 ₫ thì không. Số và thông báo là **quan sát**; tự chọn mốc là **giả định**, chưa đủ căn cứ gọi sai lệch.

> DIS-31/R1, B23: tiền hàng 220.000 ₫, trừ ưu đãi tự động 30.000 ₫ còn 190.000 ₫ trước phí; SALE20 báo “Chưa đủ 200.000 ₫”. BA có thể kiểm tra căn cứ để người sở hữu chương trình chốt dùng số tiền trước hay sau ưu đãi, rồi PO xác nhận phạm vi áp dụng cho DIS-31 không?

## Quyết định mới, bằng chứng mới

BA kiểm tra chính sách; người sở hữu chương trình chốt ngưỡng **từ 200.000 ₫ trở lên, sau ưu đãi tự động và trước phí giao hàng**. PO xác nhận phạm vi; nhóm ghi người chốt và cách tính vào **DIS-31/R2**, giữ riêng quan sát B23 theo R1. Designer sửa lời nhắc, Developer cập nhật B24, Tester kiểm tra theo R2.

| Dữ liệu trước phí                | Mong đợi theo R2                    | Thực tế trên B24                |
| -------------------------------- | ----------------------------------- | ------------------------------- |
| Còn 190.000 ₫ sau ưu đãi tự động | Từ chối, không trừ thêm 20.000 ₫.   | Từ chối, không trừ thêm.        |
| 230.000 ₫ − 30.000 ₫ = 200.000 ₫ | Áp SALE20, còn 180.000 ₫ trước phí. | Đã áp, còn 180.000 ₫ trước phí. |

Hai ca khớp quy tắc về số tiền. Nhân viên hỗ trợ nói câu thông báo chưa giải thích mốc tính; đó là phản hồi về cách trình bày. PO ưu tiên làm rõ, BA ghi câu chữ khi đã chốt.

Trên bản áp dụng thay đổi, đọc lại thông báo và kiểm tra lại cả hai số tiền. Nếu chương trình sau này đổi ngưỡng thành 250.000 ₫, ghi phiên bản mới và bản áp dụng; không sửa ngược kết quả cũ.

Nếu ở lần khác **thiếu B24** hoặc **thiếu cấu hình giả lập**, phần thử cần điều kiện đó đang bị chặn. Nêu chính xác ca và điều kiện còn thiếu, hỏi đầu mối phù hợp. Nhóm có thể đọc quy tắc/mẫu độc lập; không có kết quả từ ca chưa chạy.

## Tự nhớ cách bàn giao

Một tin ngắn nêu mã và phiên bản yêu cầu, bản thử, mốc giờ, dữ liệu và điều thấy được. Nếu quy tắc của phiên bản yêu cầu đó đã được thống nhất, ghi cả kết quả mong đợi theo quy tắc; sau đó nêu câu hỏi hoặc điều kiện còn thiếu và bước tiếp theo. Nhật ký ghi một sự kiện; chỉ thấy một dòng nhật ký không đương nhiên chứng minh một hành động khác đã xảy ra.

**Tự thử với BOOK-14/R1:** Yêu cầu nhắc SMS cho lịch đã xác nhận, chưa nói xử lý lời nhắc cũ thế nào nếu đổi giờ sau khi đã xếp hàng. Trên B31, lịch giả H05 đổi 09:00 thành 11:00; nhật ký giả lúc 08:00 ghi “nhắc H05 09:00”. B32 chưa có. Bạn sẽ ghi nhận điều gì, hỏi điều gì và cần điều kiện nào để kiểm tra lại?

## Tài liệu tham khảo

- [IIBA: Phân tích nghiệp vụ, nhu cầu và bên liên quan](https://www.iiba.org/knowledgehub/the-business-analysis-standard/2-understanding-business-analysis/2-1-defining-business-analysis/)
- [Tuyên ngôn Agile: Hợp tác và phản hồi trước thay đổi](https://agilemanifesto.org/)
- [Scrum Guide 2020: Trách nhiệm và Definition of Done](https://scrumguides.org/scrum-guide.html)
