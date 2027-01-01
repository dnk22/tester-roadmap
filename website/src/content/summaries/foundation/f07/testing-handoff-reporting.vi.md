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

Giữ dòng C-TC04 bị từ chối ở tuổi 60 trên A và liên kết C-BUG01 với Run, ca và bằng chứng của lần phát hiện. Nếu B đã xác nhận đạt, dẫn thêm tới Run B và điều kiện của ca xác nhận. Không dùng một kết quả B để nói các ca còn lại đều đạt hoặc thay đổi điều đã thấy trên A.

Trong ví dụ tham chiếu, C-TC07 bị chặn vì thiếu dữ liệu trùng trong Run của A, còn C-TC08 chưa được chạy. Một lời bàn giao phù hợp:

> A đã chạy 6/8; 5/6 ca đã chạy đạt. C-BUG01 nối tới lần từ chối ở C-TC04 trên A. Xem riêng Run B để biết kết quả xác nhận và hồi quy. C-TC07 thiếu dữ liệu ở A, C-TC08 chưa được thử; không gộp hai bản hoặc suy ra hai ca đó đã được kiểm lại.

Khi lập bản của mình, điền số và mã bằng chứng có thật trong workbook. Giao việc theo phần còn thiếu: người phụ trách dữ liệu chuẩn bị bộ mẫu, tester chạy ca còn bỏ ngỏ và hồi quy cần thiết, nhóm phụ trách lỗi xem bằng chứng xác nhận để quyết định trạng thái. Người có thẩm quyền theo quy trình quyết định phát hành. Lưu bản riêng, mở lại và lần từ dòng tóm tắt đến Run và bằng chứng để kiểm tra mã liên kết.

## Đọc thêm

- [ISTQB CTFL v4.0.1: Theo dõi, kiểm soát và báo cáo kiểm thử](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)
- [Google Sheets: Sắp xếp và lọc dữ liệu](https://support.google.com/docs/answer/3540681)
