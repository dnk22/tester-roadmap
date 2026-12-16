---
lessonId: newbie-n01-cpu-ram-storage
domainId: newbie
moduleId: newbie-n01
slug: cpu-ram-storage
title: "CPU, RAM và bộ nhớ lưu trữ"
locale: vi
version: 1
---

## Tổng quan và mục tiêu

Trong bảng chi phí, bạn sửa một ô và thấy tổng đổi từ 50 thành 55. Mở lại tệp gốc, bạn vẫn thấy 50. Vì sao cả hai con số đều có thể đúng?

Sau bài này, bạn có thể:

- Giải thích vai trò của CPU, RAM và ổ lưu trữ khi mở, sửa và lưu tài liệu.
- Chọn cách kiểm tra để biết số mới xuất hiện ở đâu và bản nào đã thay đổi.
- Đọc số liệu tài nguyên khi máy phản hồi chậm, nêu điều đã thấy và điều cần kiểm tra thêm.

## Một bảng chi phí, hai kết quả

Giả sử tệp mẫu **Chi phí** có hai khoản 30 và 20, ô tổng chứa công thức cộng hai khoản. Ứng dụng tính lại ngay khi bạn sửa một khoản, nhưng không tự lưu hay đồng bộ. Bạn đổi 20 thành 25. Phép cộng mới là 30 + 25 = 55.

Để hiểu vì sao tệp gốc vẫn có thể cho kết quả 50, hãy tách hai việc: **tính trên dữ liệu đang dùng** và **ghi dữ liệu vào tệp**.

### Khi mở và sửa bảng

Chương trình chứa các chỉ dẫn để thực hiện công việc. Hai khoản tiền là dữ liệu mà chương trình xử lý. Khi bạn khởi chạy ứng dụng bảng tính, hệ điều hành chuẩn bị cho chương trình chạy và đưa phần mã cần dùng vào bộ nhớ. Khi ứng dụng đã chạy, bạn vẫn có thể mở một tài liệu khác mà không phải khởi chạy ứng dụng từ đầu.

**Random Access Memory (RAM, bộ nhớ truy cập ngẫu nhiên)** là vùng làm việc nhanh của máy. RAM giữ cả phần mã chương trình đang dùng và dữ liệu đang xử lý. Chẳng hạn, khi mở bảng, ứng dụng đọc dữ liệu từ tệp và có thể giữ trong RAM các giá trị từng ô, công thức và kết quả tạm. Chương trình có thể dùng lại chúng nhiều lần mà không cần đọc lại tệp rồi ghi xuống ổ sau từng phép tính. RAM thông thường cần điện để giữ nội dung.

**Central Processing Unit (CPU, bộ xử lý trung tâm)** thực thi chỉ dẫn của chương trình. Trong mô hình đơn giản, CPU lấy một chỉ dẫn từ bộ nhớ, giải mã để biết cần làm gì rồi thực hiện, chẳng hạn cộng hai giá trị. Một lần sửa ô có thể cần rất nhiều chỉ dẫn: nhận số mới, tính lại tổng, cập nhật nội dung hiển thị.

Như vậy, ảnh chụp màn hình có số 55 cho thấy bảng **đang mở** đã hiện tổng mới. Ảnh đó chưa cho biết lần sau mở tệp bạn sẽ thấy số nào.

### Khi lưu thành bản sao

**Storage (bộ nhớ lưu trữ)** giữ dữ liệu đã ghi để bạn có thể mở lại sau khi tắt máy bình thường. **Hard Disk Drive (HDD, ổ đĩa cứng)** dùng đĩa từ quay. **Solid-State Drive (SSD, ổ thể rắn)** thường dùng bộ nhớ flash, loại bộ nhớ giữ được dữ liệu khi không có điện và không cần đĩa quay.

**Input/Output (I/O, vào/ra)** trong ví dụ này gồm đọc và ghi tệp. **Read (đọc)** lấy dữ liệu từ tệp để dùng. **Write (ghi)** đưa dữ liệu vào tệp mới hoặc cập nhật tệp có sẵn. Lưu vào tệp nào là điều quan trọng khi kiểm thử.

Giả sử chức năng **Lưu thành bản sao** phải tạo tệp **Chi phí mới** từ bảng đang sửa và giữ nguyên tệp gốc. Sau khi ứng dụng báo lưu xong, hãy đối chiếu kết quả mong đợi khi mở lại từng tệp theo tên và nơi lưu:

| Tệp mở lại  | Hai khoản | Tổng mong đợi |
| ----------- | --------- | ------------- |
| Chi phí mới | 30 và 25  | 55            |
| Chi phí     | 30 và 20  | 50            |

Nếu cả hai tệp đều hiện 55, chỉ kiểm bản sao sẽ bỏ sót việc bản gốc cũng đã đổi. Nếu ứng dụng có tự lưu, bạn cần biết nó lưu vào đâu, vào lúc nào trước khi dùng bảng trên làm căn cứ.

Đọc lại đúng tệp cho biết ứng dụng trả về gì ở lần thử đó. Chẳng hạn, Windows có thể giữ tạm dữ liệu trong bộ nhớ đệm rồi mới ghi xuống ổ. Vì vậy, mở lại thấy 55 cũng không cho biết chính xác lúc nào ổ đã ghi xong.

## Mở bảng chậm hơn: nên đo gì?

Khi phải đợi lâu, trước hết hãy xác định **đợi từ lúc nào đến lúc nào**. Đợi ứng dụng khởi chạy khác với đợi một tệp mở trong ứng dụng đang chạy. Sau đó, xem công cụ đo gì trong khoảng đợi ấy.

