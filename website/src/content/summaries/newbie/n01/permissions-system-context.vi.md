---
lessonId: newbie-n01-permissions-system-context
domainId: newbie
moduleId: newbie-n01
slug: permissions-system-context
title: "Quyền truy cập và môi trường hệ thống"
locale: vi
version: 1
---

## Cùng thấy ảnh, vì sao chỉ một người gửi được?

Hai người cùng thử gửi ảnh lịch vào một phòng trò chuyện. Cả hai đều thấy ảnh trong ô soạn tin. Khi bấm **Gửi**, một người thấy tin mới trong phòng, người kia chỉ nhận được dòng “Không thể gửi”. Nếu bạn nhận báo cáo “Lỗi quyền ảnh”, bạn sẽ hỏi thêm điều gì?

Sau bài này, bạn có thể:

- Chỉ ra ai được làm gì với tệp, với tài nguyên của thiết bị và trong một phòng trò chuyện.
- Phân biệt đăng nhập với quyền thực hiện thao tác, giải thích vì sao cần thử đúng vai trò và chỉ dùng quyền cần thiết.
- Ghi lại hai lần thử để người khác tái hiện được, biết phần nào chưa đạt yêu cầu mà không để lộ dữ liệu riêng.

## Từ ảnh trong ô soạn đến tin trong phòng

**Preview (bản xem trước)** giúp người gửi nhận ra ảnh mình sắp đính kèm. Sau khi gửi, hãy tìm **một tin mới trong đúng phòng**. Hai dấu hiệu này trả lời hai câu hỏi khác nhau.

**Permission (quyền truy cập)** cho phép một chủ thể thực hiện một thao tác trên một tài nguyên cụ thể. Chủ thể có thể là người dùng hoặc chính ứng dụng. Muốn hiểu câu “đã có quyền”, hãy thử điền đủ ba cột:

| Ai hoặc ứng dụng nào?     | Làm gì?         | Với tài nguyên nào?      |
| ------------------------- | --------------- | ------------------------ |
| Người dùng trên máy       | Đọc             | Tệp ảnh gốc              |
| Ứng dụng nhắn tin         | Đọc             | Ảnh được người dùng chọn |
| Thành viên trong ứng dụng | Gửi tin kèm ảnh | Phòng mẫu                |

Đây là ba góc nhìn về quyền, không phải ba bước mà mọi hệ thống đều kiểm theo thứ tự. Trong ví dụ này, khác biệt xuất hiện khi bấm Gửi, nên ta xem quy định của phòng trước.

### Ai được gửi tin vào phòng này?

**Authentication (xác thực)** là kiểm tra danh tính. Khi đăng nhập thành công, ứng dụng đã xác định bạn đang dùng tài khoản nào. **Authorization (phân quyền)** quyết định tài khoản ấy được làm gì với từng đối tượng. Ứng dụng có thể dựa vào **role (vai trò)**, tức nhóm trách nhiệm và quyền gắn với thành viên trong một phòng.

Chẳng hạn, cùng một tài khoản có thể được đăng tin trong phòng của nhóm mình nhưng chỉ được đọc ở phòng thông báo. Danh tính vẫn thế, còn phòng và vai trò trong phòng đã khác. Kể cả khi hai phòng có ô soạn giống nhau, muốn biết kết quả nào mới đúng, bạn vẫn cần quy định của từng phòng.

### Ứng dụng được dùng phần nào của thiết bị?

**Operating system (hệ điều hành, viết tắt là OS)** quản lý việc ứng dụng tiếp cận dữ liệu và chức năng của thiết bị. Ví dụ, ứng dụng có thể cần quyền dùng máy ảnh để chụp trực tiếp. Nếu chỉ đính kèm một ảnh có sẵn, ứng dụng có thể nhờ hệ điều hành cho người dùng chọn ảnh.

Với **Photo Picker (bộ chọn ảnh của hệ thống)** trên Android, người dùng có thể cho ứng dụng đọc riêng mục đã chọn mà không mở quyền đọc cả thư viện. Vì thế, nhìn thấy một ảnh trong ô soạn không chứng minh ứng dụng đọc được mọi ảnh. Cũng đừng suy ra từ tên phiên bản Android rằng ứng dụng nào cũng dùng cùng bộ chọn.

