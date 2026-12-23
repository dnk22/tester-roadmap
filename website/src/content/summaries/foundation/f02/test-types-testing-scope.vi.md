---
lessonId: "foundation-f02-test-types-testing-scope"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "test-types-testing-scope"
title: "Các loại và phạm vi kiểm thử"
locale: "vi"
version: 1
---

## Một lượt kiểm, nhiều câu hỏi

**Cấp**: đang kiểm đối tượng nào, ví dụ một thành phần hay hệ đã ráp? **Loại kiểm thử (test type)**: đang đánh giá điều gì hoặc thiết kế dựa vào đâu? **Kỹ thuật**: chọn trường hợp cụ thể bằng cách nào? **Thực thi**: người chạy bằng tay hay dùng công cụ tự động? **Phạm vi**: phần, hành trình và điều kiện nào được tính đến? Những câu hỏi này có thể cùng mô tả một lượt kiểm.

- **Functional testing** (kiểm thử chức năng): hệ có đủ chức năng cần thiết, thực hiện đúng và phù hợp với việc cần làm không?
- **Non-functional testing** (kiểm thử phi chức năng): hệ thực hiện tốt đến đâu trong điều kiện nêu ra? Ví dụ, đo hiệu quả thời gian/tài nguyên, tương thích, dễ dùng/khả năng tương tác, tin cậy, bảo mật, khả năng bảo trì, chuyển đổi/thích ứng và an toàn. Khả năng tiếp cận cũng cần bằng chứng phù hợp, chẳng hạn kiểm thao tác bằng bàn phím riêng thay vì suy từ một lượt dùng chuột.
- **Black-box testing** (kiểm thử hộp đen): chọn ca theo hành vi đặc tả, không dùng cấu trúc bên trong làm căn cứ thiết kế.
- **White-box testing** (kiểm thử hộp trắng): chọn ca theo cấu trúc, như đường xử lý hoặc luồng dữ liệu. Cùng thao tác trên giao diện có thể thuộc hai loại khác nhau nếu căn cứ khác nhau. Hộp đen và hộp trắng cũng là tên họ kỹ thuật; chúng không cho biết bản thân ca được chạy tay hay tự động.

Các loại trên có thể áp dụng ở các cấp khi phù hợp và không tạo thành bốn nhãn loại trừ nhau.

## Đọc kết quả S-10

Ví dụ giả lập: cùng bản S-10, thiết bị, cấu hình mạng thử và điều kiện khung 18:00–19:00 còn chỗ. Hai tiêu chí riêng: lưu đúng khung và hiện xác nhận trong tối đa 1,2 giây **từng lượt**.

| Tiêu chí                                | Quan sát trong năm lượt       | Kết luận                                                                                                               |
| --------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Lưu đúng khung 18:00–19:00              | Cả năm lưu đúng.              | Chức năng lưu đạt trên mẫu.                                                                                            |
| Xác nhận trong tối đa 1,2 giây mỗi lượt | 0,7; 0,9; 1,0; 1,1; 1,6 giây. | Lượt 5 vượt ngưỡng: phép thử thời gian không đạt. Không đổi thành phép so trung bình hay kết luận cho môi trường khác. |

Nếu chọn ca từ hai tiêu chí đó, đây là kiểm chức năng và phi chức năng theo hộp đen ở cấp hệ thống. Nếu giữ cách chạy nhưng chọn ca vì muốn đi qua đường đọc bản lưu tạm (cache) và đường tra nguồn chính đã biết, căn cứ chọn đã chuyển sang hộp trắng. Đối tượng kiểm và điều đang đo không vì thế thay đổi.

## Ba cách mô tả phạm vi và đường đi

- **End-to-end (E2E)** (kiểm từ đầu đến cuối trong phạm vi nêu): gửi đặt khung qua API, xem lịch đúng và nhận xác nhận thử, theo cùng mã đặt từ đầu tới cuối. Điều kiện thử phải đủ đại diện cho mục đích. Dịch vụ gửi tin mô phỏng không chứng minh khách nhận tin thật. Không bắt buộc qua giao diện, không phải tên một cấp hay tự thành nghiệm thu; gọi riêng từng điểm không kiểm được liên kết giữa chúng.
- **Happy path** (đường thuận): một đường thành công thường gặp. Có thể là một đoạn hoặc toàn hành trình, không bao hết đường đi.
- **Negative testing** (kiểm phản ứng với điều kiện ngoài đường thuận hoặc không hợp lệ): với khung đã hết chỗ, mong đợi báo hết và không tạo lịch. Quan sát đúng cả hai thì ca đạt, dù nghiệp vụ từ chối.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §2.2.2 (tr. 29–30)](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=29): bốn loại và các thuộc tính chất lượng.
- [ISTQB Glossary, ghi chú thuật ngữ end-to-end testing](https://api.glossary.istqb.org/storage/help/zsbmVUA9KghcXUrcOoTUZMsGufs1tp2mZj3uQK10.pdf#page=2): kiểm một quy trình từ đầu đến cuối.
- [W3C WCAG 2.2, §2.1.1 Keyboard](https://www.w3.org/TR/WCAG22/#keyboard): ví dụ nguồn cho yêu cầu thao tác bằng bàn phím.