- **Byte (B, đơn vị đo lượng dữ liệu)** dùng để tính dung lượng. Theo quy ước thập phân, 1 megabyte (MB) bằng một triệu byte, 1 gigabyte (GB) bằng 1.000 MB, 1 terabyte (TB) bằng 1.000 GB. Nếu công cụ ghi MiB hoặc GiB, hãy giữ nguyên nhãn. Chẳng hạn, 1 MiB bằng 1.048.576 byte, nhiều hơn 1 MB.
- **Phần trăm (%)** chỉ có nghĩa khi biết tổng dùng để so sánh. Mức sử dụng CPU toàn máy cho biết trong khoảng đo, máy dùng bao nhiêu phần trăm khả năng xử lý. Đó không phải tốc độ của CPU.
- **MB/s (megabyte mỗi giây)** cho biết lượng dữ liệu đọc hoặc ghi trong một giây, khác với số lần đọc, ghi hay dung lượng còn trống.

Dưới đây là số liệu giả định khi mở cùng một tệp báo cáo lớn trên cùng máy, cùng bản ứng dụng đã chạy sẵn. Tính thời gian từ lúc chọn **Mở** đến khi có thể thao tác với bảng. Các số trung bình chỉ tính trong **4 giây đầu** của mỗi lượt.

| Quan sát                 | Lượt A        | Lượt B        |
| ------------------------ | ------------- | ------------- |
| Thời gian mở             | 6 giây        | 11 giây       |
| CPU toàn máy, trung bình | 48%           | 73%           |
| RAM dùng ở giây thứ 4    | 5,6 trên 8 GB | 6,8 trên 8 GB |
| Ổ còn trống trước khi mở | 24 GB         | 24 GB         |
| Đọc từ ổ, trung bình     | 12 MB/s       | 30 MB/s       |
| Ghi vào ổ, trung bình    | 1 MB/s        | 9 MB/s        |

**Lượt B lâu hơn lượt A 5 giây.** Muốn nói B không đạt, bạn còn cần biết yêu cầu về thời gian mở. CPU toàn máy bận hơn trong 4 giây đầu, nhưng chưa biết riêng ứng dụng dùng bao nhiêu hoặc CPU bận đến mức nào trong 7 giây còn lại của lượt B.

Ở B, trung bình 30 MB/s trong 4 giây tương ứng 120 MB đọc từ ổ đang theo dõi. Ổ có thể phục vụ nhiều chương trình cùng lúc, nên không thể suy ra tệp báo cáo nặng 120 MB. Nếu thấy máy đang chép tệp khác, hãy ghi việc đó và so thêm vài lượt khi chép xong, giữ nguyên máy, ứng dụng, tệp và cách đo. Hai việc xảy ra cùng lúc chưa đủ để khẳng định việc chép tệp làm bảng mở chậm.

RAM toàn máy dùng 6,8 GB trong tổng số 8 GB tại một thời điểm chưa đủ để kết luận thiếu RAM. Nếu máy phản hồi chậm khi mở nhiều tài liệu, có thể xem thêm **Memory Pressure (áp lực bộ nhớ)** trong công cụ Activity Monitor trên macOS. Chỉ báo này kết hợp nhiều yếu tố để phản ánh khả năng đáp ứng nhu cầu bộ nhớ, không chỉ dựa vào tỷ lệ RAM đã dùng.

## Xem trước được, xuất video lại báo thiếu chỗ

Trong một ví dụ khác, ứng dụng phát được đoạn phim mẫu nhưng báo “Không đủ chỗ trống” khi xuất video. Xem trước cho thấy ứng dụng đọc và phát được nội dung. Để xuất, ứng dụng còn cần ghi một tệp mới.

Nếu ổ có tổng dung lượng 256 GB và còn trống 4 GB, con số nào cần đối chiếu với kích thước bản xuất dự kiến? Hãy xem **4 GB còn trống**, sau khi xác nhận đó đúng là ổ nhận tệp. Kích thước phim gốc có thể khác kích thước bản xuất. Ghi nơi xuất, chỗ trống, ước tính của ứng dụng nếu có, thời điểm và thông báo thực tế. Chưa có căn cứ để kết luận ổ hỏng.

## Ghi nhớ

- CPU thực thi chỉ dẫn, RAM giữ dữ liệu đang dùng, ổ lưu trữ giữ dữ liệu đã ghi. Muốn kiểm tra lưu bản sao, hãy mở lại cả bản sao và bản gốc.
- Đọc một con số cùng với tên đại lượng, đơn vị, phạm vi và thời điểm đo. Khi báo máy chậm, ghi cả thao tác, thời gian chờ, công cụ đo và điều cần đối chiếu tiếp.

## Tài liệu tham khảo

- IBM: [các bộ phận của máy tính](https://www.ibm.com/think/topics/hardware) và [cách CPU thực hiện chỉ dẫn](https://www.ibm.com/think/topics/central-processing-unit).
- Kingston: [vì sao RAM cần điện để giữ dữ liệu](https://www.kingston.com/unitedkingdom/en/blog/pc-performance/what-is-computer-memory).
- Microsoft Learn: [cách Windows dùng bộ nhớ đệm khi đọc và ghi tệp](https://learn.microsoft.com/en-us/windows/win32/fileio/file-caching).
- NIST: [phân biệt đơn vị thập phân và nhị phân](https://pml.nist.gov/cuu/Units/binary.html).
- Apple: cách đọc [mức sử dụng CPU](https://support.apple.com/guide/activity-monitor/view-cpu-activity-actmntr43452/mac), [áp lực bộ nhớ](https://support.apple.com/en-ca/guide/activity-monitor/actmntr1004/mac) và [hoạt động đọc, ghi](https://support.apple.com/en-my/guide/activity-monitor/actmntr1005/mac) trên máy Mac.
