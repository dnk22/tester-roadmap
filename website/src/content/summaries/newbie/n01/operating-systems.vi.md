---
lessonId: newbie-n01-operating-systems
domainId: newbie
moduleId: newbie-n01
slug: operating-systems
title: "Hệ điều hành"
locale: vi
version: 1
---

## Tổng quan và mục tiêu

Bạn nhập một bộ thẻ từ vào ứng dụng học ngoại ngữ. Trên màn hình hiện “Đã thêm 20 thẻ”. Bạn kéo khu vực thông báo của điện thoại xuống, không thấy thông báo nào về lần nhập vừa rồi. Có cần nhập lại không?

Để trả lời, bạn cần biết ứng dụng làm phần việc nào và khi nào nó phải nhờ đến hệ điều hành. Sau bài này, bạn có thể:

- Giải thích cách hệ điều hành quản lý tài nguyên và cung cấp dịch vụ cho ứng dụng.
- Phân biệt kết quả trong ứng dụng với thông báo do hệ thống hiển thị.
- Nhận diện hệ điều hành, ghi đúng phiên bản và chọn điều kiện cần đối chiếu khi kiểm tra khả năng tương thích.

## Từ lúc chạm vào tên tệp

Giả sử bộ thẻ mẫu **Đồ ăn** gồm 20 từ khác nhau, nằm trong một tệp trên điện thoại Android. Bạn chọn **Nhập thẻ**, chạm vào tên tệp rồi chờ ứng dụng hiển thị danh sách.

**Operating system (OS, hệ điều hành)** là phần mềm quản lý tài nguyên của thiết bị và cung cấp những chức năng dùng chung cho các ứng dụng. Android là hệ điều hành. Ứng dụng học ngoại ngữ là chương trình chạy trên Android.

### Tại sao ứng dụng không tự đọc thẳng từ ổ lưu trữ?

Có nhiều loại thiết bị lưu trữ và nhiều ứng dụng cùng muốn đọc tệp. Hệ điều hành cung cấp một cách chung để yêu cầu truy cập và kiểm soát phạm vi mà mỗi ứng dụng được phép sử dụng. Một chức năng như vậy gọi là **system service (dịch vụ hệ thống)**. Dịch vụ ở đây có thể hoạt động ngay trên điện thoại, không nhất thiết phải kết nối mạng.

Trong ví dụ này, ứng dụng yêu cầu Android mở bộ chọn tài liệu. Hệ thống tiếp nhận thao tác chạm trên màn hình và cho phép ứng dụng truy cập tệp mà bạn chọn. Bạn không cần cấp cho ứng dụng quyền đọc mọi tệp trên máy.

**Đọc được tệp và hiểu được nội dung là hai việc khác nhau.** Ứng dụng phải nhận ra phần nào là từ mới, phần nào là nghĩa của từ, rồi tạo từng thẻ. Ứng dụng quyết định cách sắp xếp danh sách và dùng các chức năng hiển thị của hệ thống để đưa danh sách lên màn hình.

Nếu ứng dụng báo “Không thể mở tệp”, hãy ghi lại tệp mẫu, vị trí, bước vừa làm, nguyên văn thông báo và môi trường thử trước khi thay đổi bất cứ thiết lập nào. Chỉ từ câu báo này, bạn chưa biết ứng dụng thiếu quyền, không hiểu định dạng hay gặp vấn đề khác khi xử lý.

### Nếu điện thoại vẫn đang phát nhạc thì sao?

Trong lúc nhập thẻ, ứng dụng nghe nhạc cũng cần thời gian của CPU (bộ xử lý trung tâm) và chỗ trong RAM (bộ nhớ làm việc). Hai ứng dụng không thể tự quyết định dành toàn bộ tài nguyên cho mình.

**Process (tiến trình)** có thể hiểu đơn giản là một chương trình đang thực thi trong môi trường do hệ điều hành quản lý. Một ứng dụng có thể dùng nhiều tiến trình. Hệ điều hành sắp xếp lượt dùng CPU cho các công việc đang chạy và quản lý vùng nhớ chúng sử dụng. Nhờ đó, bạn có thể vừa nghe nhạc vừa nhập thẻ. Hai công việc không nhất thiết được chia đều thời gian xử lý hoặc dùng lượng RAM bằng nhau.

