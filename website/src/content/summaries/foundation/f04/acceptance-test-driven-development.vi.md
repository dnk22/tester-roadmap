---
lessonId: "foundation-f04-acceptance-test-driven-development"
domainId: "foundation"
moduleId: "foundation-f04"
slug: "acceptance-test-driven-development"
title: "Phát triển hướng kiểm thử chấp nhận (ATDD)"
locale: "vi"
version: 1
---

ATDD là cách nhóm **thống nhất các phép kiểm chấp nhận trước khi triển khai** để người phát triển và người kiểm thử cùng hiểu kết quả cần đạt. Acceptance Criteria (AC: những điều story cần đáp ứng để được chấp nhận) nói điều gì là đúng. Test Case (mô tả cách kiểm một tình huống với dữ liệu, thao tác và kết quả mong đợi) biến một phần tiêu chí thành phép kiểm cụ thể.

**Trước triển khai:** nhóm đọc bản nháp story. Tiếp đến, nghiệp vụ, phát triển và kiểm thử cùng làm rõ trong specification workshop (buổi trao đổi để làm rõ đặc tả). Nếu chưa thống nhất, nhóm hỏi lại. Khi đã rõ, nhóm chốt tiêu chí rồi thiết kế phép kiểm có dữ liệu và điều quan sát được.

**Sau khi có phần mềm:** nhóm chạy bằng tay hoặc tự động, sau đó ghi điều nhìn thấy và đối chiếu với kỳ vọng. Dựa trên bằng chứng đó, người có thẩm quyền cân nhắc chấp nhận. Test-first không bắt buộc tự động hóa và không có nghĩa thiết kế xong là đạt. Phát hành là quyết định riêng.

## Phí giao hàng: tiêu chí và dữ liệu test

Ví dụ cửa hàng giả lập, không đặt đơn thật. **AC-PHI:** khách là thành viên **hoặc** có tiền hàng từ 500.000 đồng trở lên được miễn phí; trường hợp còn lại có phí 30.000 đồng. Tiền hàng theo từng nghìn đồng không âm; bốn tổ hợp điều kiện của bảng B02 đều có thể xảy ra. **AC-XEM:** thấy phí ở màn hình xem lại trước xác nhận. **AC-MIEN:** khi miễn, tiền hàng cộng phí không tăng; ví dụ có số tiền để đối chiếu riêng và không có khoản cộng/trừ khác.

**AC-TG** chỉ áp dụng cho B05-T, bộ điều kiện giả lập riêng: giỏ không phải thành viên 499.000 đồng, chưa mở xem lại, chưa xác nhận; dữ liệu đã chuẩn bị, môi trường, phiên và trình duyệt tham chiếu cố định, không tạo thêm tải. Từ lúc mở màn hình xem lại tới lúc phí nhìn thấy được không quá **2.000 ms (2 giây)**, kể cả đúng 2 giây. Không áp mốc đó cho mọi khách, giỏ hay môi trường.

Với mỗi phép kiểm chức năng, chuẩn bị giỏ mẫu hợp lệ, chưa mở xem lại và chưa xác nhận. Mở xem lại, không xác nhận, đọc phí và đối chiếu. Đây đều là **Expected Result (kết quả mong đợi)**, chưa phải dữ liệu quan sát thực tế.

| Test đã thiết kế                             | Điều cần kiểm                                                              | Kết quả mong đợi                                                            |
| -------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **C1 · Thành viên, 499.000 đồng**            | Miễn nhờ thành viên; đọc phí và đối chiếu tiền hàng cộng phí.              | Phí 0 đồng; tiền hàng cộng phí vẫn 499.000 đồng. R2, AC-PHI/AC-XEM/AC-MIEN. |
| **C2 · Không phải thành viên, 499.000 đồng** | Hành vi có phí, không phải dữ liệu sai.                                    | Phí 30.000 đồng. R4, AC-PHI/AC-XEM.                                         |
| **C3 · Không phải thành viên, 500.000 đồng** | Phép kiểm đúng ngưỡng, không có quyền thành viên để che điều kiện số tiền. | Phí 0 đồng. R3, AC-PHI/AC-XEM.                                              |
| **C5 · Thành viên, 501.000 đồng**            | Chỉ bổ sung khi cần hàng cả hai điều kiện miễn đều đúng trong bảng đầy đủ. | Phí 0 đồng. R1, AC-PHI/AC-XEM; không tự thêm phép kiểm không cộng phí.      |

