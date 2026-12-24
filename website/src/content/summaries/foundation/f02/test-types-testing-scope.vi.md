---
lessonId: "foundation-f02-test-types-testing-scope"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "test-types-testing-scope"
title: "Các loại và phạm vi kiểm thử"
locale: "vi"
version: 1
---

## Đọc từng kết luận theo tiêu chí

Kiểm thử **chức năng** hỏi hệ thống làm đúng, làm đủ và có đáp ứng việc người dùng cần làm không. Kiểm thử **phi chức năng** hỏi hệ thống làm việc đó tốt đến mức nào hoặc đáp ứng thuộc tính chất lượng nào, trong điều kiện cụ thể. Cùng một lượt có thể phục vụ cả hai mục đích.

Trong cổng chứng chỉ giả lập CaseFlow, người đã xác minh điểm danh phải nhận đúng một chứng chỉ PDF đúng học viên và khóa học, tải được từ Lịch sử. Trong ca CF-41, học viên đủ điều kiện, chưa có chứng chỉ trước lượt. Tester gửi yêu cầu và kiểm chứng chỉ tại Lịch sử. Số liệu sau đều là mô phỏng:

| Tiêu chí  | Mong đợi                                         | Quan sát và kết luận                                      |
| --------- | ------------------------------------------------ | --------------------------------------------------------- |
| Chứng chỉ | Một PDF đúng, tải được từ Lịch sử                | Đúng một tệp, đúng nội dung và tải được: đạt về chức năng |
| Thời gian | Tối đa 3,0 giây, một người dùng ở môi trường thử | 3,2 giây: không đạt ngưỡng, vượt 0,2 giây                 |

Đồng hồ tính từ khi kích hoạt Gửi đến lúc nút Tải xuống khả dụng cho chứng chỉ mới, không tính lúc tải xong tệp. Một lượt không nói được về tải đồng thời, độ ổn định hay nguyên nhân chậm.

Các thuộc tính khác cần bằng chứng riêng: hỗ trợ trình duyệt (tương thích), tìm được mục cần dùng (dễ sử dụng), kết quả ổn định khi lặp và khả năng duy trì hoặc khôi phục trạng thái đúng theo yêu cầu khi có gián đoạn đã xác định (tin cậy), chặn xem tệp trái quyền (bảo mật), hoàn tất bằng bàn phím (khả năng tiếp cận). Một ca bàn phím đạt không chứng minh toàn cổng đạt WCAG. Khả năng bảo trì, linh hoạt và an toàn có thể quan trọng ở hệ khác.

## Gọi tên ca kiểm theo nhiều chiều

- **Cấp độ** dựa vào đối tượng và mục đích tổ chức kiểm thử. CF-41 kiểm cả cổng trong ranh giới thử, nên ở cấp hệ thống.
- **Loại kiểm thử** có thể nói về mục đích chất lượng hoặc căn cứ chọn ca. CF-41 chọn theo yêu cầu, không dựa vào cấu trúc bên trong: **hộp đen**. Nếu tách bộ kết xuất PDF rồi cố ý chọn dữ liệu không có mẫu riêng để đi qua nhánh mẫu mặc định, đó là **hộp trắng** ở cấp thành phần, vẫn nhằm kiểm một kết quả chức năng. Ca nhánh mặc định chưa chạy.
- **Kỹ thuật** là cách cụ thể lấy ca và dữ liệu từ căn cứ. **Phạm vi** ghi đường đi, dữ liệu, phần bao gồm và phần loại ra. **Cách thực thi** cho biết người hay chương trình chạy ca. Tự động hóa CF-41 hoặc xem nhật ký sau khi thử không tự biến nó thành hộp trắng.

Bốn loại CTFL nêu (chức năng, phi chức năng, hộp đen, hộp trắng) không phải danh sách đầy đủ. Cả bốn đều có thể áp dụng ở từng cấp độ với trọng tâm khác nhau. Hộp đen chủ yếu đối chiếu hành vi với đặc tả; hộp trắng chủ yếu đánh giá cấu trúc đã được bao phủ tới mức đặt ra chưa. PDF đúng không chứng minh nhánh mặc định đã chạy, và bao phủ nhánh cũng không bảo đảm PDF đúng mọi yêu cầu.

Ví dụ, ở cấp thành phần có thể kiểm PDF theo đặc tả hoặc đo hiệu năng riêng của bộ kết xuất, ngoài ca chọn nhánh cấu trúc CF-44. Ở cấp hệ thống có thể chọn đường tích hợp theo cấu trúc CaseFlow để kiểm bao phủ, ngoài ca CF-41 chọn theo yêu cầu. Đó là những khả năng áp dụng, không phải kết quả mới.

## Hành trình và dữ liệu nói những điều khác nhau

Kiểm **đầu cuối (E2E)** đi qua các phần tích hợp đến kết quả cuối của một hành trình, với môi trường đại diện ở phần cần kiểm và ranh giới, phần giả lập được nói rõ. Ví dụ: **Gửi, sau đó xét điểm danh, rồi tạo PDF, cuối cùng tải và đối chiếu PDF trong Lịch sử**. UI hoặc API có thể khởi động; chỉ gửi một yêu cầu mà không kiểm đích chưa đủ. E2E không phải cấp độ mới hay đồng nghĩa nghiệm thu.

Đầu vào đủ điều kiện đi theo **luồng hợp lệ điển hình (happy path)**. Với **kiểm tình huống không hợp lệ (negative testing)**, đầu vào cố ý không thỏa quy tắc. Người chưa xác minh nhận đúng thông báo từ chối và không có chứng chỉ mới là một ca negative **đạt** về chức năng trong phạm vi đã nhìn thấy, không phải bằng chứng về nhánh cấp và tải thành công.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §2.2.2: các loại kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=29)
- [ISTQB Glossary: ghi chú thuật ngữ kiểm thử đầu cuối](https://api.glossary.istqb.org/storage/help/zsbmVUA9KghcXUrcOoTUZMsGufs1tp2mZj3uQK10.pdf#page=2)
- [W3C WCAG 2.2: điều khiển bằng bàn phím](https://www.w3.org/TR/WCAG22/#keyboard)