### Đọc tệp, sửa tệp hay tạo tệp mới?

**Read (đọc)** cho phép lấy nội dung để xem. **Write (ghi)** liên quan đến việc lưu thay đổi. Khi sửa bản gốc, phải xét quyền đối với bản gốc và cách ứng dụng lưu. Khi tạo bản sao mới, phải xét cả quyền tạo tệp trong thư mục đích. Mở được nguồn chỉ cho biết thao tác đọc đã thực hiện được trong lần đó.

Ví dụ, một trình soạn thảo không lưu đè được tài liệu ở thư mục mẫu nhưng lại lưu bản sao ở nơi khác. Ta vừa đổi **cách lưu** vừa đổi **nơi lưu**. Nếu muốn so sánh hai đích, hãy dùng cùng lệnh **Lưu bản sao**, cùng tài liệu mẫu, cùng tên mới chưa tồn tại ở cả hai nơi và cùng tài khoản. Chỉ dùng hai thư mục thử được chuẩn bị sẵn cho lần thử này.

- Ở đích chỉ đọc, giả sử yêu cầu là từ chối, giải thích rõ lý do và giữ nguyên bản gốc. Kiểm tra cả thông báo, việc không có tệp mới ở đích và nội dung gốc khi mở lại.
- Ở đích cho phép tạo tệp, kiểm tra bản sao mở lại đúng nội dung tại đúng nơi, còn bản gốc không đổi.

Nếu một nơi báo chung “Không lưu được”, nơi kia lưu thành công, kết quả cho thấy sự khác biệt theo đích. Tuy nhiên, chưa thể quy lỗi cho quyền ghi. Chẳng hạn, còn phải xem đích đó có đủ chỗ trống không.

## Giữ đúng vai trò cần thử

Trên máy Mac, **standard user (người dùng tiêu chuẩn)** có thể thay đổi thiết lập cá nhân. **Administrator (người quản trị)** có thêm quyền như quản lý tài khoản khác trên máy. Quyền quản trị có giới hạn tùy hệ thống và chính sách. Quản trị máy không tự biến bạn thành người quản trị phòng trò chuyện.

**Least privilege (nguyên tắc quyền tối thiểu)** nghĩa là chỉ dùng những quyền cần cho nhiệm vụ. Nếu cần biết người chỉ được đọc thấy thông báo gì, một lần gửi thành công bằng tài khoản có quyền đăng tin không trả lời được câu hỏi ấy. Hãy giữ nguyên tài khoản và quyền của ca đang thử. Không tự đổi quyền, không dùng quyền quản trị để thử lại và không tìm cách vượt qua lời từ chối. Nếu thiếu điều kiện thử, ghi rõ điều còn thiếu.

## Dựng lại hai lần gửi ảnh

Giả sử nhóm kiểm thử chuẩn bị sẵn hai bản mô phỏng độc lập của ứng dụng nhắn tin. Mỗi người mở một bản, bắt đầu với cùng tài khoản mẫu trong cùng phòng mẫu. **Chỉ vai trò trong phòng khác nhau.** Không ai phải sửa quyền hay gửi dữ liệu vào phòng thật.

**Yêu cầu của phòng mẫu:** cả hai vai trò đều được chọn và xem trước ảnh. Khi Reader (người chỉ đọc) bấm Gửi, ứng dụng phải giải thích rằng vai trò này không được gửi và phải giữ nguyên danh sách tin. Contributor (người đóng góp) gửi được một tin kèm ảnh và thấy lại tin khi mở lại phòng.

### Điều kiện giữ nguyên và lý do

**Test environment (môi trường kiểm thử)** là tập hợp các điều kiện khi bạn chạy thử ứng dụng, từ thiết bị và phần mềm đến tài khoản và dữ liệu dùng để thử. Để người khác lặp lại phép thử, hãy ghi cả trạng thái ban đầu. Nếu phòng đã có sẵn tin chứa đúng ảnh lịch, rất dễ nhìn nhầm tin cũ thành kết quả lần gửi mới.

