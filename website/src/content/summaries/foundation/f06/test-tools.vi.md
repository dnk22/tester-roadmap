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

| Nhóm công cụ                        | Việc hỗ trợ và kết quả nhận được                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Quản lý kiểm thử                    | Nối yêu cầu, ca, kết quả, lỗi và thông tin cấu hình để tra lại đúng hồ sơ.                                                                       |
| Kiểm thử tĩnh                       | Gắn nhận xét vào tài liệu hoặc phát hiện điểm đáng xem trong mã theo quy tắc phân tích, không chạy chức năng đang xét.                           |
| Thiết kế và triển khai kiểm thử     | Dùng các điều kiện đã chọn để soạn ca, tạo dữ liệu hoặc chuẩn bị trình tự thao tác. Việc chuẩn bị không chứng minh ca đã chạy.                   |
| Thực hiện kiểm thử và đo độ bao phủ | Chạy ca đã cấu hình và ghi kết quả từng ca; đếm riêng các mục đã đi qua theo tiêu chí đo.                                                        |
| Kiểm thử phi chức năng              | Đo đặc tính cần kiểm, chẳng hạn thời gian phản hồi và số lỗi ở một mức tải đã định.                                                              |
| DevOps                              | Phối hợp giữa phát triển và vận hành: điều phối việc dựng bản, gọi kiểm tra và chuyển bản theo cấu hình; giữ gói phần mềm hoặc báo cáo được tạo. |
| Cộng tác                            | Cho người tham gia cùng xem tài liệu được phép chia sẻ, trao đổi và lưu nội dung đã thống nhất.                                                  |
| Chuẩn hóa và mở rộng môi trường     | Tạo các máy ảo hoặc khởi tạo các container từ gói có phiên bản xác định để giảm khác biệt khi bắt đầu.                                           |
| Hỗ trợ khác                         | Lọc dữ liệu hoặc tổng hợp kết quả người kiểm đã nhập, chẳng hạn bằng bảng tính.                                                                  |

Cùng mang nhãn kiểm thử phi chức năng, nhưng số đo ở mức tải đã định không thay thế quan sát người dùng làm một nhiệm vụ. Công cụ hỗ trợ kiểm thử bảo mật có thể nêu dấu hiệu cần xác minh, không biến một cảnh báo thành lỗi đã được xác nhận. Chỉ dùng công cụ trong phạm vi được phép.

## Ví dụ: lưu và đọc lại kết quả kiểm phí giao hàng

Ở Project B giả lập, B02 miễn phí giao hàng cho thành viên **hoặc** khách có tiền hàng từ 500.000 đồng; còn lại trả 30.000 đồng. TC05 là một **Test Case** (mô tả cách kiểm thử một tình huống). Người kiểm dùng giỏ hợp lệ của khách không phải thành viên, tiền hàng 499.000 đồng, rồi mở màn hình xem lại trước khi xác nhận đơn.

Giỏ không đủ điều kiện nào để miễn phí. **Expected Result** (kết quả mong đợi theo quy tắc) là 30.000 đồng, nhưng **Actual Result** (kết quả được quan sát khi kiểm thử) ghi trong hồ sơ giả lập là 0 đồng. Công cụ quản lý giúp nối dòng kết quả về TC05, dữ liệu, bước quan sát và B02. Hồ sơ ghi môi trường kiểm thử TEST, phiên bản có nhãn 1.4.2, nhưng chưa xác nhận **Build ID** (mã nhận diện lần dựng hoặc gói phần mềm) hay cấu hình chính xác. Những thông tin đó cần được xác minh nếu muốn tái hiện; chưa thể suy ra nguyên nhân từ hồ sơ.

Khi chuẩn bị ca khác, công cụ có thể sinh tổ hợp từ hai trạng thái thành viên và hai mức tiền hàng 499.000, 500.000 đồng. Bốn tổ hợp chỉ bao gồm các giá trị đã chọn. B02 mới cho biết phí mong đợi của từng giỏ; bảng dữ liệu không sinh ra kết quả thực tế.

## Phân biệt hai báo cáo từ một lần chạy

**Test Coverage** cho biết bộ test bao phủ bao nhiêu mục theo tiêu chí đang xét. Chẳng hạn, một lần chạy giả định A, tách riêng khỏi TC05, có hai ca đã chạy: TC-A1 đạt và TC-A2 không đạt. Phần mã được đo có hai điểm rẽ, mỗi điểm có hai hướng. Lần chạy đi qua cả hai hướng ở điểm thứ nhất và một hướng ở điểm thứ hai, nên độ bao phủ theo hướng rẽ là 3 ÷ 4 = 75%. Đi lại một hướng không tăng số hướng đã phủ. 75% không phải tỷ lệ ca đạt.

**CI** (Continuous Integration, tích hợp thay đổi thường xuyên và dùng kiểm tra tự động để phát hiện vấn đề sớm) có thể điều phối nhiều việc. Nếu trạng thái chung xanh, bước dựng bản thành công nhưng bước kiểm tra trình duyệt ghi Skipped (đã bỏ qua), bước kiểm tra đó chưa chạy. Nếu thiếu cả trạng thái của bước lẫn báo cáo từng ca, chưa đủ thông tin để biết nó có chạy hay không. Muốn biết kết quả áp dụng cho bản nào, tìm báo cáo ca và hồ sơ nhận diện build, không suy từ dấu xanh hay URL của TEST.

Một **image** là gói dùng để khởi tạo; một **container** đang chạy là môi trường thực thi được cách ly, khởi tạo từ gói đó và có thể chạy một hoặc nhiều tiến trình. **VM** (Virtual Machine, máy ảo) khởi động hệ điều hành khách với nhân riêng. Dùng cùng image không bảo đảm thiết lập, dữ liệu và dịch vụ kết nối giống nhau. Dựng được môi trường không có nghĩa đã chạy kiểm thử hoặc đã chứng minh khả năng chịu tải.

## Chọn theo số đo và điều kiện làm việc

Giả sử nhóm được phép đo chức năng tìm kiếm tài liệu trên TEST với 20 người dùng giả lập đồng thời trong 2 phút. Muốn lấy thời gian phản hồi và đếm số yêu cầu HTTP gặp lỗi, cần công cụ kiểm thử hiệu năng hỗ trợ đo trực tiếp các yêu cầu gửi tới máy chủ. Số đo đó không cho biết thời gian trình duyệt vẽ trang. Khi chưa có ngưỡng chấp nhận, báo cáo số đo chứ chưa kết luận Đạt hay Không đạt.

Công cụ phù hợp còn phải dùng được trong nhóm: tester có thể đọc phạm vi và đơn vị, tìm đúng Build ID từ hồ sơ được phép xem, rồi lưu phần kết quả được phép vào nơi nhóm theo dõi. Khi cân nhắc áp dụng, xem cả khả năng tương thích, tích hợp, chi phí, thời gian học và bảo trì, tài liệu hoặc người hỗ trợ, cũng như các giới hạn về quyền truy cập và chia sẻ dữ liệu.

## Đọc thêm

- [ISTQB CTFL v4.0.1, Chương 6: Công cụ kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=58)
- [GitHub Actions: Điều kiện quyết định việc nào được chạy](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-jobs-with-conditions)
- [Docker: Phân biệt image, container và máy ảo](https://docs.docker.com/learn/content/what-is-a-container/#what-an-image-is)
