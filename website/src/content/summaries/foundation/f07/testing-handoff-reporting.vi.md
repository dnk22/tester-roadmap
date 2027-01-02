---
lessonId: "foundation-f07-testing-handoff-reporting"
domainId: "foundation"
moduleId: "foundation-f07"
slug: "testing-handoff-reporting"
title: "Tổng hợp và bàn giao kết quả kiểm thử"
locale: "vi"
version: 1
---

## Phạm vi đi trước con số

Ghi Run ID, bản chạy, phiên bản yêu cầu/ca và tập ca dự định trước khi đếm. Một bộ lọc chỉ cho biết các dòng đang hiện; nó không quyết định phạm vi báo cáo. Trong quy ước bài này, **Pass** và **Fail** là ca đã thử và có kết quả; **Blocked** là chưa chạy vì điều kiện chưa đủ, còn **Not Run** là ca dự định nhưng chưa thực hiện.

**Ví dụ tham chiếu, Project C:** Teaching A dự định chạy C-TC01–08, với 5 Pass, 1 Fail, 1 Blocked và 1 Not Run. Đây là số liệu được cung cấp, không phải của người đọc. Teaching B có phạm vi kiểm lại riêng: xác nhận C-TC04 và hồi quy đã chọn C-TC03/05. Kết quả B lấy ở Run B chứ không cộng vào số liệu của A.

| Câu hỏi về Teaching A               | Cách tính từ mẫu                   |
| ----------------------------------- | ---------------------------------- |
| Đã chạy bao nhiêu ca dự định?       | (5 Pass + 1 Fail) / 8 = 6/8 = 75%. |
| Trong số đã chạy, bao nhiêu ca đạt? | 5/6 ≈ 83,3%.                       |
| Trong số dự định, bao nhiêu ca đạt? | 5/8 = 62,5%.                       |

Mẫu số khác trả lời câu hỏi khác. Không có ca đã chạy thì chưa có tỷ lệ đạt trong số đã chạy. **Test Coverage** (mức độ bao phủ theo tiêu chí đã chọn) khác với các tỷ lệ này; muốn nói về bao phủ phải chỉ ra các mục cần kiểm và mục nào được kiểm.

## Một bàn giao dùng được

Dưới đây là bản bàn giao mẫu, đủ để lần từ báo lỗi về hai lượt. Cả hai dùng C-ST01 r2, ca C-TC04 v1 và bộ C-TEACHING-01 đã đặt lại. Đầu vào là `learner01@example.test` chưa có, 60 tuổi và đã đồng ý.

- **Teaching A:** C-BUG01 dẫn về C-R-A04 và ảnh C-E-A04: biểu mẫu từ chối vì tuổi không hợp lệ, dù C03 cho phép tuổi 60. Trong phạm vi tham chiếu C-TC01–08, đã chạy 6/8, đạt 5/6 ca đã chạy. C-TC07 thiếu dữ liệu trùng; C-TC08 chưa thử.
- **Teaching B:** C-R-B04 và ảnh C-E-B04 ghi biểu mẫu chấp nhận C-TC04 khi kiểm lại. Hai ca hồi quy C-TC03 (18 tuổi) và C-TC05 (61 tuổi) lần lượt được chấp nhận và từ chối, khớp mong đợi. Phạm vi B không bao gồm C-TC07/08.

Các mã là mã của ví dụ. Số đếm mẫu của A và lời chép từ bản xem thử là hai nguồn khác nhau. Không gộp hai bản hay sửa dòng Fail đã ghi trên A.

Khi lập bản của mình, điền số và mã bằng chứng có thật trong workbook. Giao việc theo phần còn thiếu: người phụ trách dữ liệu chuẩn bị bộ mẫu, tester chạy ca còn bỏ ngỏ và hồi quy cần thiết, nhóm phụ trách lỗi xem bằng chứng xác nhận để quyết định trạng thái. Người có thẩm quyền theo quy trình quyết định phát hành. Lưu bản riêng, mở lại và lần từ dòng tóm tắt đến Run và bằng chứng để kiểm tra mã liên kết.

## Đọc thêm

- [ISTQB CTFL v4.0.1: Theo dõi, kiểm soát và báo cáo kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
- [Google Sheets: Sắp xếp và lọc dữ liệu](https://support.google.com/docs/answer/3540681)