| Giữ nguyên ở cả hai ca                                                             | Vì sao cần ghi?                                                                                             |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Điện thoại mẫu M, màn hình dọc                                                     | Kích thước và hướng màn hình ảnh hưởng chỗ hiển thị. Có thể cần kiểm xem lời giải thích có bị cắt không.    |
| Android 14                                                                         | Phiên bản hệ điều hành có thể ảnh hưởng cách chọn ảnh và phạm vi truy cập.                                  |
| Ứng dụng nhắn tin 2.4, build (bản dựng) 24                                         | Hai bản dựng cùng tên phiên bản có thể xử lý lời từ chối khác nhau.                                         |
| Locale (thiết lập ngôn ngữ và vùng) `vi-VN`                                        | Ở đây là tiếng Việt, vùng Việt Nam. Cần đối chiếu đúng câu thông báo của bản tiếng Việt.                    |
| Phòng mẫu trống, bật đính kèm                                                      | Cấu hình phòng quyết định tính năng có sẵn hay không. Bật tính năng không cấp quyền gửi cho mọi thành viên. |
| Người dùng thường trên máy, đã đăng nhập ứng dụng bằng tài khoản mẫu               | Giữ nguyên người dùng máy và danh tính trong ứng dụng để so sánh vai trò trong phòng.                       |
| Không cấp quyền toàn thư viện. Dùng bộ chọn ảnh hệ thống cho phép đọc mục đã chọn. | Nhờ đó, cả hai ca đều dùng được đúng ảnh cần gửi mà không cần đọc các ảnh khác.                             |
| Ảnh lịch mẫu `mau/lich.png`, 120 kB (kilobyte)                                     | Cùng nội dung, định dạng và kích thước để tránh nhầm khác biệt do tệp với khác biệt do vai trò.             |

### Ca A: Reader

**Mong đợi:** chặn gửi, nêu rõ người chỉ đọc không được gửi, không tạo tin mới.

**Quan sát giả định:**

1. Lúc 09:00, mở phòng mẫu trống với vai trò Reader. Chọn Đính kèm, chọn `mau/lich.png` bằng bộ chọn hệ thống. Ô soạn hiện đúng ảnh lịch.
2. Lúc 09:01, bấm Gửi một lần. Màn hình chỉ hiện “Không thể gửi”.
3. Lúc 09:02, rời phòng rồi mở lại đúng phòng. Danh sách tin vẫn trống.

**Đối chiếu:** không thấy tin mới, phù hợp với yêu cầu chặn gửi ở mức quan sát được. Riêng lời giải thích **chưa đạt**: người đọc biết việc gửi thất bại nhưng không biết vai trò của mình không cho phép gửi.

### Ca B: Contributor

**Mong đợi:** một tin chứa đúng ảnh lịch xuất hiện và vẫn thấy được sau khi mở lại phòng.

**Quan sát giả định:**

1. Lúc 09:00, trong trạng thái thử độc lập dành cho Contributor, mở phòng mẫu trống. Chọn Đính kèm, chọn `mau/lich.png` bằng bộ chọn hệ thống. Ô soạn hiện đúng ảnh lịch.
2. Lúc 09:01, bấm Gửi một lần. Một tin kèm ảnh lịch xuất hiện trong phòng.
3. Lúc 09:02, rời phòng rồi mở lại đúng phòng. Vẫn thấy một tin kèm đúng ảnh lịch.

**Đối chiếu:** kết quả hiển thị và việc xem lại tin đều phù hợp với yêu cầu. Ca B cho thấy thao tác gửi có thể hoàn tất trong bối cảnh này. Nó không thay thế phép kiểm thông báo của ca A.

### Báo điều đã thấy, để riêng điều còn nghi ngờ

Một tiêu đề cụ thể là **“Phòng mẫu: thông báo ‘Không thể gửi’ thiếu lý do khi Reader gửi ảnh”**. Kèm điều kiện chung, từng bước và kết quả ở trên. Nếu thực tế phải dùng hai tài khoản thử khác nhau, ghi rõ cả hai mã mẫu và vai trò tương ứng. Khi đó danh tính cũng khác, không thể nói đã tách riêng ảnh hưởng của vai trò.

**Giả thuyết:** ứng dụng có thể dùng câu báo lỗi chung cho nhiều lý do từ chối. **Còn thiếu:** bằng chứng cho biết vì sao ứng dụng hiển thị câu đó. Việc cả hai bên thấy ảnh xem trước chưa cho biết nguyên nhân gửi thất bại. Danh sách trống sau khi mở lại cũng chỉ cho biết người thử không thấy tin tại thời điểm kiểm tra.

