# Test design vocabulary

<!-- docs-graph -->
```json
{"id":"VOCAB-TEST-DESIGN","kind":"standard","related":["LEARNING-VOCABULARY"]}
```
<!-- /docs-graph -->

Use [Vocabulary lifecycle](README.md) and LANG-03. Glosses are editorial starting points, not fixed learner copy; verify scope and context against taught material.

| Preferred term | Accessible Vietnamese gloss | Distinction / usage |
| --- | --- | --- |
| Test Analysis | Phân tích căn cứ để xác định cần kiểm thử những gì | Phân biệt Test Design. |
| Test Design | Xác định cách kiểm thử các điều kiện đã nhận diện | Dùng [Test Case, Test Basis, Test Oracle, Test Coverage](core-testing.md) theo nguồn chung. |
| Test Technique | Cách có hệ thống để lựa chọn hoặc thiết kế kiểm thử | Không đồng nhất với test level/type. |
| Black-box Testing | Kiểm thử dựa trên hành vi hoặc đặc tả mà không dùng cấu trúc bên trong làm căn cứ kỹ thuật | Không mặc định tester không được xem mã. |
| White-box Testing | Kiểm thử dựa trên cấu trúc bên trong của đối tượng | Nêu tiêu chí cụ thể. |
| Equivalence Partitioning (EP) | Chia miền dữ liệu thành các vùng dự kiến có cách xử lý tương đương | Phủ vùng khác với phủ mọi giá trị. |
| Boundary Value Analysis (BVA) | Chọn giá trị kiểm thử quanh ranh giới giữa các vùng | Nêu chính xác biến, miền, 2-value/3-value và mẫu số áp dụng. |
| Decision Table Testing | Thiết kế kiểm thử từ các tổ hợp điều kiện và hành động mong đợi | Nêu quy tắc đầy đủ, điều kiện không quan trọng và giới hạn gộp. |
| State Transition Testing | Kiểm thử việc chuyển trạng thái khi xảy ra sự kiện | Phân biệt trạng thái, chuyển hợp lệ, và thử chuyển không hợp lệ. |
| Statement Coverage | Cho biết tỷ lệ câu lệnh thực thi đã được chạy theo tiêu chí | Thiết kế dự kiến không phải bằng chứng đã chạy. |
| Branch Coverage | Cho biết tỷ lệ nhánh đã được thực thi theo tiêu chí | Không đồng nhất với Statement Coverage; nêu cấu trúc/mẫu số. |
| Error Guessing | Dựa trên kinh nghiệm để nghĩ ra tình huống dễ xảy ra lỗi | Không phải đoán vô căn cứ hoặc bảo đảm bao phủ. |
| Exploratory Testing | Vừa tìm hiểu, thiết kế và thực hiện kiểm thử để khám phá hành vi | Không đồng nhất với test ngẫu nhiên. |
| Checklist | Danh sách các mục cần kiểm tra | Viết nhất quán khi là thuật ngữ; mỗi mục phải rõ và kiểm tra được, không bắt mọi Checklist là Test Case. |
| Checklist-based Testing | Kiểm thử dựa trên danh sách các mục cần kiểm tra | Phân biệt Checklist với kỹ thuật sử dụng nó. |
| Specification Workshop | Buổi cùng làm rõ đặc tả | Có thể dùng tiếng Việt thường trong prose khi không dạy thuật ngữ. |
| ATDD (Acceptance Test-Driven Development) | Cùng làm rõ kiểm thử chấp nhận trước khi phát triển để định hướng cách xây dựng | Không đồng nhất với chạy test chấp nhận sau phát triển; User Story/Acceptance Criteria do [Software development](software-development.md) sở hữu. |
