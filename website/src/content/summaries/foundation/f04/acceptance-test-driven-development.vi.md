---
lessonId: "foundation-f04-acceptance-test-driven-development"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "acceptance-test-driven-development"
title: "Phát triển hướng kiểm thử chấp nhận (ATDD)"
locale: "vi"
version: 1
---

Acceptance Test-Driven Development (ATDD, cả nhóm thống nhất cách kiểm tính năng trước khi lập trình để hiểu phần mềm cần đáp ứng gì) giúp nhóm phát hiện cách hiểu khác nhau từ sớm. Acceptance Criteria (AC, những hành vi tính năng phải đáp ứng để được chấp nhận) nêu điều cần đạt. Test Case (mô tả cách kiểm một tình huống, gồm dữ liệu, thao tác và kết quả mong đợi) nêu cách kiểm điều đó.

**Trước khi lập trình:** nghiệp vụ, phát triển và kiểm thử cùng làm rõ bản nháp User Story (điều người dùng cần và lý do) trong specification workshop (buổi làm rõ đặc tả). Nhóm hỏi lại nếu cần, rồi dùng tiêu chí đã chốt để thiết kế Test Case.

**Khi có phần mềm:** nhóm chạy test bằng tay hoặc tự động, ghi điều thực sự quan sát được rồi đối chiếu với kết quả mong đợi. Người có thẩm quyền dùng bằng chứng để cân nhắc chấp nhận. Thiết kế test trước không bắt buộc tự động hóa và không phải bằng chứng phần mềm đã đạt. Phát hành là quyết định riêng.

## Phí giao hàng: tiêu chí và dữ liệu test

Ví dụ dùng cửa hàng giả lập, không đặt đơn thật. **AC-PHI:** khách là thành viên **hoặc** có tiền hàng từ 500.000 đồng trở lên được miễn phí; trường hợp còn lại có phí 30.000 đồng. Tiền hàng là số không âm theo từng nghìn đồng; cả bốn tổ hợp điều kiện B02 đều có thể xảy ra. **AC-XEM:** thấy phí ở màn hình xem lại trước xác nhận. **AC-MIEN:** khi miễn, tiền hàng cộng phí không tăng; ví dụ có số tiền để đối chiếu riêng và không có khoản cộng/trừ khác.

**AC-TG** chỉ áp dụng cho B05-T, bộ điều kiện giả lập riêng: khách không phải thành viên có giỏ hợp lệ 499.000 đồng; chưa mở màn hình xem lại và chưa xác nhận đơn. Dùng dữ liệu đã chuẩn bị, giữ nguyên môi trường, phiên và cấu hình trình duyệt tham chiếu, không tạo thêm tải. Từ lúc mở màn hình xem lại tới lúc phí nhìn thấy được không quá **2.000 ms (2 giây)**, kể cả đúng 2 giây. Không áp mốc đó cho mọi khách, giỏ hay môi trường.

Với mỗi Test Case chức năng, Precondition (điều kiện cần chuẩn bị trước khi chạy test) là giỏ hợp lệ, chưa mở màn hình xem lại và chưa xác nhận đơn. Mở màn hình xem lại và đọc phí, không xác nhận. Bảng ghi Expected Result (điều cần thấy nếu phần mềm làm đúng). Chưa chạy test.

| Test đã thiết kế                             | Điều cần kiểm                                                   | Kết quả mong đợi                                                            |
| -------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **C1 · Thành viên, 499.000 đồng**            | Miễn nhờ thành viên; đọc phí và đối chiếu tiền hàng cộng phí.   | Phí 0 đồng; tiền hàng cộng phí vẫn 499.000 đồng. R2, AC-PHI/AC-XEM/AC-MIEN. |
| **C2 · Không phải thành viên, 499.000 đồng** | Hành vi có phí, không phải dữ liệu sai.                         | Phí 30.000 đồng. R4, AC-PHI/AC-XEM.                                         |
| **C3 · Không phải thành viên, 500.000 đồng** | Kiểm đúng mốc miễn phí với khách không phải thành viên.         | Phí 0 đồng. R3, AC-PHI/AC-XEM.                                              |
| **C5 · Thành viên, 501.000 đồng**            | Bổ sung khi cần kiểm quy tắc mà cả hai điều kiện miễn đều đúng. | Phí 0 đồng. R1, AC-PHI/AC-XEM; không kiểm việc không cộng phí.              |

So C1 với C2 để thấy ảnh hưởng của quyền thành viên khi tiền hàng không đổi. So C2 với C3 để kiểm mốc miễn phí khi loại khách không đổi. C1 kiểm riêng khoản tiền hàng cộng phí, vì phí hiển thị 0 đồng chưa chứng minh khoản đó giữ nguyên.

