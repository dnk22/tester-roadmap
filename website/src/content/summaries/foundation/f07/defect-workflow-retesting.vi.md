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

**Căn cứ của mẫu Project C:** C-CL-S02 ghi C03 của C-ST01 r2 chấp nhận tuổi nguyên từ 18 đến 60. Ca C-TC04 v1: đặt lại bộ C-TEACHING-01, nhập `learner01@example.test` chưa có, tuổi 60, đồng ý rồi bấm **Thử đăng ký**. Mong đợi chấp nhận.

- **C-R-A04 · Teaching A:** C-TC04 Fail. Ảnh mẫu **C-E-A04** ghi “Không chấp nhận: giá trị tuổi không hợp lệ.”
- **C-BUG01:** Teaching A từ chối người 60 tuổi đủ điều kiện. Nối lần phát hiện C-R-A04 / C-E-A04 với lượt xác nhận C-R-B04 / C-E-B04 dưới đây.

Đây là mã ghi chép của ví dụ và lời chép từ bản xem thử, không phải dữ liệu của bạn.

## Chờ đúng bản, rồi trả lời hai câu hỏi

Lời “đã sửa” chưa thay cho kết quả thử lại. Trước khi chạy, xác minh bản chứa phần sửa đang được phục vụ, có đúng quy tắc/phiên bản ca, và có dữ liệu để lập lại tình huống độc lập. Chưa có điều kiện thì ghi lý do chờ, không lấy kết quả mong đợi điền vào cột quan sát.

| Kiểm thử trên Teaching B                                        | Dữ liệu và mong đợi                                                     |
| --------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Confirmation Testing** (xác nhận lỗi đã được sửa)             | C-TC04: 60 tuổi. Mong đợi chấp nhận.                                    |
| **Regression Testing** (tìm tác động ngoài ý muốn của thay đổi) | C-TC03: 18 tuổi, mong đợi chấp nhận. C-TC05: 61 tuổi, mong đợi từ chối. |

Trong cả ba ca, giữ email mẫu và trạng thái đồng ý hợp lệ, đặt lại dữ liệu trước mỗi lần. Tuổi 18 thử đầu còn lại của khoảng hợp lệ; 61 thử ngay ngoài đầu mút được sửa.

**C-R-B04 · Teaching B (ảnh C-E-B04):** Đặt lại cùng bộ dữ liệu rồi thử C-TC04 v1. Ảnh ghi “Chấp nhận đăng ký mẫu. Kết quả này chỉ hiển thị ở lượt thử hiện tại.” C-TC04 Pass; mẫu B chấp nhận tuổi 18 và từ chối tuổi 61, khớp hai ca hồi quy.

Khi tự thử, ghi bằng chứng mới trong Run B riêng, không thay dòng A.

## Đề nghị xử lý theo kết quả

- Ca ban đầu đạt và phạm vi kiểm liên quan đủ: có thể đề nghị đóng báo lỗi theo quyền và quy trình của nhóm. Nêu rõ phần đã kiểm.
- Ca ban đầu vẫn sai: đề nghị mở lại với Run B, giữ bằng chứng ở A.
- Chưa có bản/dữ liệu đúng hoặc chưa chạy được: chưa xác nhận. Nếu ca gốc đạt nhưng hồi quy sai, ghi sai khác mới để nhóm xem xét riêng.

Kiểm thử xác nhận và hồi quy đã chọn chỉ hỗ trợ kết luận cho phạm vi đã thử, không tự quyết định phát hành.

## Đọc thêm

- [ISTQB CTFL v4.0.1: Kiểm thử xác nhận, hồi quy và quản lý lỗi](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
- [Jira Cloud: Liên kết các mục công việc](https://support.atlassian.com/jira-software-cloud/docs/link-issues/)