Chỉ giữ bằng chứng đủ để nhận ra khác biệt. Nếu chỉ cần nội dung thông báo, ghi nguyên câu cùng bước, thời điểm và vai trò. Nếu cần minh họa bố cục, dùng ảnh chụp từ dữ liệu mẫu, cắt bỏ phần không liên quan và che tên, ảnh đại diện, tên phòng, hình thu nhỏ trước khi chia sẻ. Dùng mã thay thế nhất quán và giữ cấu trúc đường dẫn, loại tệp, dung lượng cần cho việc tái hiện. Không đính kèm nhật ký thô hay thông tin đăng nhập.

## Khi thay đổi chỉ nằm ở cách hiển thị

Một ứng dụng đặt lịch mẫu vẫn cho phép bạn đặt và mở lại lịch hẹn. Bạn đã chọn ngày 5 tháng 4. Khi đổi thiết lập vùng, bạn thấy `04/05` thay vì `05/04`. Nên kiểm tra gì trước?

Hãy so sánh cùng một lịch hẹn ở hai thiết lập vùng với cùng tài khoản, vai trò, múi giờ và bản dựng. Đối chiếu thứ tự tháng và ngày theo yêu cầu từng vùng, rồi mở lịch ở chế độ hiện đầy đủ tên tháng. Nếu cả hai vẫn là ngày 5 tháng 4, khác biệt nằm ở cách biểu diễn. Nếu lịch chuyển sang ngày 4 tháng 5, hãy ghi nhận ngày đã khác. Chưa có dấu hiệu nào trong hai chuỗi số cho thấy người dùng bị mất quyền đặt lịch.

## Ghi nhớ

- Muốn nói rõ một quyền, hãy nêu **ai, làm gì, trên tài nguyên nào**. Phân biệt quyền trên tệp, quyền OS cấp cho ứng dụng và quyền thành viên trong phòng.
- Giữ đúng mức quyền của người cần kiểm thử. Nêu rõ điều kiện giữ nguyên và mọi khác biệt giữa hai lần thử.
- So từng kết quả với yêu cầu. Hành động bị chặn đúng vẫn có thể đi kèm thông báo chưa đạt. Tách giả thuyết khỏi quan sát và chỉ giữ bằng chứng cần thiết.

## Tài liệu tham khảo

- [Microsoft Learn: Authentication vs. authorization](https://learn.microsoft.com/en-us/entra/identity-platform/authentication-vs-authorization) phân biệt xác nhận danh tính với quyết định quyền truy cập.
- [Google: Quyền ứng dụng trên Android](https://support.google.com/android/answer/9431959?hl=en) giải thích các tài nguyên của thiết bị mà ứng dụng có thể cần dùng.
- [Android Developers: Photo picker](https://developer.android.com/training/data-storage/shared/photo-picker?hl=en) mô tả quyền đọc riêng ảnh và video đã chọn.
- [Apple: Quyền với tệp và thư mục](https://support.apple.com/en-gb/guide/mac-help/-mchlp1203/mac) và [các loại người dùng trên Mac](https://support.apple.com/guide/mac-help/add-a-user-or-group-mchl3e281fc9/mac) giúp đối chiếu quyền của từng đối tượng với vai trò trên máy.
- [NIST: Least privilege](https://csrc.nist.gov/glossary/term/least_privilege) giải thích vì sao chỉ cần quyền phù hợp với nhiệm vụ.
- [Android Developers: Phiên bản ứng dụng](https://developer.android.com/studio/publish/versioning?hl=en) phân biệt tên phiên bản hiển thị và số phiên bản nội bộ.
- [Android Developers: Thay đổi cấu hình](https://developer.android.com/guide/topics/resources/runtime-changes?hl=en) minh họa ảnh hưởng của hướng màn hình và thiết lập vùng đến giao diện.
- [Mozilla: Bug Writing Guidelines](https://bugzilla.mozilla.org/page.cgi?id=bug-writing.html) hướng dẫn ghi bước tái hiện, kết quả mong đợi và kết quả thực tế.
