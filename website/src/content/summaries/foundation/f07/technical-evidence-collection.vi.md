---
lessonId: "foundation-f07-technical-evidence-collection"
domainId: "foundation"
moduleId: "foundation-f07"
slug: "technical-evidence-collection"
title: "Thu thập bằng chứng kỹ thuật"
locale: "vi"
version: 1
---

## Chọn bằng chứng cho đúng thao tác

Ảnh chụp ghi lại điều người dùng nhìn thấy. **DevTools** (bộ công cụ trong trình duyệt) cho xem thêm hai nguồn: **Network** ghi các yêu cầu và phản hồi; **Console** hiện thông báo của trang đang kiểm tra. Cùng mốc giờ không chứng minh hai bản ghi thuộc cùng thao tác. Tìm dấu hiệu nối như mã yêu cầu hoặc mã ca, bản chạy và thao tác nhìn thấy trong cùng ngữ cảnh.

### Ví dụ: Project C trên Teaching A

Project C là biểu mẫu đăng ký giả lập, xử lý đầu vào trên trình duyệt. Ca C-TC04 dùng email hợp lệ chưa có trong bộ dữ liệu, tuổi 60 và đã đồng ý. C03 chấp nhận tuổi nguyên từ 18 đến 60, tính cả hai đầu. Hai bản ghi dưới đây được chép từ một lần thử qua đường dẫn web, không phải kết quả bạn vừa quan sát. **GET** là cách trình duyệt yêu cầu lấy tài nguyên; **Request** là yêu cầu gửi đi và **Response** là phản hồi nhận được.

- **C-E-N01 · Lúc mở trang:** Network ghi `GET` tới `/_astro/project-c-teaching-fixture.B4A_Tx-j.json`, trạng thái 200; trường `id` trong JSON là `C-TEACHING-01`. Phần mã trong tên tệp có thể khác trên bản xem thử khác.
- **C-E-A04 · Lúc thử C-TC04:** Trên Teaching A / C-ST01 r2, bộ C-TEACHING-01, nhập `learner01@example.test`, 60 tuổi và đã đồng ý. Ảnh ghi “Không chấp nhận: giá trị tuổi không hợp lệ.”

Ngay cả khi GET tải tệp mẫu thành công, nó không phải lần gửi biểu mẫu và không giải thích việc C-TC04 bị từ chối. Một ví dụ HTTP về đăng ký chỉ là mô phỏng nếu không có trao đổi thật. Tách bằng chứng trực tiếp, dữ liệu ví dụ và điều suy ra.

## Thu và ghi lại

1. Xác minh bản và dữ liệu, đặt lại nếu cần, thực hiện ca và chụp đúng vùng có triệu chứng. Giữ Run ID, ca, bản, mã dữ liệu, thao tác, thời điểm và mã ảnh. Ảnh thiếu một phần bối cảnh có thể đi cùng dòng Test Run để giữ mối liên hệ.
2. Trên máy tính, mở đường dẫn biểu mẫu trong Chrome. Mở Network, kiểm tra đang ghi rồi tải lại. Chọn đúng dòng GET của tệp mẫu, đọc phương thức, đường dẫn, trạng thái và phần phản hồi liên quan. Kiểm tra cache; nếu cần quan sát lần tải mới, bật **Disable cache** khi DevTools đang mở rồi tải lại và ghi điều thực sự thấy. Ghi thông báo liên quan trong Console nếu có, không tự điền lỗi.
3. Lập hai dòng **Evidence Log** (sổ bằng chứng), mỗi dòng có mã và thao tác riêng. Chỉ giữ thông tin cần để đối chiếu. Loại giá trị xác thực, dữ liệu cá nhân và nội dung ngoài phạm vi; ghi đã lược bỏ phần nào nếu việc đó có ích cho người nhận.

Một dòng chia sẻ có thể giữ mã yêu cầu, phương thức/đường dẫn, trạng thái và một mã lỗi cần thiết, nhưng bỏ giá trị Authorization. “Yêu cầu này trả 503 cùng lúc trang báo thất bại” có thể là quan sát phù hợp khi hai bản ghi liên kết được. “Máy chủ hỏng vì cơ sở dữ liệu” cần thêm bằng chứng. Bước tiếp theo có thể là tái hiện trong môi trường được phép và nhờ người phụ trách đối chiếu nhật ký theo mã yêu cầu.

Nếu dùng điện thoại hoặc không có DevTools, hãy đọc C-E-N01 và C-E-A04 rồi ghi hai dòng với nguồn “bản ghi được cung cấp”. Đọc mẫu hoặc mở `file://` không phải một lần quan sát trao đổi HTTP.

## Đọc thêm

- [Chrome DevTools: Network và bộ nhớ đệm](https://developer.chrome.com/docs/devtools/network/reference/)
- [Chrome DevTools: xem thông báo Console](https://developer.chrome.com/docs/devtools/console/reference)