C1 và C2 đổi loại khách nhưng giữ tiền hàng để so cơ chế thành viên. C2 và C3 giữ loại khách và đi qua ngưỡng. Chỉ thấy phí 0 đồng không chứng minh khoản tiền hàng cộng phí giữ nguyên; C1 kiểm riêng phần đó.

**C4 · Kiểm thời gian chứ không kiểm số tiền.** Chuẩn bị đúng B05-T. Ghi mốc mở màn hình xem lại và mốc phí thực sự xuất hiện, đọc được trên màn hình đó. Dùng cùng một đồng hồ hoặc cùng một bản ghi thời gian cho cả hai mốc. Lấy mốc sau trừ mốc trước, so với giới hạn của AC-TG. Giả sử hiệu là 1.999 ms hoặc 2.000 ms thì đáp ứng tiêu chí; 2.001 ms thì không. Đó là ví dụ tính, không phải số đo. Không dùng thời điểm trang tải xong hay máy chủ phản hồi thay cho thời điểm người mua thấy phí.

Nếu có bằng chứng rằng phí chưa hiện sau giới hạn, ghi rõ điều quan sát; nếu không chạy hoặc bản ghi không đủ thì chưa thể đánh giá.

## Đếm theo mục tiêu và giữ căn cứ rõ ràng

| Tiêu chí                     | Ban đầu thiết kế C1–C3                   | Sau khi thiết kế thêm C4                                      |
| ---------------------------- | ---------------------------------------- | ------------------------------------------------------------- |
| AC-PHI · Phí đúng            | C1/R2: 0; C2/R4: 30.000; C3/R3: 0 đồng.  | Không đổi; C4 không đối chiếu số tiền.                        |
| AC-XEM · Thấy trước xác nhận | C1–C3: tại màn hình xem lại.             | Không đổi các phép kiểm chức năng.                            |
| AC-MIEN · Không cộng phí     | C1: tiền hàng cộng phí vẫn 499.000 đồng. | Không đổi.                                                    |
| AC-TG · Thời gian B05-T      | Chưa có phép kiểm.                       | C4: từ lúc mở xem lại đến lúc phí nhìn thấy được, ≤ 2.000 ms. |

Test Coverage (cho biết bộ test bao phủ bao nhiêu mục theo tiêu chí đang đếm) ở đây là **dự kiến**. Cần phân biệt ba cách đếm:

- **Theo Acceptance Criteria:** thêm C4 làm số AC có phép kiểm từ 3/4 lên 4/4.
- **Theo hàng chức năng B02 đầy đủ:** C1–C3 liên kết với 3/4 hàng. Thêm C4 không làm số hàng tăng. Chỉ khi thêm C5 để kiểm R1, bộ thiết kế mới có 4/4 hàng chức năng.
- **Theo hàng chức năng B02 rút gọn:** gộp thành viên bất kể tiền hàng, giữ hai hàng riêng cho khách không phải thành viên đạt hoặc không đạt ngưỡng. Nếu chọn mô hình này, C1–C3 có 3/3 hàng; thêm C4 hoặc C5 vẫn là 3/3.

Không bỏ C2 chỉ vì C4 dùng cùng giỏ: phí có thể hiện nhanh nhưng sai số tiền. Bỏ C2 làm mất phép kiểm chức năng R4, dù các AC vẫn có thể đều được nối với test khác.

Một giá trị khác không luôn tăng số hàng: giỏ 503.000 đồng của khách không phải thành viên vẫn là R3, mong thấy phí 0 đồng trên màn hình xem lại trước xác nhận.

**Hỏi trước khi đoán.** Nếu chưa thống nhất cần làm gì khi không lấy được phí, hỏi nhóm: màn hình cần hiện gì và khách có được xác nhận khi chưa biết phí không? Mốc thời gian của B05-T không trả lời những câu đó.

Mọi Test Case ở đây đều chưa chạy. Bằng chứng thực tế phải gắn với đúng phần mềm, dữ liệu, môi trường và quan sát; số phép kiểm thiết kế không phải kết quả chấp nhận hay phát hành.

**Đọc thêm**

- [ISTQB CTFL Syllabus v4.0.1, §4.5.3, tr. 46: Acceptance Test-Driven Development](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=46).
- [ISTQB CTFL Syllabus v4.0.1, §2.1.3, tr. 26: Test-first Approaches](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=26).
