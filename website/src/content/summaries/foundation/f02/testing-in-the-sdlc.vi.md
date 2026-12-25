---
lessonId: "foundation-f02-testing-in-the-sdlc"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "testing-in-the-sdlc"
title: "Kiểm thử trong vòng đời phát triển phần mềm"
locale: "vi"
version: 1
---

Vòng đời phát triển phần mềm (SDLC) mô tả cách các hoạt động làm phần mềm nối với nhau. Với tester, câu hỏi thực tế là: **đã có căn cứ nào để biết điều gì là đúng, đã có phần nào chạy được và lượt kiểm này cần đem lại bằng chứng gì?**

## Từ bản nháp đến bằng chứng trên bản chạy

Ở buổi thực hành WS-12 giả định, bản nháp BK-17 r0 ghi “nhận đặt chỗ khi còn chỗ”. Soát bản nháp giúp phát hiện hai chỗ chưa rõ: xin đúng số ghế còn lại có được nhận không, và xin quá số ghế còn lại có được giữ một phần không? Đọc và góp ý như vậy là kiểm thử tĩnh: không cần chạy phần mềm.

Quy tắc đã chốt BK-17 r1: nhận đủ số ghế yêu cầu nếu số đó lớn hơn 0 và không vượt số ghế còn lại; nếu không đủ, từ chối và không giữ một phần. Số ghế còn lại bằng sức chứa trừ số đã xác nhận. Dùng r1 làm căn cứ để chọn dữ liệu, hành động và kết quả dự kiến là phân tích, thiết kế lượt kiểm. Kết quả quan sát chỉ có sau khi thực hiện lượt kiểm động trên phần chạy được, với dữ liệu và quyền truy cập phù hợp.

**Đọc kết quả mô phỏng:** mỗi lượt độc lập, đặt lại WS-12 về sức chứa 12 và số ghế đã xác nhận ghi trong bảng. Cặp số kết quả là tổng đã xác nhận/còn lại sau lượt. Không có lượt chạy ứng dụng thật.

| Bản, luồng (đã xác nhận + xin) | Mong đợi theo r1 | Quan sát mô phỏng |
| ------------------------------ | ---------------- | ----------------- |
| I1-04 cá nhân (11 + 1)         | Nhận, 12/0       | Nhận, 12/0        |
| I2-07 nhóm (9 + 3)             | Nhận, 12/0       | Từ chối, 9/3      |
| I2-07 cá nhân (11 + 1)         | Nhận, 12/0       | Nhận, 12/0        |
| I2-07 nhóm (9 + 4)             | Từ chối, 9/3     | Chưa chạy         |

Lượt xin 3 ghế khi còn đúng 3 hợp lệ theo r1, nhưng màn hình lại từ chối và không hiện lượt đặt mới. Sai khác này không chứng minh dữ liệu đã lưu ra sao hay nguyên nhân ở đâu. Lượt cá nhân trên I2 khớp I1, chỉ là bằng chứng kiểm thử hồi quy cho trường hợp vừa đủ; lượt xin 4 chưa chạy nên chưa có quan sát.

## Cùng tính năng, cơ hội thu bằng chứng khác nhau

- **Tuần tự, ví dụ Waterfall:** soát bản nháp và chuẩn bị lượt kiểm từ sớm. Trong ví dụ này, đến S1-09 mới có bản ghép chạy được cả đặt cá nhân lẫn đặt nhóm. Có thể kiểm hai luồng trên bản đó; bản chạy được không có nghĩa đã kiểm. Phần chạy riêng có thể được kiểm sớm hơn nếu đã sẵn sàng. Chưa có kết quả chạy S1-09 trong ví dụ.
- **Tăng dần:** I1-04 cho phép kiểm phần đặt cá nhân trước. I2-07 thêm phần đặt nhóm, tạo cơ hội kiểm phần mới và chạy lại lượt cá nhân bị ảnh hưởng, vì cả hai dùng cùng quy tắc số ghế. _Tăng dần_ là bổ sung phần dùng được; _lặp_ là quay lại tinh chỉnh phần đã làm. Hai cách có thể cùng tồn tại. Agile khuyến khích giao phần mềm hoạt động thường xuyên và điều chỉnh theo phản hồi, không có nghĩa bỏ kế hoạch hoặc tài liệu. Phần dùng được chưa nhất thiết là bản phát hành công khai.

