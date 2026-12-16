---
lessonId: newbie-n01-programs-processes-resources
domainId: newbie
moduleId: newbie-n01
slug: programs-processes-resources
title: "Chương trình, tiến trình và tài nguyên"
locale: vi
version: 1
---

## Tổng quan và mục tiêu

Bạn đóng cửa sổ cuối cùng của trình duyệt. Danh sách tiến trình vẫn hiện tên trình duyệt. Làm sao biết cửa sổ đã đóng, ứng dụng vẫn hoạt động hay công cụ chỉ chưa kịp cập nhật?

Bài này giúp bạn:

- Phân biệt chương trình đã cài với tiến trình đang chạy và cửa sổ hiển thị.
- Quan sát trạng thái, thời điểm và mức sử dụng tài nguyên mà không can thiệp vào hệ thống.
- Phân biệt phản hồi chậm, không phản hồi và thoát bất ngờ bằng bằng chứng.

## Theo dõi một lần chạy của trình duyệt

**Trước khi mở.** Khi cài trình duyệt, máy lưu chương trình trên ổ đĩa. **Program (chương trình)** là tập hợp các chỉ dẫn để máy tính thực hiện công việc. Thấy tên trình duyệt trong danh sách ứng dụng đã cài chỉ cho biết có phần mềm đó trên máy, chưa cho biết lúc này máy có đang thực hiện các chỉ dẫn của nó không.

**Khi khởi chạy.** Để thực hiện các chỉ dẫn, hệ điều hành cần quản lý công việc đang diễn ra và cấp tài nguyên cho nó. **Process (tiến trình)** là một lần thực thi chương trình, có thời điểm bắt đầu, thời điểm kết thúc và tài nguyên riêng do hệ điều hành quản lý. Tiến trình có thể nhận thời gian xử lý từ **CPU (bộ xử lý trung tâm)** để thực hiện chỉ dẫn và dùng **RAM (bộ nhớ làm việc)** để giữ dữ liệu đang cần.

**Khi duyệt web.** **Window (cửa sổ)** là phần giao diện bạn nhìn thấy và tương tác. Trong trình duyệt Chromium, một tiến trình có thể quản lý giao diện trình duyệt, còn các tiến trình khác xử lý nội dung trang. Một số trang cũng có thể dùng chung tiến trình. Vì thế, một cửa sổ có thể liên quan tới nhiều tiến trình. Mở thêm một cửa sổ không nhất thiết tạo thêm đúng một tiến trình.

**Khi đóng cửa sổ.** Trên macOS chẳng hạn, đóng cửa sổ có thể vẫn để ứng dụng mở. **Background process (tiến trình nền)** có thể tiếp tục công việc mà không cần hiển thị cửa sổ. Nó cũng có thể chờ dữ liệu hoặc chờ việc mới. Trong lúc chờ, tiến trình có thể vẫn giữ dữ liệu trong RAM dù dùng rất ít CPU. “Còn tiến trình” và “CPU đang bận” là hai nhận xét khác nhau.

**Khi tiến trình kết thúc.** Hệ điều hành thu hồi các tài nguyên dành riêng cho tiến trình đó, chẳng hạn vùng nhớ nó dùng riêng. Các tiến trình khác của ứng dụng có thể vẫn còn. Việc kết thúc lần chạy không gỡ chương trình trên ổ đĩa, nên bạn vẫn có thể mở lại trình duyệt.

Đây là một cách trình duyệt có thể hoạt động. Với ứng dụng khác, hãy đối chiếu yêu cầu của ứng dụng: khi người dùng đóng cửa sổ cuối, ứng dụng phải thoát hay được phép tiếp tục công việc nền?

## Kiểm tra dòng tên còn lại sau khi đóng

Nếu máy có sẵn công cụ giám sát, bạn có thể quan sát trong Task Manager trên Windows, Activity Monitor trên macOS hoặc System Monitor trên môi trường GNOME. Chỉ xem thông tin được phép xem. Không cần cài thêm công cụ, đổi quyền hay buộc tiến trình dừng.

