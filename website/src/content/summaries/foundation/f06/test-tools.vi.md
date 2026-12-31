---
lessonId: "foundation-f06-test-tools"
domainId: "foundation"
moduleId: "foundation-f06"
slug: "test-tools"
title: "Các công cụ hỗ trợ kiểm thử"
locale: "vi"
version: 1
---

## Nhìn vào việc cần làm, không bắt đầu từ tên sản phẩm

Công cụ hỗ trợ kiểm thử giúp chuẩn bị, thực hiện hoặc theo dõi một phần việc. Nếu tester tự thao tác trên ứng dụng rồi ghi kết quả vào bảng tính, ca đó vẫn được thực hiện thủ công. Công cụ có thể tự tổng hợp các dòng đã nhập mà không hề chạy ứng dụng.

Một sản phẩm có thể hỗ trợ nhiều việc. Bảng dưới đây phân biệt các nhóm theo kết quả cần dùng, không theo thứ tự bắt buộc.

| Nhóm công cụ                        | Việc hỗ trợ và kết quả nhận được                                                                   |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| Quản lý kiểm thử                    | Lần từ kết quả về ca, yêu cầu, lỗi và cấu hình qua các hồ sơ đã liên kết.                          |
| Kiểm thử tĩnh                       | Đọc tài liệu hoặc phân tích mã mà không chạy chức năng; nhận xét hoặc cảnh báo chỉ ra chỗ cần xem. |
| Thiết kế và triển khai kiểm thử     | Từ điều kiện đã chọn, soạn ca, dữ liệu hoặc trình tự chạy. Chuẩn bị không có nghĩa là đã chạy ca.  |
| Thực hiện kiểm thử và đo độ bao phủ | Chạy ca để lấy kết quả từng ca; đo riêng những mục đã đi qua theo tiêu chí.                        |
| Kiểm thử phi chức năng              | Đo ở mức tải đã định để lấy số liệu như thời gian phản hồi và số yêu cầu lỗi.                      |
| DevOps                              | Dựng, kiểm tra và chuyển bản theo cấu hình; giữ gói phần mềm hoặc báo cáo đã tạo.                  |
| Cộng tác                            | Cùng làm rõ yêu cầu và lưu điều đã thống nhất ở nơi người liên quan được phép xem.                 |
| Chuẩn hóa và mở rộng môi trường     | Dùng máy ảo hoặc container để dựng nhiều môi trường từ cùng điểm xuất phát.                        |
| Hỗ trợ khác                         | Dùng bảng tính lọc, đếm và tổng hợp các dòng người kiểm đã nhập.                                   |

Cùng mang nhãn kiểm thử phi chức năng, nhưng số đo ở mức tải đã định không thay thế quan sát người dùng làm một nhiệm vụ. Công cụ hỗ trợ kiểm thử bảo mật có thể nêu dấu hiệu cần xác minh, không biến một cảnh báo thành lỗi đã được xác nhận. Chỉ dùng công cụ trong phạm vi được phép.

## Ví dụ: lưu và đọc lại kết quả kiểm phí giao hàng

Ở Project B giả lập, B02 miễn phí giao hàng cho thành viên **hoặc** khách có tiền hàng từ 500.000 đồng; còn lại trả 30.000 đồng. TC05 là một **Test Case** (mô tả cách kiểm thử một tình huống, gồm dữ liệu và kết quả mong đợi). Người kiểm dùng giỏ hợp lệ của khách không phải thành viên, tiền hàng 499.000 đồng, rồi mở màn hình xem lại trước khi xác nhận đơn.

Giỏ không đủ điều kiện nào để miễn phí. **Expected Result** (kết quả mong đợi theo quy tắc) là 30.000 đồng, nhưng **Actual Result** (kết quả quan sát được khi thực hiện kiểm thử) ghi trong hồ sơ giả lập là 0 đồng. Công cụ quản lý giúp nối dòng kết quả về TC05, dữ liệu, bước quan sát và B02. Hồ sơ ghi môi trường kiểm thử TEST, phiên bản có nhãn 1.4.2, nhưng chưa xác nhận **Build ID** (mã nhận diện lần dựng hoặc gói phần mềm) hay cấu hình chính xác. Những thông tin đó cần được xác minh nếu muốn tái hiện; chưa thể suy ra nguyên nhân từ hồ sơ.