## “Đã thêm 20 thẻ” xác nhận được gì?

Câu này chỉ xác nhận ứng dụng đã hiện một dòng báo kết quả. Trước khi nhập lại, hãy mở danh sách. Nếu cả 20 thẻ đã có mặt, nhập lại có thể tạo thêm thẻ trùng trong ứng dụng không kiểm tra trùng lặp.

Theo yêu cầu mẫu, ứng dụng phải nhập đúng bộ thẻ vào danh sách trống. Nếu người dùng cho phép ứng dụng gửi thông báo và bật kênh “Nhập dữ liệu”, điện thoại còn phải hiển thị thông báo khi nhập xong. Bạn cần kiểm tra riêng hai kết quả:

| Kết quả        | Nơi kiểm tra                     | Điều cần đối chiếu               |
| -------------- | -------------------------------- | -------------------------------- |
| Bộ thẻ đã nhập | Danh sách trong ứng dụng         | Đúng 20 từ và nghĩa tương ứng    |
| Báo nhập xong  | Khu vực thông báo của điện thoại | Có mục báo hoàn tất lần nhập này |

**Vì sao một kết quả có thể xuất hiện mà kết quả kia lại thiếu?** Ứng dụng biết khi nào nhập xong và quyết định nội dung cần báo. Để thông báo xuất hiện bên ngoài ứng dụng, nó còn phải gửi yêu cầu đến dịch vụ thông báo của hệ điều hành. Hệ thống xét quyền và thiết lập hiển thị.

Ví dụ này chỉ xét thông báo thông thường, không thuộc diện ngoại lệ, trên điện thoại chạy Android 13 trở lên. Ứng dụng được cài mới và nhà phát triển chọn Android 13 hoặc mới hơn làm phiên bản mục tiêu. Có hai điều kiện cần phân biệt:

- **Notification permission (quyền gửi thông báo)** áp dụng cho ứng dụng. Khi mới cài trong trường hợp này, thông báo mặc định chưa được phép. Một ứng dụng được khôi phục từ bản sao lưu hoặc đã có trước khi nâng cấp hệ điều hành có thể có trạng thái quyền khác.
- **Notification channel (kênh thông báo)** cho phép người dùng bật hoặc tắt riêng từng loại thông báo. Ví dụ, người dùng có thể cho phép ứng dụng gửi thông báo nhưng tắt riêng kênh “Nhập dữ liệu”. Khi ấy, thông báo nhập thẻ vẫn có thể bị chặn.

Trong lần thử giả định, danh sách khớp cả 20 thẻ, ứng dụng có quyền gửi thông báo nhưng kênh “Nhập dữ liệu” đang tắt. Bạn đã có bằng chứng về việc nhập thẻ và biết một điều kiện hiển thị chưa thỏa mãn. Nếu cả quyền và kênh đều bật mà vẫn thiếu thông báo, hãy ghi lại đúng bối cảnh đó. Việc cho phép không chứng minh ứng dụng đã gửi yêu cầu.

Cũng cần phân biệt **không thấy biểu ngữ bật lên** với **không có mục trong danh sách thông báo**. Chẳng hạn, Windows 11 cho phép thiết lập riêng hai cách hiển thị này cho từng ứng dụng. Nếu yêu cầu chỉ nói đến mục trong trung tâm thông báo, việc không thấy biểu ngữ hay không nghe âm báo chưa đủ để kết luận tính năng không đạt.

## Tương thích với môi trường nào?

Windows, macOS và các bản phân phối Linux như Ubuntu là những hệ điều hành thường gặp trên máy tính. Android và iOS là hai ví dụ trên điện thoại. Cách quản lý thông báo có thể khác giữa các hệ điều hành, nên đừng áp dụng quy tắc của ví dụ Android cho mọi máy.

**Compatibility (khả năng tương thích)** cho biết ứng dụng hoặc tính năng có hoạt động như yêu cầu trong môi trường cần hỗ trợ hay không. Một bản ứng dụng có thể yêu cầu phiên bản hệ điều hành tối thiểu hoặc cần một tính năng của thiết bị. Cài đặt thành công mới là bước đầu. Bạn còn phải thử đúng thao tác cần kiểm tra.