Ngoài **thời điểm và phạm vi** nêu trên, chọn bốn yếu tố trên cùng WS-12:

- **Tài liệu:** S1 bàn giao theo mốc cần ghi r1, bản chạy, dữ liệu, thao tác và quan sát để người nhận dựng lại; nhóm I1/I2 có thể ghi gọn cạnh yêu cầu và cập nhật mỗi đợt, vẫn giữ đủ thông tin. Tăng mức chi tiết khi rủi ro hoặc nhu cầu tái lập cao.
- **Cách kiểm:** từ r1, đội tuần tự chuẩn bị các lượt cá nhân và nhóm để chạy khi S1-09 sẵn sàng; đội tăng dần dùng lượt sát ngưỡng ở I1 và có thể thăm dò cách nhập số ghế ở I2 để chọn lượt tiếp theo. Cả hai dùng được hai cách; chạy tay không mặc định là thăm dò.
- **Tự động hóa:** nếu I1/I2 cần lặp thường xuyên lượt 11 + 1, cân nhắc tự động khi r1 ổn định và đặt lại dữ liệu đáng tin. Nếu S1 chỉ cần kiểm vài mốc, có thể ưu tiên chạy tay chọn lọc; cũng tự động được khi cần và đủ điều kiện.
- **Phân công:** ở S1, nghiệp vụ chốt r1 với góp ý của tester từ mốc yêu cầu, người phát triển có thể kiểm phần chạy riêng rồi bàn giao dữ liệu để tester kiểm hai luồng. Ở I1/I2, các bên phối hợp mỗi đợt, dùng phản hồi I1 chọn lượt đặt cá nhân cần kiểm lại cùng phần nhóm mới. Ai làm việc nào phụ thuộc chuyên môn và quyền truy cập.

## V-model: nối mỗi căn cứ với mục tiêu kiểm thử phù hợp

V-model thường được xếp trong họ phát triển tuần tự; cách nối căn cứ với mục tiêu kiểm thử dưới đây cũng dùng linh hoạt ở từng đợt giao phần.

- **Nhu cầu người dùng** định hướng thiết kế kiểm chấp nhận: người dùng có hoàn tất việc đặt chỗ cần thiết không?
- **Quy tắc hệ thống r1** định hướng thiết kế kiểm hệ thống: kết quả và số ghế hiển thị có nhất quán suốt luồng không?
- **Thiết kế trao đổi giữa phần đặt chỗ và phần quản lý số ghế** định hướng thiết kế kiểm tích hợp: số ghế được truyền đúng; khi bị từ chối có tránh giữ dở không?
- **Quy tắc tính và quyết định đặt ghế** định hướng thiết kế kiểm thành phần: phần chạy riêng xử lý đúng yêu cầu không dương, vừa đủ và vượt số ghế còn lại không?

Các cặp trên giúp chọn mục tiêu kiểm thử từ căn cứ tương ứng, không quy định lịch chạy hay người chạy. Bốn thực hành dùng được qua các vòng đời: **gắn việc đánh giá với việc đang phát triển; tách mục tiêu theo cấp độ; phân tích và thiết kế khi có căn cứ tương ứng; mời tester góp ý ngay khi có bản nháp.** Kiểm đúng phép tính riêng không thay bằng chứng trao đổi hay bằng chứng trên cả luồng.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §2.1.1–2.1.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=25): ảnh hưởng của vòng đời và các thực hành kiểm thử chung.
- [Các nguyên tắc đằng sau Tuyên ngôn Agile](https://agilemanifesto.org/principles.html): giao phần mềm hoạt động thường xuyên và thích ứng qua phản hồi.
