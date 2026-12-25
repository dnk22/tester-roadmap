---
lessonId: "foundation-f02-test-levels"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "test-levels"
title: "Các cấp độ kiểm thử"
locale: "vi"
version: 1
---

Hỏi **đối tượng kiểm thử (test object)** là gì, để biết điều gì, căn cứ ở đâu, và ranh giới hệ thống nằm ở đâu. Đây là cách phân biệt **cấp độ kiểm thử (test level)** đáng tin hơn hỏi ai nhấp chuột hay dùng công cụ nào. Các cấp độ nhóm hoạt động theo đối tượng và mục tiêu kiểm thử; không bắt buộc chạy theo một thứ tự.

## Năm cấp độ trong ví dụ Shop

Shop gồm giỏ hàng, tính tiền, thanh toán/đơn hàng và màn nhận hàng. PayCo là hệ thống đối tác ở **ngoài** Shop. Ranh giới này phân biệt hai cấp của **kiểm thử tích hợp (integration testing)**. Bộ mô phỏng có thể thay PayCo ở một lượt để kiểm cách Shop phản ứng, nhưng không chứng minh hai hệ thống thật tương thích.

Mua 3 chiếc bút giá 22.000 ₫/chiếc, không phí, thuế hay giảm giá: **66.000 ₫**. Các lượt dưới đây là ví dụ giả định độc lập, không phải một chuỗi giao dịch.

1. **Thành phần (component/unit):** đưa riêng số 3 và đơn giá 22.000 ₫ vào phần tính. Căn cứ là quy tắc nhân; mong đợi và quan sát đều **66.000 ₫**. Lượt kiểm có thể phát hiện sai phép tính, không kiểm dữ liệu thật do giỏ hàng truyền. Người phát triển thường chạy, tester góp trường hợp kiểm.
2. **Kiểm thử tích hợp thành phần (component integration testing):** giỏ hàng phải gửi số lượng hiện tại cho phần tính bên trong Shop. Màn có 3, mong đợi gửi 3 và nhận 66.000 ₫. Dấu vết lại **gửi 1, nhận 22.000 ₫**. Tính đúng với 1 vẫn có thể đi cùng sai khác trao đổi. Tester và người phát triển xem hai đầu; chưa biết lỗi trạng thái hay ánh xạ.
3. **Kiểm thử hệ thống (system testing):** theo đặc tả cả luồng Shop, bộ mô phỏng gửi thành công hợp lệ; sau khi xử lý hết việc của lượt, đơn nên **Paid**, với 3/66.000 ₫. Quan sát đúng số/tiền nhưng **Pending**. Có sai khác luồng hoặc trạng thái để đội kiểm thử và phát triển xem xét, không chứng minh PayCo hỏng.
4. **Kiểm thử tích hợp hệ thống (system integration testing):** trong bản ghi giả định, sandbox PayCo gửi thông báo hợp lệ về **P27 / 66.000 VND** sang Shop. Thỏa thuận giao diện mong **Received** (đã tiếp nhận); bản ghi lại có **Rejected** (bị từ chối) từ Shop. Lượt này giúp tester, phát triển và bên dịch vụ/vận hành điều tra tương tác, không chứng minh đã quyết toán hay chỉ ra nguyên nhân.
5. **Kiểm thử chấp nhận (acceptance testing):** với mẫu quầy P27 **khác và độc lập**, đã biết Paid/Ready, nhân viên phải tìm đúng đơn và thấy 3/66.000 ₫ trong luồng quầy, không tra riêng tài chính. Đây là căn cứ nghiệp vụ, khác căn cứ trao đổi với PayCo. Tester chuẩn bị và quan sát, người dùng dự kiến thực hiện nếu phù hợp. **Chưa chạy**; không có kết quả chấp nhận. Callback qua cũng không chứng minh được việc ở quầy.

Cùng nhập mã P27, mở phiếu rồi xem số lượng và số tiền, nhưng có hai lượt đề xuất độc lập: so trường hiển thị với **đặc tả Shop và bản ghi mẫu** là kiểm hệ thống; để nhân viên thực hiện tại quầy thử và xác nhận không cần tra tài chính, theo **tiêu chí công việc đã thống nhất**, là kiểm chấp nhận. Cả hai chưa chạy. Một đường thao tác không tự quyết định cấp độ.

## Hai câu hỏi về chấp nhận

**Xác nhận điều gì?** **User Acceptance Testing (UAT)**, kiểm thử chấp nhận của người dùng: người dùng thực hiện được nhiệm vụ; **Operational Acceptance Testing (OAT)**, kiểm thử chấp nhận vận hành: đội vận hành có thể vận hành và hỗ trợ, chẳng hạn khôi phục bản sao lưu thử; theo hợp đồng: điều khoản đã thỏa thuận; theo quy định: yêu cầu thực sự áp dụng.

**Thử ở môi trường nào?** Alpha và beta đều do vai trò **bên ngoài tổ chức phát triển** thực hiện theo định nghĩa ISTQB. Alpha ở môi trường kiểm thử của bên phát triển; beta ở địa điểm/môi trường ngoài môi trường kiểm thử đó. Cùng nhân viên và cùng tác vụ quầy, thay môi trường có thể đổi alpha thành beta nhưng không đổi mục đích UAT. Không bắt buộc công khai hay theo một thứ tự cố định.

## Đọc thêm

- [ISTQB CTFL v4.0.1, §2.2.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=29): năm cấp độ và các khía cạnh để phân biệt.
- [ISTQB Glossary, các mục alpha/beta](https://api.glossary.istqb.org/storage/help/R0uz58NqLzUz48LVUuyGSF76NFj4LHQazSs0GlNS.pdf#page=6): vai trò bên ngoài và môi trường thử.
- [ISTQB Acceptance Testing Syllabus v1.0, §1.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB-CT-AcT_Syllabus_v1.0_2019.pdf#page=8): mục đích và các hình thức chấp nhận.