1. Trước khi đóng, ghi tên ứng dụng và thời điểm. Kiểm tra danh sách đang hiển thị tiến trình hiện tại, nhóm ứng dụng hay lịch sử sử dụng.
2. Đóng cửa sổ của ứng dụng mẫu, ghi lại thời điểm rồi quan sát danh sách sau lần cập nhật tiếp theo. Lưu ý bộ lọc: nếu danh sách chỉ hiện tiến trình có cửa sổ, nó có thể bỏ qua hoạt động nền.
3. Nếu danh sách tiến trình hiện tại vẫn có một dòng cùng tên, hãy ghi đúng điều đó. Chỉ dựa vào tên, bạn chưa biết đó có phải chính tiến trình vừa quan sát hay không. Nếu chỉ thấy tên trong lịch sử, bạn chưa xác nhận được có tiến trình nào đang chạy.

## Ba lượt tìm kiếm, ba cách ghi nhận

Trong ví dụ giả định, ứng dụng Trợ giúp mẫu phiên bản 2.4 đã mở sẵn. Cả ba lượt dùng cùng máy, cùng phiên bản hệ điều hành và cùng bộ tài liệu. Mỗi lượt đều bắt đầu ở màn hình tìm kiếm. Người thử nhập “đổi lịch” rồi bấm Tìm. Theo yêu cầu mẫu, ứng dụng phải trả danh sách kết quả và người dùng vẫn có thể mở bảng Mục lục trong lúc chờ.

Đặt **T** là lúc bấm Tìm. **T+2** là hai giây sau đó. Theo dõi riêng ba câu hỏi: kết quả xuất hiện khi nào, giao diện có đáp lại thao tác vốn dùng được không, có bằng chứng nào cho thấy ứng dụng đã kết thúc không?

### Lượt A: chờ kết quả nhưng vẫn mở được Mục lục

> T+2: bấm Mục lục, bảng mở ra ngay. T+11: danh sách kết quả xuất hiện.

Thời gian từ lúc bấm Tìm đến khi thấy kết quả là 11 giây. Trong khoảng chờ, giao diện đã phản hồi thao tác mở bảng. Nếu yêu cầu có quy định thời gian trả kết quả, hãy so với quy định đó trong đúng điều kiện thử. Yêu cầu mẫu ở đây không nêu giới hạn, nên chưa thể nói 11 giây là chậm hơn mức cho phép.

### Lượt B: cửa sổ còn hiện nhưng thao tác không có phản hồi

> T+2: bấm Mục lục, bảng không mở. T+8: bảng vẫn chưa mở. T+14: bảng mở, có thể tiếp tục thao tác.

Từ lần bấm đầu đến khi thấy phản hồi là khoảng 12 giây. Đây là dấu hiệu **hang (treo, không phản hồi)** trong khoảng quan sát, sau đó giao diện hồi phục. Chưa có mốc xuất hiện kết quả tìm kiếm, nên không thể ghi “tìm kiếm mất 12 giây”. Cũng không có mốc giây chung để xác định mọi ứng dụng đều bị treo.

Nếu nút Tìm được thiết kế để tạm khóa nhằm tránh gửi yêu cầu trùng, bấm nút đó không có tác dụng là điều có thể dự kiến. Ta chọn Mục lục để thử vì yêu cầu nêu rõ chức năng này phải dùng được trong lúc chờ.

### Lượt C: cửa sổ biến mất kèm thông báo

> T+4: cửa sổ biến mất trước khi có kết quả. Hệ điều hành hiện “Trợ giúp mẫu đã thoát bất ngờ”.

**Crash (sự cố làm ứng dụng dừng đột ngột)** là một khả năng cần xem xét. Trong lượt C, ta có thêm bằng chứng về việc thoát bất thường vì hệ điều hành nêu đích danh ứng dụng đã thoát. Ghi nguyên văn thông báo mẫu và thao tác ngay trước đó. Nếu chỉ thấy cửa sổ biến mất, hãy ghi “không còn thấy cửa sổ” thay vì khẳng định ứng dụng bị lỗi và đã thoát. Ngay cả khi có thông báo, nguyên nhân vẫn cần bằng chứng khác.

## Đặt số đo bên cạnh hành vi

