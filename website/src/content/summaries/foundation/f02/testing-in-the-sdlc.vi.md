---
lessonId: "foundation-f02-testing-in-the-sdlc"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "testing-in-the-sdlc"
title: "Kiểm thử trong vòng đời phát triển phần mềm"
locale: "vi"
version: 1
---

## Mô hình phát triển thay đổi lúc có thể lấy bằng chứng

_Software Development Life Cycle_ (SDLC, vòng đời phát triển phần mềm) mô tả các hoạt động phát triển liên hệ và diễn ra theo nhịp nào. Khi chỉ có nháp, có thể **kiểm thử tĩnh**: đọc mà không chạy để tìm điều chưa rõ. Khi có quy tắc đã chốt, có thể viết dữ liệu và kết quả mong đợi. **Kiểm thử động** cần đối tượng thực thi được; để biết hiệu ứng ở phần liên quan, cần bản có phần tương tác đó. Kỳ vọng và kết quả quan sát là hai thứ khác nhau.

- **Tuần tự hoặc Waterfall (thác nước):** soát và thiết kế từ khi có đặc tả; thu kết quả động khi có bản phù hợp. **V-model (mô hình chữ V)** nối căn cứ với đích kiểm: quy tắc giữ chỗ với hành vi tại mốc hết hạn, thỏa thuận với kho với việc trả chỗ. Các cặp giúp chuẩn bị, không chỉ định lịch, số lượt kiểm hay người thực hiện.
- **Lặp và tăng dần:** lặp là quay lại tinh chỉnh; tăng dần là thêm năng lực. Có thể vừa soát phần sắp làm vừa chạy phần đã có. Một đợt có bản chạy không nhất thiết đủ cho mọi cấp kiểm. Đội _Agile_ (phát triển thích ứng) dùng phản hồi để điều chỉnh, vẫn cần kế hoạch, tài liệu đủ dùng và kiểm thủ công khi có ích.

## Cùng quy tắc giữ chỗ, hai nhịp kiểm

Ví dụ giả lập: khách gửi yêu cầu lúc **14:06**, được xác nhận lúc **14:08**. Câu nháp “giữ 30 phút” chưa nói mốc đủ 30 phút là 14:36 hay 14:38. Quy tắc **EC-01 v2** chốt tính từ xác nhận, **hết hạn ngay lúc 14:38**, chỗ chưa dùng trả về kho. Mỗi lượt bắt đầu độc lập với một chỗ giữ và **0** chỗ khả dụng.

| Mốc thử | Mong đợi                                                      | Quan sát đã biết                                                                   |
| ------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 14:37   | Chỗ giữ còn hiệu lực, vẫn cho nhận.                           | Không có kết quả được cung cấp.                                                    |
| 14:38   | Báo hết hạn, không cho nhận; số chỗ khả dụng tăng từ 0 lên 1. | Bản T31 vẫn cho nhận, chỗ khả dụng vẫn 0. Không phù hợp v2; chưa biết nguyên nhân. |

Đội theo mốc soát nháp, ghi kỳ vọng rồi chờ bản tích hợp để kiểm cả phản hồi và kho. Đội tăng dần có thể kiểm tạo và hết hạn ở đợt 1 trong phạm vi bản có; đợt 2 thêm hủy thì kiểm lại phần hết hạn bị liên đới và xem một chỗ có bị trả hai lần không.

## Chọn cách kiểm và giữ những việc chung

**Năm quyết định theo bối cảnh:** chọn lúc và phạm vi theo phần đã có; ghi quy tắc, bản và dữ liệu đủ để xem lại dù độ chi tiết khác nhau; chọn cách kiểm theo câu hỏi (soát nháp khác đối chiếu bản chạy); tự động hóa khi lượt lặp có giá trị và dữ liệu đủ ổn định; chia việc để người nghiệp vụ chốt kỳ vọng, lập trình viên hoặc tester kiểm phần thích hợp và người cần kết quả nhận được nó. Đây là ví dụ phân vai, không phải sơ đồ bắt buộc.

**Bốn thực hành ở mọi nhịp:**

1. Có việc xây dựng thì có hoạt động đánh giá tương ứng.
2. Các cấp kiểm có đích khác nhau: đúng phép tính hạn không đồng nghĩa kho đã nhận lại chỗ.
3. Bắt đầu phân tích và thiết kế kiểm từ giai đoạn phát triển tương ứng; chuẩn bị sớm không phải đã chạy.
4. Để tester phản hồi trên sản phẩm công việc ngay khi có bản nháp.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §2.1.1–2.1.2: ảnh hưởng của vòng đời và thực hành kiểm thử chung](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=25) (tr. 25–26).
