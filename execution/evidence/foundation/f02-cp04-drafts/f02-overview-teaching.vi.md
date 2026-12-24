# Kiểm thử trong vòng đời phát triển phần mềm

Cùng một tính năng giữ chỗ nhận hàng: hôm nay bạn chỉ có một dòng yêu cầu, tuần sau có phần tính chạy được, rồi mới có bản nối với kho. Mỗi lúc, bạn có thể trả lời một câu hỏi khác nhau. Chương này giúp bạn chọn **khi nào kiểm, kiểm phần nào và cần thấy gì để đưa ra kết luận**.

Chương dành cho người mới theo kiểm thử thủ công, tự động hóa hoặc các hướng chuyên sâu. Kiến thức từ Newbie và chương Nền tảng kiểm thử phần mềm, hoặc tương đương, là nền khuyến nghị. Các tình huống và số liệu đều giả lập, có đủ ngay trong bài; không cần lập trình, tài khoản dịch vụ hay quyền truy cập hệ thống thật.

## Bạn sẽ học cách

- Chọn việc kiểm phù hợp với nhịp phát triển, đưa phản hồi về sớm và đọc đúng tín hiệu khi phần mềm được tích hợp hoặc chuẩn bị phát hành.
- Giải thích một lượt kiểm đang nhắm vào đối tượng, mục tiêu và phạm vi nào; phân biệt cấp độ và loại kiểm thử.
- Tách kiểm việc sửa lỗi khỏi kiểm tác động phụ, rồi chọn bằng chứng cần giữ khi một hệ đang dùng thay đổi hoặc ngừng hoạt động.

## Từ nháp đầu tiên đến hệ đang vận hành

1. Đọc nháp và bản chạy ở hai nhịp phát triển để biết lúc nào có thể chuẩn bị hoặc thực thi một lượt kiểm.
2. Làm rõ một quy tắc trước khi xây, rồi nhận diện TDD, ATDD và BDD qua cách đội lấy phản hồi.
3. Đọc tín hiệu trong một đường tích hợp và phát hành; dùng điều quan sát được để đề xuất cải thiện cách làm.
4. Theo dấu một giao dịch qua năm cấp độ kiểm thử, từ phần tính riêng tới mục đích chấp nhận.
5. Phân biệt điều đang đánh giá với căn cứ thiết kế lượt kiểm; kết hợp các loại và phạm vi phù hợp.
6. Kiểm sau thay đổi: xác nhận lỗi đã sửa, tìm ảnh hưởng sang phần khác và đọc đúng phạm vi của các lượt kiểm nhanh.
7. Kiểm trong bảo trì: giữ hành vi, dữ liệu và khả năng vận hành khi sửa, chuyển đổi hoặc dừng hệ thống.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, Chương 2: Kiểm thử trong vòng đời phát triển phần mềm](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=24).
