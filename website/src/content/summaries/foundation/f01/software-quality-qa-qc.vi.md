---
lessonId: "foundation-f01-software-quality-qa-qc"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "software-quality-qa-qc"
title: "Chất lượng phần mềm, QA và QC"
locale: "vi"
version: 1
---

## Một lượt đặt lịch, hai kết quả khác nhau

Bạn chọn **09:00** trên ứng dụng đặt lịch. Mở lại chi tiết đúng mã lịch, bạn vẫn thấy 09:00; đây là bằng chứng lưu đúng giờ, không chỉ là thông báo thành công. Từ lúc bấm xác nhận đến khi thấy thông báo “Đã đặt lịch” mất **8 giây**. Đội quy định khoảng thời gian này **không quá 3 giây** trong môi trường kiểm thử và điều kiện mạng đã thống nhất. Đúng 3,0 giây vẫn đạt tiêu chí thời gian. Cùng một thao tác có hai tiêu chí: lưu đúng giờ đã chọn và phản hồi đủ nhanh. Tiêu chí chức năng đạt; tiêu chí thời gian không đạt trong lượt này. Nếu chỉ báo “Đặt lịch: đạt”, người đọc sẽ không biết khách vẫn phải đợi quá thời gian đã thống nhất.

**Chất lượng (quality)** là mức độ sản phẩm đáp ứng các yêu cầu và nhu cầu có liên quan. Lưu đúng giờ và phản hồi đúng hạn là hai mặt khác nhau. Muốn biết giao diện có dễ dùng không, có thể quan sát người dùng có phân biệt được “đang lưu” với “đã đặt xong” không. Muốn đánh giá độ tin cậy của thao tác, cần xem nó có hoạt động ổn định trong những điều kiện và khoảng thời gian cần xét. Lượt 8 giây không trả lời hai câu hỏi đó. Nó cũng không cho biết mọi lượt đều chậm hay chỗ nào gây chậm. Báo cáo hữu ích giữ riêng điều đã đo, tiêu chí đem so và điều kiện kiểm.

## Từ phát hiện trên sản phẩm đến thay đổi cách làm

Đo bản đang chạy để xem nó đáp ứng tiêu chí nào là **kiểm thử**, một hoạt động quan trọng của **kiểm soát chất lượng (Quality Control, QC)**. QC hướng vào chất lượng của một sản phẩm công việc cụ thể; kiểm thử không phải cách duy nhất để làm QC. Với lượt đặt lịch, số đo 8 giây giúp đội biết cần điều tra luồng xác nhận, chứ chưa chỉ ra phần xử lý nào gây chậm. Khi đã tìm được phần gây chậm và chỉnh nó trên bản phần mềm, đội đang **sửa sản phẩm**. Công việc đó khác với việc đo và ghi nhận kết quả.

Trong lúc xem xét những tính năng khác, đội nhận ra một số mô tả nhu cầu chưa nêu ngưỡng phản hồi, dù người dùng cần biết thao tác đã hoàn tất trong bao lâu. Một lượt **review** (xem xét) chỉ ra chỗ thiếu trong một mô tả cụ thể là kiểm thử tĩnh, tức đánh giá mà không chạy phần mềm, và thuộc QC. Nếu đội thống nhất rồi bổ sung ngưỡng và điều kiện đo vào riêng mô tả đó, họ đang sửa tài liệu yêu cầu. Không lấy ngưỡng 3 giây của luồng đặt lịch áp sang tính năng khác khi chưa có căn cứ.

Để không phải phát hiện lại cùng một chỗ thiếu ở từng yêu cầu, đội có thể đổi **cách làm chung**: với tính năng mà thời gian phản hồi quan trọng, mô tả phải nêu thời điểm bắt đầu và kết thúc phép đo, điều kiện đo và ngưỡng có thể đối chiếu. Ở các lượt review sau, đội xem nhận xét có thực sự kiểm đủ các nội dung đó trên những mô tả liên quan hay chỉ đánh dấu đã review. Thiết lập và theo dõi cách làm lặp lại này là **đảm bảo chất lượng (Quality Assurance, QA)**. QA hướng vào quy trình phát triển và kiểm thử để phòng ngừa thiếu sót. Nó không phải lời giải cho nguyên nhân chậm của lượt trước: luồng đặt lịch đã có ngưỡng 3 giây ngay từ đầu.

Hai loại bằng chứng cần được giữ riêng. Một nhận xét review chỉ ra đủ mốc bắt đầu, mốc kết thúc, điều kiện mạng và ngưỡng cho thấy quy ước đã được dùng khi xem xét yêu cầu đó. Để biết bản đặt lịch đã sửa có đáp ứng hay không, vẫn phải thử lại bản chứa thay đổi. Giả sử trong lượt tiếp theo của ví dụ, mở lại đúng mã lịch của lượt mới vẫn thấy 09:00 và thông báo xác nhận xuất hiện sau **2 giây** với cùng điều kiện đo. Lúc đó mới có bằng chứng chức năng và thời gian đều đạt **trong lượt mới**. Quy trình được áp dụng không tự làm số đo giảm; số đo mới cũng không chứng minh đội luôn áp dụng quy trình.

## Nhận diện bằng mục đích, không bằng chức danh

Ví dụ ở kho: cùng một ô khối lượng trong phiếu chuyển kho được yêu cầu ghi theo kg ở một đoạn và theo g ở đoạn khác. Chỉ ra hai hướng dẫn đang áp dụng cho cùng một ô là đánh giá phiếu cụ thể. Viết lại phiếu theo đơn vị đã thống nhất là sửa yêu cầu. Nếu đội bổ sung tiêu chí kiểm đơn vị vào cách xem xét mọi mẫu có trường đo lường, rồi theo dõi nhận xét của các lượt sau, họ đang cải tiến quy trình. Ba việc có thể do cùng một người làm nhưng trả lời ba câu hỏi khác nhau: phiếu có vấn đề gì, cần sửa gì ở phiếu, và làm sao giảm việc lặp lại vấn đề này.

Người nắm nghiệp vụ làm rõ tiêu chí, người phát triển xây và sửa, người kiểm thử thu bằng chứng và nêu giới hạn. Người có chức danh QA có thể làm cả kiểm thử lẫn cải tiến quy trình. Chất lượng là trách nhiệm chung; việc tham gia kiểm thử không tự trao quyền quyết định phát hành.

## Tài liệu tham khảo

- [ISTQB CTFL Syllabus v4.0.1, §1.2.2](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=17).
- [ISTQB Glossary: Quality Assurance](https://glossary.istqb.org/en_US/term/quality-assurance).