Khi chuẩn bị ca khác, công cụ có thể sinh tổ hợp từ hai trạng thái thành viên và hai mức tiền hàng 499.000, 500.000 đồng. Bốn tổ hợp chỉ bao gồm các giá trị đã chọn. B02 mới cho biết phí mong đợi của từng giỏ; bảng dữ liệu không sinh ra kết quả thực tế.

## Phân biệt hai báo cáo từ một lần chạy

**Test Coverage** (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) và báo cáo kết quả từng ca trả lời hai câu hỏi khác nhau. Chẳng hạn, một lần chạy giả định A, tách riêng khỏi TC05, có hai ca đã chạy: TC-A1 đạt và TC-A2 không đạt. Phần mã được đo có hai điểm rẽ, mỗi điểm có hai hướng. Lần chạy đi qua cả hai hướng ở điểm thứ nhất và một hướng ở điểm thứ hai, nên độ bao phủ theo hướng rẽ là 3 ÷ 4 = 75%. Đi lại một hướng không tăng số hướng đã phủ. 75% không phải tỷ lệ ca đạt.

**CI** (Continuous Integration, tích hợp thay đổi thường xuyên và dùng kiểm tra tự động để phát hiện vấn đề sớm) có thể điều phối nhiều việc. Nếu trạng thái chung xanh, bước dựng bản thành công nhưng bước kiểm tra trình duyệt ghi Skipped (đã bỏ qua), bước kiểm tra đó chưa chạy. Nếu thiếu cả trạng thái của bước lẫn báo cáo từng ca, chưa đủ thông tin để biết nó có chạy hay không. Muốn biết kết quả áp dụng cho bản nào, tìm báo cáo ca và hồ sơ nhận diện build, không suy từ dấu xanh hay URL của TEST.

Một **image** (gói đóng sẵn để dùng lại khi dựng môi trường) chứa ứng dụng và các phần cần để khởi chạy. Từ cùng image có thể tạo nhiều **container** (môi trường thực thi); **VM** (Virtual Machine, máy ảo) cung cấp môi trường như một máy riêng.

Khi cần chạy lại trong cùng điều kiện, ghi đúng mã nhận diện image, cấu hình, bộ dữ liệu và dịch vụ đã dùng nếu có liên quan. Dùng cùng image không bảo đảm những phần này giống nhau. Dựng được môi trường không có nghĩa đã chạy kiểm thử hay chứng minh ứng dụng chịu được tải.

## Chọn theo số đo và điều kiện làm việc

Giả sử nhóm được phép đo chức năng tìm kiếm tài liệu trên TEST với 20 người dùng giả lập đồng thời trong 2 phút. Muốn lấy thời gian phản hồi và đếm số yêu cầu HTTP gặp lỗi, cần công cụ kiểm thử hiệu năng hỗ trợ đo trực tiếp các yêu cầu gửi tới máy chủ. Số đo đó không cho biết thời gian trình duyệt vẽ trang. Khi chưa có ngưỡng chấp nhận, báo cáo số đo chứ chưa kết luận Đạt hay Không đạt.

Công cụ phù hợp còn phải dùng được trong nhóm: tester có thể đọc phạm vi và đơn vị, tìm đúng Build ID từ hồ sơ được phép xem, rồi lưu phần kết quả được phép vào nơi nhóm theo dõi. Khi cân nhắc áp dụng, xem cả khả năng tương thích, tích hợp, chi phí, thời gian học và bảo trì, tài liệu hoặc người hỗ trợ, cũng như các giới hạn về quyền truy cập và chia sẻ dữ liệu.

## Đọc thêm

- [ISTQB CTFL v4.0.1, Chương 6: Công cụ kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=58)
- [GitHub Actions: Điều kiện quyết định việc nào được chạy](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-jobs-with-conditions)
- [Docker: Phân biệt image, container và máy ảo](https://docs.docker.com/learn/content/what-is-a-container/#what-an-image-is)