Khi ghi môi trường, hãy tách ba loại thông tin:

- **Thiết bị và hệ điều hành:** ghi loại máy thử, tên và phiên bản hệ điều hành, chẳng hạn điện thoại thử A chạy Android 14. Có thể xem phiên bản Android trong phần thông tin điện thoại của hệ thống.
- **Ứng dụng:** ghi tên và phiên bản đang cài, chẳng hạn ứng dụng thẻ từ 2.4. Xem thông tin ứng dụng hoặc mục Giới thiệu nếu có. Nếu chưa biết, ghi rõ chưa xác định thay vì lấy số phiên bản mới nhất trên cửa hàng.
- **Thiết lập liên quan:** khi kiểm tra thông báo, ghi quyền và kênh; khi kiểm tra chữ bị cắt, ghi ngôn ngữ hiển thị trong ứng dụng, cỡ chữ và cỡ hiển thị của hệ thống.

### Cùng một nút, vì sao có người chỉ thấy “Xem giải”?

Trong ví dụ giả định này, cả hai lượt thử đều dùng điện thoại A, Android 14, ứng dụng thẻ từ 2.4 bằng tiếng Việt. Mở cùng thẻ trong màn hình luyện tập. Giữ nguyên cỡ hiển thị mặc định và chỉ thay đổi **cỡ chữ** trong thiết lập hệ thống.

- Cỡ chữ mặc định: nút hiện đủ “Xem giải thích”.
- Cỡ chữ lớn: nút chỉ hiện “Xem giải”, phần cuối bị cắt.

Cỡ chữ và cỡ hiển thị là hai thiết lập khác nhau. Nếu thay cả hai cùng lúc, bạn khó biết cần dùng thiết lập nào để thấy lại hiện tượng. Khi báo kết quả, ghi mức chữ thực tế đã thử và kèm ảnh đã che thông tin riêng tư nếu cần.

Nếu sản phẩm yêu cầu nhãn đọc được đầy đủ ở cả hai mức chữ, lượt thứ hai không đạt yêu cầu đó. Nếu chưa rõ phạm vi hỗ trợ, hãy mô tả phần chữ bị cắt và hỏi lại tiêu chí. Hai lượt thử chưa cho biết lỗi nằm ở hệ điều hành hay ở cách ứng dụng bố trí nút.

## Ghi nhớ

- Hệ điều hành chia sẻ tài nguyên giữa các công việc và cung cấp dịch vụ truy cập tệp, thiết bị, thông báo. Ứng dụng quyết định cách xử lý nội dung và khi nào yêu cầu dịch vụ.
- Kiểm tra từng kết quả ở đúng nơi nó phải xuất hiện. Đừng dùng một thông báo để thay cho việc đối chiếu dữ liệu.
- Ghi riêng bản hệ điều hành và bản ứng dụng đang dùng. Khi so sánh, giữ nguyên các điều kiện khác và chỉ đổi một yếu tố mỗi lần.

## Tài liệu tham khảo

- IBM: [các chức năng của hệ điều hành](https://www.ibm.com/think/topics/operating-systems). Microsoft Learn: [tiến trình và ứng dụng](https://learn.microsoft.com/en-us/windows/win32/procthread/processes-and-threads).
- Android Developers: [cách ứng dụng truy cập tài liệu được chọn](https://developer.android.com/training/data-storage/shared/documents-files), [quyền thông báo trên Android 13 trở lên](https://developer.android.com/develop/ui/compose/notifications/notification-permission) và [cách kênh thông báo hoạt động](https://developer.android.com/develop/ui/compose/notifications).
- Microsoft: [biểu ngữ và trung tâm thông báo trên Windows](https://support.microsoft.com/en-us/windows/experience/notifications-and-do-not-disturb-in-windows).
- Android Developers: [điều kiện tương thích với thiết bị](https://developer.android.com/guide/practices/compatibility). Google: [xem phiên bản Android](https://support.google.com/android/answer/7680439?hl=en) và [phân biệt cỡ chữ với cỡ hiển thị](https://support.google.com/accessibility/android/answer/11183305?hl=en-uk).
