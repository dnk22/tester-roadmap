# Core testing vocabulary

<!-- docs-graph -->
```json
{"id":"VOCAB-CORE-TESTING","kind":"standard","related":["LEARNING-VOCABULARY"]}
```
<!-- /docs-graph -->

Use [Vocabulary lifecycle](README.md) and LANG-03. Glosses are editorial starting points, not fixed learner copy; verify scope and context against taught material.

| Preferred term | Accessible Vietnamese gloss | Distinction / usage |
| --- | --- | --- |
| Test Case | Mô tả cách kiểm thử một tình huống, gồm dữ liệu và kết quả mong đợi | Không dùng “ca” nếu thiếu rõ nghĩa; phân biệt Test Condition. |
| Test Basis | Thông tin làm căn cứ để xác định cần kiểm thử những gì | Không chỉ tài liệu yêu cầu. |
| Test Object | Đối tượng đang được kiểm thử | Không đồng nhất với căn cứ hay toàn bộ hệ thống. |
| Test Condition | Khía cạnh hoặc điều kiện cần kiểm thử | Chưa phải cách thực hiện một Test Case cụ thể. |
| Test Data | Dữ liệu dùng để kiểm thử | Không phải mọi dữ liệu hệ thống đều là Test Data. |
| Expected Result | Kết quả mong đợi theo căn cứ hoặc quy tắc | Phân biệt Actual Result. |
| Actual Result | Kết quả quan sát được khi thực hiện kiểm thử | Không suy ra từ thiết kế hoặc mô phỏng chưa chạy. |
| Test Oracle | Căn cứ để xác định kết quả mong đợi hoặc đánh giá kết quả thực tế | Có thể là quy tắc, mô hình hoặc nguồn thích hợp; không đồng nhất với Test Basis. |
| Test Coverage | Cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét | Nêu tiêu chí, mẫu số, mục đã phủ và trạng thái dự kiến/thực tế. |
| Test Suite | Bộ các Test Case được tổ chức để kiểm thử | Không đồng nhất với assessment UI hay Test Run. |
| Traceability | Khả năng lần theo mối liên hệ giữa các sản phẩm công việc | Nêu rõ liên kết và chiều truy vết. |
| Error | Sai sót của con người | Phân biệt defect và failure. |
| Defect | Khiếm khuyết trong sản phẩm công việc | Không khẳng định nguyên nhân chỉ dựa vào hiện tượng. |
| Failure | Biểu hiện hệ thống không hoạt động như mong đợi khi thực thi | Không đồng nhất với lỗi trong mã. |
| Root Cause | Nguyên nhân gốc dẫn tới vấn đề | Cần bằng chứng, không chỉ suy đoán. |
| Severity | Mức độ ảnh hưởng của vấn đề đối với người dùng hoặc hệ thống | Nêu phạm vi và điều kiện ảnh hưởng; không tự quyết định thứ tự xử lý. |
| Priority | Mức ưu tiên xử lý trong bối cảnh hiện tại | Dùng cả cho mục công việc, không chỉ vấn đề; có thể thay đổi theo thời điểm sử dụng, người bị ảnh hưởng hoặc cách làm tạm thời. Khác Severity. |
| Confirmation Testing | Kiểm thử để xác nhận lỗi đã được sửa | Khác Regression Testing. |
| Regression Testing | Kiểm thử để phát hiện tác động ngoài ý muốn của thay đổi | Không chỉ kiểm lại lỗi ban đầu. |
| Testware | Các sản phẩm công việc được tạo hoặc sử dụng trong kiểm thử | Nêu ví dụ theo ngữ cảnh. |
| QA (Quality Assurance) | Hoạt động hướng tới bảo đảm chất lượng thông qua quy trình | Không đồng nhất với người thực hiện test. |
| QC (Quality Control) | Hoạt động kiểm soát chất lượng của sản phẩm | Không dùng thay cho QA trong mọi ngữ cảnh. |
| Verification | Kiểm tra sự phù hợp với yêu cầu hoặc đặc tả đã xác định | Phân biệt Validation. |
| Validation | Kiểm tra sản phẩm có đáp ứng nhu cầu sử dụng dự kiến không | Phân biệt Verification. |
