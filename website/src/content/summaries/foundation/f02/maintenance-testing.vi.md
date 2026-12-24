---
lessonId: "foundation-f02-maintenance-testing"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "maintenance-testing"
title: "Kiểm thử trong giai đoạn bảo trì"
locale: "vi"
version: 1
---

## Phần đang vận hành có thể đổi mà màn hình vẫn như cũ

**Kiểm thử bảo trì** (_maintenance testing_) là một loại kiểm thử đánh giá tác động của sửa đổi lên hệ đã vận hành hoặc môi trường của hệ. Có thể diễn tập trên bản thử **trước khi triển khai thay đổi bảo trì**. Đây không phải kiểm cho lần đầu đưa sản phẩm vào dùng, cũng không phải cấp độ kiểm thử thứ sáu. Bốn loại ở mục 2.2.2 của giáo trình CTFL không phải toàn bộ danh mục.

| Thay đổi ở hệ đang dùng                         | Điều cần có bằng chứng                                                                                  |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Sửa lỗi hoặc sửa gấp                            | Trường hợp từng sai không còn tái hiện; hành vi phụ thuộc vẫn đúng.                                     |
| Cải tiến, kể cả hiệu năng hoặc khả năng bảo trì | Kỳ vọng mới đạt và việc cần giữ không bị ảnh hưởng, dù không có lỗi cũ.                                 |
| Nâng cấp môi trường hay kết nối                 | Hai đầu còn trao đổi đúng và công việc dùng dữ liệu vẫn cho kết quả đúng, kể cả khi màn hình không đổi. |
| Chuyển dữ liệu                                  | Đúng hồ sơ, trường và quan hệ ở nơi nhận; công việc còn dùng được dữ liệu mới.                          |
| Ngừng hệ hoặc dịch vụ                           | Dữ liệu được giữ theo yêu cầu; người có quyền tra được, và khôi phục được nếu có yêu cầu khôi phục.     |

Một bản sửa có thể cần **kiểm thử xác nhận** với trường hợp từng sai và **kiểm thử hồi quy** ở phần vốn đúng nhưng có thể bị tác động. Cải tiến không nhằm sửa lỗi vẫn cần kiểm, nhưng không có lỗi cũ để xác nhận.

## Từ dấu giao đến kết quả của cổng bán hàng

Trong lượt mô phỏng, bộ mô phỏng thay nhà cung cấp bên ngoài **KoiPay** gửi thông báo vào cổng bán hàng đang vận hành. Tín hiệu thành công đổi tên từ v1 `capture_ok` sang v2 `collection_ok`. Cổng nhận thông báo, đối chiếu mã đơn và số tiền, rồi áp dụng quy tắc của cổng: với thông báo khớp, đơn chuyển sang **Paid (đã thanh toán)** và báo cáo có đúng một mục thanh toán trong vòng **30 giây từ lúc gửi**. Mã sự kiện nhận diện lần phát sinh tín hiệu; gửi lại y hệt giữ cùng mã.

### M701: 180.000 ₫, ban đầu Pending (chờ thanh toán)

| Mong đợi ở giây 30                                   | Quan sát mô phỏng ở giây 30                                                    |
| ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| M701 Paid; báo cáo có đúng 1 mục 180.000 ₫ của M701. | Bộ mô phỏng KoiPay ghi giao được; M701 vẫn Pending; báo cáo có 0 mục của M701. |

Dấu giao là bằng chứng ở đầu gửi, không thay được trạng thái đơn và báo cáo do cổng tạo. Lượt mô phỏng M701 không đạt ở hai đầu ra đó; chưa biết nguyên nhân. Ghi bản thử, dữ liệu dùng, mốc quan sát và phạm vi bằng chứng thay vì suy cả hệ thất bại.

Hai lượt độc lập cần thêm, **đều chưa chạy**:

- **M702:** đơn đã Paid và có 1 mục. Gửi lại cùng mã sự kiện, cùng dữ liệu; mong trạng thái và số mục giữ nguyên, không ghi hay xử lý đơn thêm lần nữa.
- **M672:** khoản v1 đã thanh toán 240.000 ₫, chưa hoàn; thử hoàn 40.000 ₫. Mong 1 khoản hoàn nối đúng giao dịch cũ, trạng thái đã hoàn một phần, số thu ròng **200.000 ₫**. Mở được hồ sơ không thay cho quan sát kết quả hoàn.

## Chọn phạm vi theo tác động, rồi ghi điều chưa biết

Phân tích tác động lần từ chỗ đổi đến nơi dùng kết quả và công việc có thể sai. Có thể làm trước khi quyết định thay đổi; đây là căn cứ chọn lượt, không phải kết quả. Phạm vi dựa trên **rủi ro** (mức nghiêm trọng và khả năng xảy ra), **quy mô hệ** (số phần hoặc công việc phụ thuộc) và **quy mô thay đổi** (vùng phần mềm, dữ liệu hoặc kết nối bị sửa).

Đổi một tên tín hiệu có phạm vi sửa hẹp nhưng cổng dùng nó để xử lý nhiều đơn. Ưu tiên trạng thái, báo cáo, việc giao lại và khả năng hoàn giao dịch cũ trước phần giao diện tách biệt. Nếu chưa có dữ liệu để chạy M672, không dùng M701 làm bằng chứng cho khoản hoàn; báo rõ phần chưa kiểm và cập nhật phạm vi khi biết thêm chỗ phụ thuộc.

## Đối chiếu sau chuyển dữ liệu

Mẫu A11 là Paid, 115.000 ₫; A12 là Refunded (đã hoàn tiền), 74.000 ₫. Ở nơi nhận, tìm theo từng định danh, so trạng thái và số tiền, kiểm thiếu, trùng hoặc sai quan hệ; dùng đủ phần định danh nếu mã lặp giữa các nhóm. Hai dòng và tổng 189.000 ₫ vẫn có thể đúng khi hai trạng thái bị gắn nhầm. Đây là phản ví dụ; lượt chuyển chưa chạy. Nếu quầy và báo cáo dùng cùng dữ liệu, hãy thử đại diện cả công việc ở quầy lẫn một kết quả báo cáo, không chỉ kiểm số lượng dòng.

## Tra cứu sau khi ngừng hệ cũ

Trước khi quyết định ngừng thật, diễn tập vô hiệu dịch vụ cũ rồi để người có quyền tìm, mở AR-22 qua kho lưu và so các trường với mẫu. Nếu kế hoạch yêu cầu khôi phục, khôi phục trong lượt riêng, mở hoặc dùng dữ liệu phục hồi rồi đối chiếu với mẫu. Ghi kết quả riêng: tìm đúng cách mà thiếu hồ sơ là không đạt; chưa thử là chưa chạy. Chưa chạy các lượt AR-22; có tệp lưu chưa chứng minh tra được hay khôi phục được.

## Đọc thêm

- [ISTQB CTFL v4.0.1, mục 2.3, tr. 31](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=31): loại thay đổi, phạm vi và phân tích tác động.
- [ISTQB Glossary: maintenance testing](https://glossary.istqb.org/en_US/term/maintenance-testing): định nghĩa và phân loại thuật ngữ.
