---
lessonId: "foundation-f01-software-quality-qa-qc"
domainId: "foundation"
moduleId: "foundation-f01"
slug: "software-quality-qa-qc"
title: "Chất lượng phần mềm, QA và QC"
locale: "vi"
version: 1
---

## Một lượt kiểm, hai câu trả lời về chất lượng

**Chất lượng (quality)** là mức độ sản phẩm đáp ứng yêu cầu và nhu cầu liên quan. Trong lượt đặt lịch giả lập dưới đây, tiêu chí thời gian đã được đội thống nhất **trước khi thử**, với môi trường kiểm thử và điều kiện mạng quy định.

| Tiêu chí                                                      | Bằng chứng                                    | Kết luận trong lượt thử                                     |
| ------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------- |
| Lưu đúng giờ đã chọn: **09:00**.                              | Mở lại chi tiết đúng mã lịch, vẫn thấy 09:00. | Đạt phần chức năng đã xét.                                  |
| Từ bấm xác nhận đến thấy “Đã đặt lịch”: **không quá 3 giây**. | Đo được **8 giây** trong điều kiện đã định.   | Không đạt phần thời gian. Đúng **3,0 giây** vẫn đạt ngưỡng. |

“Đặt lịch: đạt” che mất việc chờ quá lâu. Ghi riêng quan sát, tiêu chí và điều kiện. Từ lượt này chưa biết sự chậm trễ có lặp lại, do phần nào, hay giao diện có phân biệt rõ “đang lưu” và “đã xong”. Độ tin cậy và tính dễ dùng đòi hỏi bằng chứng riêng.

## Nhìn vào việc làm, không nhìn chức danh

**Kiểm soát chất lượng (Quality Control, QC)** hướng vào chất lượng của sản phẩm công việc cụ thể; testing là một hoạt động quan trọng trong QC, không phải toàn bộ QC. **Đảm bảo chất lượng (Quality Assurance, QA)** hướng vào cách phát triển và kiểm thử, thiết lập và cải tiến cách làm lặp lại để phòng ngừa vấn đề. Kết quả đánh giá có thể dẫn đến sửa đối tượng cụ thể hoặc cải tiến quy trình; đó là hai việc khác nhau.

1. **Kiểm thử động, thuộc QC:** Đo luồng đặt lịch trên bản chạy theo ngưỡng đã có để đánh giá hành vi cụ thể.
2. **Kiểm thử tĩnh, thuộc QC:** Review một story khác (mô tả ngắn nhu cầu người dùng), chỉ ra thiếu ngưỡng phản hồi cần thiết. Đây là đánh giá một yêu cầu; không lấy ngưỡng đặt lịch áp sang story khác.
3. **Sửa một yêu cầu cụ thể:** Bổ sung ngưỡng và điều kiện đo đã thống nhất vào riêng story đó. Tương tự, chỉnh phần xử lý sau khi tìm được vấn đề là sửa bản phần mềm, không phải đo nó.
4. **QA:** Đặt quy ước chung cho các story mà thời gian phản hồi quan trọng. Ở những lượt review sau, kiểm xem đội có dùng quy ước và tìm bằng chứng áp dụng, không chỉ xem có dấu đã review.

Quy ước viết story không giải thích lượt chậm 8 giây. Để kiểm ngưỡng 3 giây trên bản chứa sửa, đo lại từ bấm xác nhận đến thông báo trong điều kiện đã định. **Nếu** lượt mới mất 2 giây và mở lại đúng mã vẫn thấy 09:00, hai tiêu chí đạt trong lượt đó. Đây là giả định, không phải số đo đã có; số đo mới cũng không chứng minh đội luôn theo quy trình.

## Từ một sai lệch đến hai cách xử lý

Ví dụ giỏ hàng: một thành viên có giỏ **200.000 ₫** và mã giao miễn phí hợp lệ. Quy tắc U1 nói thành viên luôn giảm 10% tiền hàng, cho tổng tiền hàng **180.000 ₫**. U2 nói có mã giao miễn phí thì không áp ưu đãi khác, cho **200.000 ₫**. Phí giao bằng 0 trong cả hai cách hiểu. Trước khi chạy phần mềm, review đã chỉ được hai yêu cầu có thể cho hai kết quả trên cùng dữ liệu; chưa có căn cứ tự chọn quy tắc thắng.

- **Xử lý một yêu cầu:** đưa cả hai trường hợp cho nghiệp vụ chốt có được cộng ưu đãi không, sửa tiêu chí, rồi kiểm bản chạy theo kỳ vọng đã chốt.
- **Cải tiến cách review:** ở các story có nhiều ưu đãi, xét một trường hợp hai ưu đãi gặp nhau và ghi quyết định xử lý. Hai hồ sơ sau có đủ ví dụ và quyết định là bằng chứng bước mới được áp dụng ở hai story đó, không phải mọi vấn đề đã được phòng ngừa.

**Áp dụng ở kho:** Nếu cùng một trường khối lượng được yêu cầu ghi theo kg và theo g, chỉ ra hai đoạn là đánh giá phiếu; sửa đơn vị sau khi chốt là sửa phiếu; bổ sung cách đối chiếu đơn vị cho những mẫu tương tự rồi xem các lượt review sau là cải tiến quy trình. Ba việc có thể do cùng một người làm.

Chất lượng là trách nhiệm chung: người nắm nghiệp vụ làm rõ tiêu chí, người phát triển xây và sửa, người kiểm thử thu bằng chứng và nêu giới hạn. Người mang chức danh QA có thể làm cả kiểm thử lẫn cải tiến cách làm. Tham gia kiểm thử không tự trao quyền phát hành.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, §1.2.2: Testing và Quality Assurance](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=17).
- [IREB CPRE Glossary: Tiêu chí chấp nhận và xung đột yêu cầu](https://cpre.ireb.org/en/downloads-and-resources/glossary).
