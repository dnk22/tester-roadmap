---
lessonId: "foundation-f02-confirmation-regression-smoke-sanity"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "confirmation-regression-smoke-sanity"
title: "Kiểm thử khi phần mềm thay đổi"
locale: "vi"
version: 1
---

## Lỗi cũ và hành vi cần giữ là hai câu hỏi

**Xác nhận (confirmation testing, retest)** kiểm lỗi gốc đã được sửa chưa. Dùng điều kiện từng làm lộ lỗi hoặc phép kiểm có căn cứ cho cùng lỗi. **Hồi quy (regression testing)** kiểm một thay đổi có làm hỏng hành vi lẽ ra vẫn đúng không, trong vùng sửa hoặc vùng phụ thuộc. Thêm tính năng, cải tiến hay đổi môi trường cũng có thể cần hồi quy, không nhất thiết phải có bản sửa lỗi. Hai mục đích có thể cùng xuất hiện ở các cấp độ phù hợp.

Cổng kho giả lập quy định mã là chuỗi sáu ký tự số, nên **004182** không phải **4182**. Với lỗi GH62, ca nhận hàng PK61 được đưa về Ready trước mỗi lượt, nhập 004182. Mong đợi chuyển sang **Picked up** (đã nhận) và ghi đúng một mục. Q12 báo mã không hợp lệ và vẫn Ready; Q13 chuyển sang Picked up và ghi đúng một mục. Đây là kết quả mô phỏng xác nhận đường tái hiện PK61, không phải bằng chứng mọi luồng đều đúng.

## Chọn phạm vi theo đường ảnh hưởng

**Nhận hàng và trả hàng cùng dùng bộ kiểm tra hình thức mã sáu ký tự.** Hai luồng có điều kiện nghiệp vụ và kết quả cuối khác nhau. Kết quả nhận hàng không thay được lượt trả. Việc dùng chung chỉ ra nơi đáng thử, không chứng minh đã xảy ra lỗi hoặc đã tìm được nguyên nhân.

| Ca trên Q13                              | Kỳ vọng và dữ liệu mô phỏng                                                                                                       |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| PK62, nhận với 827391                    | Theo yêu cầu và quan sát đều đã nhận, đúng một mục; một đường hợp lệ cũ vẫn làm việc                                              |
| RT25, trả đủ điều kiện với 638507        | Mong đăng ký trả và một nhãn nháp. Thấy báo mã không hợp lệ, vẫn đủ điều kiện trả, không có nhãn; chưa có kết quả Q12 tương đương |
| PK63, nhập 4182 cho bản ghi có mã 004182 | Mong từ chối, vẫn Ready, không sinh mục; chưa chạy                                                                                |

RT25 **không đạt theo yêu cầu trên Q13 và nghi hồi quy**. Cần một Q12 thực sự đạt với quy tắc, dữ liệu và môi trường so sánh được mới có bằng chứng về suy giảm ở đường này. Phép so sánh vẫn chưa chứng minh nguyên nhân. Ưu tiên theo phụ thuộc, khả năng và mức độ ảnh hưởng, tầm quan trọng của nghiệp vụ và điều kiện thử. Chạy cả bộ cũ không tự lấp ca còn thiếu; tự động hóa ca ổn định không thay cho chọn phạm vi. Ghi phần hoãn, rủi ro và điều kiện kiểm tiếp.

## Hai cách dùng kiểm nhanh

- **Smoke:** hỏi bản dựng và đường chính đã đủ sẵn sàng để kiểm sâu chưa. Ví dụ: đăng nhập, mở hàng đợi, xác nhận có bản ghi Ready. Nếu thiếu bản ghi, chuẩn bị dữ liệu trước: đăng nhập được chưa nói gì về lượt nhập mã.
- **Sanity:** thường kiểm nhanh vùng vừa đổi và phần liền kề. Ví dụ: PK61 xác nhận lỗi gốc và PK62 kiểm hồi quy luồng nhận thông thường. RT25 và PK63 không nằm trong gói nhanh này nhưng vẫn có lý do để kiểm.

Tên hai nhóm có thể chồng lấp hoặc thay đổi theo đội. Hai gói ở đây là đề xuất, không có kết quả chạy gói. Hỏi gói gồm ca nào và dùng để quyết định gì; ngay cả khi gói nhanh đạt, nó không thay kết quả ca xác nhận hay hồi quy nằm ngoài gói.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §2.2.3: xác nhận và hồi quy](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=30)
- [Microsoft Learn: ví dụ dùng smoke test trong một quy trình triển khai](https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/cloud-native/deploy-cloud-native-solutions)