Vẫn ở lượt A, giả sử công cụ hiển thị mức sử dụng CPU của **toàn máy** theo phần trăm và lượng RAM của **một tiến trình Trợ giúp mẫu** theo MB (megabyte, đơn vị đo lượng dữ liệu). Đây là các số minh họa đọc tại ba mốc, không phải mức chuẩn.

| Mốc quan sát        | CPU toàn máy | RAM của tiến trình |
| ------------------- | ------------ | ------------------ |
| Trước khi bấm Tìm   | 12%          | 180 MB             |
| T+2, Mục lục mở     | 56%          | 210 MB             |
| T+12, đã có kết quả | 16%          | 195 MB             |

Không thể báo “Trợ giúp mẫu dùng 56% CPU” vì số đó còn tính cả công việc khác trên máy. Nếu ứng dụng có nhiều tiến trình, 210 MB cũng chưa phải tổng RAM của ứng dụng. Công cụ cập nhật theo từng đợt, nên mức cao nhất thực tế có thể rơi giữa hai lần đọc. Ba số đo không chứng minh vì sao phải chờ 11 giây.

Để người khác thử lại, ghi rõ máy, hệ điều hành và phiên bản, bản ứng dụng, dữ liệu mẫu, trạng thái ban đầu, thao tác, kết quả mong đợi, mốc thực tế và phạm vi từng số đo. Tách một lượt dùng ứng dụng mở sẵn khỏi lượt phải khởi chạy ứng dụng vì lượt sau có thêm công việc khởi động. Nếu không xem được số đo, vẫn có thể báo hành vi kèm thời gian. Che tên tài khoản và thông tin riêng trước khi chia sẻ bằng chứng.

## Nếu vẫn nghe nhạc khi cửa sổ biến mất thì sao?

Giả sử cửa sổ trình nghe nhạc biến mất nhưng bạn vẫn nghe tiếng. Bạn biết âm thanh còn phát, chưa biết tiến trình nào đang phát hoặc vì sao cửa sổ biến mất. Hãy kiểm tra ứng dụng có hỗ trợ phát nền không, danh sách hiện tại ghi nhận gì sau khi cập nhật và hệ điều hành có báo thoát bất thường không.

## Ghi nhớ

- Phân biệt phần mềm đã cài, công việc hệ điều hành đang quản lý và cửa sổ nhìn thấy.
- Đo riêng thời gian có kết quả và khả năng phản hồi. Chỉ báo thoát bất thường khi có căn cứ.
- Gắn mỗi số đo với thời điểm, đơn vị và đối tượng được đo. Tách điều quan sát được khỏi giả thuyết nguyên nhân.

## Tài liệu tham khảo

- [Microsoft Learn: tiến trình và tài nguyên](https://learn.microsoft.com/en-us/windows/win32/procthread/about-processes-and-threads) mô tả tài nguyên phục vụ một lần chạy; [khi tiến trình kết thúc](https://learn.microsoft.com/en-us/windows/win32/procthread/terminating-a-process) giải thích phần được thu hồi trên Windows.
- [Chromium: kiến trúc nhiều tiến trình](https://www.chromium.org/developers/design-documents/multi-process-architecture/) giải thích cách chia công việc giữa trình duyệt và các tiến trình xử lý trang.
- [Apple: thoát ứng dụng trên Mac](https://support.apple.com/en-au/guide/mac-help/mchl834d18c2/mac) phân biệt đóng cửa sổ với thoát ứng dụng.
- [Apple: xem tiến trình](https://support.apple.com/en-au/guide/activity-monitor/-actmntr1001/mac) mô tả bộ lọc và nhịp cập nhật. [Microsoft: Task Manager](https://support.microsoft.com/en-us/windows/experience/system-configuration-tools-in-windows?facet1=startup) và [GNOME: biểu đồ CPU](https://help.gnome.org/gnome-system-monitor/cpu-check.html) giúp nhận biết phạm vi quan sát.
- [Apple: khi ứng dụng không phản hồi](https://developer.apple.com/documentation/xcode/understanding-hangs-in-your-app.md) giải thích quan hệ giữa thao tác và phản hồi trên màn hình. [Apple: báo cáo sự cố](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs.md) cho biết cần thêm bằng chứng gì để tìm nguyên nhân ứng dụng dừng.
