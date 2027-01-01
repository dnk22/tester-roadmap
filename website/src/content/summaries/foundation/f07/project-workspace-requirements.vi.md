---
lessonId: "foundation-f07-project-workspace-requirements"
domainId: "foundation"
moduleId: "foundation-f07"
slug: "project-workspace-requirements"
title: "Tiếp nhận công việc và yêu cầu kiểm thử"
locale: "vi"
version: 1
---

## Tìm căn cứ trước khi ghi mong đợi

**User Story** (mô tả nhu cầu và lợi ích của người dùng) cho biết nhóm muốn giải quyết việc gì. **Acceptance Criteria** (điều kiện cần đáp ứng để chấp nhận yêu cầu) giúp xác định hành vi phải có. Câu chuyện và tiêu chí đúng bản có thể làm **Test Basis** (căn cứ xác định cần kiểm những gì).

Một mục triển khai cho biết nhóm đang làm việc gì hoặc đã chuyển trạng thái nào. Nó không tự bổ sung điều kiện còn thiếu và không xác định bản phần mềm đang chạy. Nếu chưa có tiêu chí rõ, hãy ghi điều cần làm rõ thay vì vội đặt mong đợi hoặc kết luận có lỗi.

## Ví dụ đã làm: giới hạn tuổi của Project C

Project C là biểu mẫu đăng ký khóa học giả lập. Câu chuyện C-ST01 yêu cầu liên hệ giả, tuổi và sự đồng ý. Hồ sơ mẫu cho thấy hai bản của tiêu chí tuổi:

| Bản nguồn | Điều ghi nhận                                                               | Cách dùng                                                                                |
| --------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| r1        | “Ở độ tuổi cho phép”, chưa có giới hạn.                                     | Hỏi người phụ trách: giới hạn dưới và trên là bao nhiêu, có tính đúng tại hai đầu không? |
| r2 · C03  | Người phụ trách yêu cầu xác nhận tuổi nguyên từ 18 đến 60, tính cả hai đầu. | Dùng r2 để suy ra mong đợi. Giữ lại câu hỏi và bản r1 để lần về căn cứ.                  |

Điều kiện còn lại của biểu mẫu: email phải có phần trước `@` không rỗng và chỉ gồm chữ cái ASCII viết thường hoặc chữ số, với phần sau đúng là `example.test` (C01); email chưa có trong bộ dữ liệu khởi tạo (C02); người đăng ký đã đồng ý (C04). Chỉ khi cả C01–C04 đạt, biểu mẫu mới phải chấp nhận (C05). Đây là quy tắc của bài tập, không phải chuẩn email hay đăng ký chung.

Giữ email `learner01@example.test` chưa có sẵn và giữ trạng thái đã đồng ý, chỉ thay tuổi. Ở tuổi **60**, mong đợi chấp nhận vì đúng giới hạn và các điều kiện khác đều đạt. Ở tuổi **61**, mong đợi từ chối vì vượt giới hạn. Đây là kết quả suy ra từ r2, chưa phải quan sát trên một bản chạy.

## Để lại căn cứ cho người viết ca

Nhật ký làm rõ cần mã câu chuyện, mã tiêu chí hoặc phần đang xét, bản nguồn, câu hỏi cụ thể, người xác nhận và trạng thái. Trước khi nhận trả lời, ghi “đang chờ”. Khi có xác nhận, ghi nội dung trả lời và bản mới cùng người xác nhận; đừng sửa mất dòng trước. Người viết ca cần biết mong đợi của họ được suy ra từ quy tắc nào, không chỉ cần biết có ai đó đã trả lời.

## Đọc thêm

- [ISTQB CTFL v4.0.1, mục 4.5: User Story và Acceptance Criteria](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
- [IREB CPRE Foundation v3.3.0, mục 3.8: Chất lượng yêu cầu](https://hub.ireb.org/media/pages/resources/cpre-foundation-level-syllabus/9c084b1cfd-1787039954/cpre_foundationlevel_syllabus_en_v.3.3.0.pdf#page=29)
