---
lessonId: "foundation-f07-defect-workflow-retesting"
domainId: "foundation"
moduleId: "foundation-f07"
slug: "defect-workflow-retesting"
title: "Báo cáo lỗi và kiểm tra bản sửa"
locale: "vi"
version: 1
---

## Một báo lỗi đủ để người khác thử lại

Báo lỗi mô tả **Expected Result** (kết quả mong đợi theo căn cứ) và **Actual Result** (kết quả quan sát được khi kiểm thử). Nêu bản đang chạy, ca và phiên bản, dữ liệu, các bước và mã bằng chứng. Khác biệt giữa mong đợi và quan sát có thể là triệu chứng của lỗi nhưng chưa chỉ ra nguyên nhân. Đối chiếu cả bản, dữ liệu và căn cứ trước khi kết luận.

**Ví dụ tham chiếu, Project C Teaching A:** C-TC04 sử dụng `learner01@example.test` chưa có trong bộ dữ liệu đã đặt lại, tuổi 60 và đã đồng ý. C03 của C-ST01 cho phép tuổi nguyên từ 18 đến 60, tính cả hai đầu. Nhập các giá trị đó, gửi biểu mẫu; mong đợi chấp nhận nhưng mẫu ghi bị từ chối. Tiêu đề đủ rõ: “Teaching A từ chối người 60 tuổi dù các điều kiện còn lại hợp lệ”. Báo cáo C-BUG01 trong bài tập liên kết C-TC04, dòng Run A và mã ảnh nếu người thử có bằng chứng; mẫu tham chiếu không phải kết quả của họ.

## Chờ đúng bản, rồi trả lời hai câu hỏi

Lời “đã sửa” chưa thay cho kết quả thử lại. Trước khi chạy, xác minh bản chứa phần sửa đang được phục vụ, có đúng quy tắc/phiên bản ca, và có dữ liệu để lập lại tình huống độc lập. Chưa có điều kiện thì ghi lý do chờ, không lấy kết quả mong đợi điền vào cột quan sát.

| Kiểm thử trên Teaching B                                        | Dữ liệu và mong đợi                                                     |
| --------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Confirmation Testing** (xác nhận lỗi đã được sửa)             | C-TC04: 60 tuổi. Mong đợi chấp nhận.                                    |
| **Regression Testing** (tìm tác động ngoài ý muốn của thay đổi) | C-TC03: 18 tuổi, mong đợi chấp nhận. C-TC05: 61 tuổi, mong đợi từ chối. |

Trong ba ca, giữ email mẫu và trạng thái đồng ý hợp lệ; đặt lại dữ liệu trước từng lần. Tuổi 18 thử đầu còn lại của khoảng hợp lệ; 61 thử giá trị ngay ngoài đầu mút được sửa. Thêm Run B với bản, mã ca, dữ liệu, quan sát và bằng chứng mới; không thay dòng A. Mong đợi trong bảng là thứ để so sánh, không phải bằng chứng các ca B đã đạt.

## Đề nghị xử lý theo kết quả

- Ca ban đầu đạt và phạm vi kiểm liên quan đủ: có thể đề nghị đóng báo lỗi theo quyền và quy trình của nhóm. Nêu rõ phần đã kiểm.
- Ca ban đầu vẫn sai: đề nghị mở lại với Run B, giữ bằng chứng ở A.
- Chưa có bản/dữ liệu đúng hoặc chưa chạy được: chưa xác nhận. Nếu ca gốc đạt nhưng hồi quy sai, ghi sai khác mới để nhóm xem xét riêng.

Kiểm thử xác nhận và hồi quy đã chọn chỉ hỗ trợ kết luận cho phạm vi đã thử, không tự quyết định phát hành.

## Đọc thêm

- [ISTQB CTFL v4.0.1: Kiểm thử xác nhận, hồi quy và quản lý lỗi](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
- [Jira Cloud: Liên kết các mục công việc](https://support.atlassian.com/jira-software-cloud/docs/link-issues/)
