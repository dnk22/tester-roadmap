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

Khách cần biết có dùng được SALE20 trước khi “Đặt đơn”. **PO** (Product Owner, người phụ trách giá trị sản phẩm) ưu tiên việc đó. **BA** (Business Analyst, người phân tích nghiệp vụ) ghi chính sách vào yêu cầu; người thiết kế chuẩn bị cách hiển thị, người phát triển làm bản thử, người kiểm thử đọc yêu cầu và kiểm tra khi có bản. Các việc có thể diễn ra song song. Người sở hữu chương trình có quyền chốt cách tính trong ví dụ này; PO xác nhận phạm vi áp dụng.

**DIS-31/R1:** Giảm 20.000 ₫ nếu đủ 200.000 ₫. R1 chưa nói lấy tiền trước hay sau ưu đãi tự động, cũng chưa nói có tính phí giao hàng không. Trên **B23**, tiền hàng 220.000 ₫ trừ 30.000 ₫ ưu đãi tự động còn 190.000 ₫ trước phí; SALE20 báo “Chưa đủ 200.000 ₫”. Nếu lấy 220.000 ₫ thì đủ ngưỡng, nếu lấy 190.000 ₫ thì không. Số tiền và thông báo là **quan sát**; tự chọn mốc là **giả định**, chưa thể báo sai lệch theo R1.

Khi bàn giao, ghi DIS-31/R1, B23, số tiền và thông báo. Hỏi BA về cả hai điểm chưa rõ để người sở hữu chương trình chốt chính sách và PO xác nhận phạm vi DIS-31.

## Quyết định mới, bằng chứng mới

Người sở hữu chương trình chốt ngưỡng **từ 200.000 ₫ trở lên, sau ưu đãi tự động và trước phí giao hàng**. Nhóm ghi người chốt và cách tính vào **DIS-31/R2**, giữ riêng quan sát B23 theo R1. Người thiết kế sửa lời nhắc, người phát triển cập nhật B24, người kiểm thử kiểm tra theo R2.

| Dữ liệu trước phí                | Mong đợi theo R2                    | Thực tế trên B24                |
| -------------------------------- | ----------------------------------- | ------------------------------- |
| Còn 190.000 ₫ sau ưu đãi tự động | Từ chối, không trừ thêm 20.000 ₫.   | Từ chối, không trừ thêm.        |
| 230.000 ₫ − 30.000 ₫ = 200.000 ₫ | Áp SALE20, còn 180.000 ₫ trước phí. | Đã áp, còn 180.000 ₫ trước phí. |

Hai ca khớp R2 về số tiền. Nhân viên hỗ trợ nói thông báo chưa giải thích mốc tính; đó là phản hồi về cách trình bày, không thay đổi kết quả B24. PO ưu tiên làm rõ, BA ghi câu chữ khi đã chốt.

## Khi thử lại hoặc thay đổi quy tắc

Trên bản áp dụng câu chữ mới, đọc lại thông báo và chạy lại cả hai ca. Nếu ngưỡng đổi thành 250.000 ₫, ghi phiên bản mới và bản áp dụng; không sửa ngược kết quả cũ.

Ở lần thử khác, thiếu B24 hoặc cấu hình giả lập là **Blocker** (vướng mắc khiến phần kiểm tra cần điều kiện đó chưa chạy được). Hỏi đúng đầu mối về điều kiện còn thiếu; nhóm vẫn có thể đọc quy tắc hoặc mẫu mà không cần chạy ca.

## Tự nhớ cách bàn giao

Tách bốn ý: bạn đã thấy gì, còn chưa rõ gì, cần hỏi ai và sẽ làm gì tiếp. Ghi mã và phiên bản yêu cầu, bản thử, mốc giờ, dữ liệu và điều quan sát được. Nếu đã có quy tắc được thống nhất, ghi kết quả mong đợi theo quy tắc đó. Đừng suy từ một dòng nhật ký rằng một hành động khác chắc chắn đã xảy ra.

**Tự thử với BOOK-14/R1:** Yêu cầu nhắc SMS cho lịch đã xác nhận, chưa nói xử lý lời nhắc cũ thế nào nếu đổi giờ sau khi đã xếp hàng. Trên B31, lịch giả H05 đổi từ 09:00 sang 11:00; nhật ký giả lúc 08:00 ghi “nhắc H05 09:00”. B32 chưa có ở nơi thử. Không cần dùng SMS thật. Bạn sẽ ghi nhận điều gì, hỏi gì và hỏi ai, rồi làm gì khi có đủ điều kiện để thử lại?

## Tài liệu tham khảo

- [IIBA: Phân tích nghiệp vụ, nhu cầu và bên liên quan](https://www.iiba.org/knowledgehub/the-business-analysis-standard/2-understanding-business-analysis/2-1-defining-business-analysis/)
- [Tuyên ngôn Agile: Hợp tác và phản hồi trước thay đổi](https://agilemanifesto.org/)
- [Scrum Guide 2020: Trách nhiệm và Definition of Done](https://scrumguides.org/scrum-guide.html)
