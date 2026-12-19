---
lessonId: "newbie-n08-team-collaboration"
domainId: "newbie"
moduleId: "newbie-n08"
slug: "team-collaboration"
title: "Phối hợp trong đội phát triển phần mềm"
locale: "vi"
version: 1
---

## Ca SALE20 từ quan sát đến quyết định

DIS-31/R1 ghi tối thiểu 200.000 ₫ nhưng chưa nói trước hay sau ưu đãi tự động. B23: tiền hàng 220.000 ₫, ưu đãi 30.000 ₫, còn 190.000 ₫ trước phí; SALE20 bị từ chối. Quan sát không tự là defect khi quy tắc chưa chốt. BA tra chính sách, chủ chương trình xác nhận, PO ghi phạm vi R2: tính sau ưu đãi tự động, trước phí, từ đủ 200.000 ₫. Designer và Developer sửa phần liên quan. B24 đã kiểm tra lại: 190.000 ₫ bị từ chối, không trừ thêm; 230.000 − 30.000 = 200.000 ₫ được áp mã, còn 180.000 ₫ trước phí. Phản hồi về câu giải thích chưa rõ được tách riêng, hẹn kiểm tra lại trên bản sau.

## Khi chưa có bản

Nếu một bản mới chưa có thì chưa kiểm tra được bản đó; hỏi đầu mối bản thử, vẫn có thể đọc AC và mẫu. Giữ bằng chứng đúng R1/R2; đừng lấy một phiếu Done thay cho bằng chứng sẵn sàng.

## Bàn giao ngắn

Nêu phiếu, bản, mốc, dữ liệu giả lập và hiện tượng; tách phần chưa rõ thành câu hỏi cho người có căn cứ. Nếu đổi lịch H05 từ 09:00 sang 11:00 mà nhật ký vẫn ghi nhắc 09:00, hỏi quy tắc xử lý nhắc cũ; chưa khẳng định SMS thật đã gửi. Ghi rõ bản mới chưa có là blocker, không phải lỗi chức năng.

## Tài liệu tham khảo

- [IIBA: Phân tích nghiệp vụ, nhu cầu và bên liên quan](https://www.iiba.org/knowledgehub/the-business-analysis-standard/2-understanding-business-analysis/2-1-defining-business-analysis/)
- [Tuyên ngôn Agile: Hợp tác và phản hồi trước thay đổi](https://agilemanifesto.org/)
- [Scrum Guide 2020: Trách nhiệm và Definition of Done](https://scrumguides.org/scrum-guide.html)