**C4 · Kiểm thời gian chứ không kiểm số tiền.** Chuẩn bị đúng B05-T. Ghi mốc mở màn hình xem lại và mốc phí thực sự xuất hiện, đọc được trên màn hình đó. Dùng cùng một đồng hồ hoặc cùng một bản ghi thời gian cho cả hai mốc. Lấy mốc sau trừ mốc trước, so với giới hạn của AC-TG. Giả sử hiệu là 1.999 ms hoặc 2.000 ms thì đáp ứng tiêu chí; 2.001 ms thì không. Đó là ví dụ tính, không phải số đo. Không dùng thời điểm trang tải xong hay máy chủ phản hồi thay cho thời điểm người mua thấy phí.

Nếu có bằng chứng đáng tin rằng đã quá giới hạn mà phí vẫn chưa hiện, ghi đúng điều quan sát, không tự đặt mốc kết thúc. Nếu chưa chạy hoặc thiếu bằng chứng thì chưa thể kết luận đạt hay không đạt.

## Đếm theo mục tiêu và giữ căn cứ rõ ràng

| Tiêu chí                     | Ban đầu thiết kế C1–C3                   | Sau khi thiết kế thêm C4                                      |
| ---------------------------- | ---------------------------------------- | ------------------------------------------------------------- |
| AC-PHI · Phí đúng            | C1/R2: 0; C2/R4: 30.000; C3/R3: 0 đồng.  | Không đổi; C4 không đối chiếu số tiền.                        |
| AC-XEM · Thấy trước xác nhận | C1–C3: tại màn hình xem lại.             | Không đổi các phép kiểm chức năng.                            |
| AC-MIEN · Không cộng phí     | C1: tiền hàng cộng phí vẫn 499.000 đồng. | Không đổi.                                                    |
| AC-TG · Thời gian B05-T      | Chưa có phép kiểm.                       | C4: từ lúc mở xem lại đến lúc phí nhìn thấy được, ≤ 2.000 ms. |

Test Coverage (cho biết bộ test đã bao phủ bao nhiêu mục cần kiểm thử theo tiêu chí đang xét) ở đây là **theo thiết kế**, chưa phải số liệu khi chạy. Cần phân biệt ba cách đếm:

- **Theo Acceptance Criteria:** thêm C4 làm số tiêu chí có Test Case tăng từ 3/4 lên 4/4.
- **Theo quy tắc chức năng trong bảng B02 đầy đủ:** C1–C3 kiểm 3/4 quy tắc theo thiết kế. Thêm C4 không bao phủ thêm quy tắc nào. Chỉ khi thêm C5 để kiểm R1, bộ thiết kế mới có 4/4 quy tắc chức năng.
- **Theo quy tắc chức năng trong bảng B02 rút gọn:** gộp thành viên bất kể tiền hàng, giữ hai quy tắc riêng cho khách không phải thành viên đạt hoặc không đạt ngưỡng. Nếu chọn mô hình này, C1–C3 có 3/3 quy tắc; thêm C4 hoặc C5 vẫn là 3/3.

Không bỏ C2 chỉ vì C4 dùng cùng giỏ: phí có thể hiện nhanh nhưng sai số tiền. Bỏ C2 làm mất Test Case kiểm phí cho R4, dù C1, C3 và C4 vẫn kiểm được cả bốn Acceptance Criteria theo thiết kế.

Thêm một giá trị không nhất thiết bao phủ thêm một quy tắc: giỏ 503.000 đồng của khách không phải thành viên vẫn là R3, mong thấy phí 0 đồng trên màn hình xem lại trước xác nhận.

**Hỏi trước khi đoán.** Nếu chưa thống nhất cần làm gì khi không lấy được phí, hỏi nhóm: màn hình cần hiện gì và khách có được xác nhận khi chưa biết phí không? Mốc thời gian của B05-T không trả lời những câu đó.

Mọi Test Case ở đây đều chưa chạy. Actual Result (điều thực sự quan sát được khi chạy) phải gắn với phiên bản phần mềm, môi trường và dữ liệu đã dùng. Số Test Case đã thiết kế không phải bằng chứng để kết luận chấp nhận hay phát hành.

**Đọc thêm**

- [ISTQB CTFL Syllabus v4.0.1, §4.5.3, tr. 46: Acceptance Test-Driven Development](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=46).
- [ISTQB CTFL Syllabus v4.0.1, §2.1.3, tr. 26: Test-first Approaches](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=26).
