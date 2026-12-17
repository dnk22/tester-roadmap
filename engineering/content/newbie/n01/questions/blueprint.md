# N01 · Kế thừa kiến thức và thiết kế câu hỏi

N01-QUESTION-REFINEMENT v1.0, QP-01–03 · 17/12/2026. Mít điều phối; một người viết nội bộ (GPT-6.3 Astra High, AR-01/02/03) rà soát liên bài. Mít đã đối chiếu bản thiết kế trước khi biên soạn. Đây là tự kiểm của tác giả, **không** thay QP-04/05/06.

## Nguồn và giới hạn

- [Mục tiêu N01 §1](../../../../../sources/specifications/n01-content-production.md) và [QP v1.0](../../../../../sources/specifications/content-architecture/question-production/README.md) tại `9e9e9d910738d8cc293e7ee574849da2b5a6944d`. Bản làm việc `705a8d733f85a92f88dc83ae6f0663837f3415e0` chỉ khác trạng thái nhận việc.
- Với mỗi tên bên dưới, ID bài là `newbie-n01-<tên>`, nguồn lần lượt là `website/src/content/docs/learn/newbie/computer-os/_<tên>.mdx`, `website/src/content/summaries/newbie/n01/<tên>.vi.md` và `question-bank/newbie/n01/<số>-<tên>.json`. Mã trong bảng là tiền tố blob **đầu vào**, không phải phiên bản câu hỏi.
- Kế thừa tài liệu và ví dụ đã kiểm chứng trong CP, đối chiếu mục tiêu, nội dung chi tiết và Summary. Không thấy mâu thuẫn kiến thức cần chuyển lại CP. Các số đo mới là dữ kiện giả định ngay trong đề, không phải kết quả đo người học hay tuyên bố về mọi thiết bị. Không đòi hỏi kiến thức hệ điều hành chuyên sâu, thao tác quản trị, kỹ thuật vượt quyền hoặc chẩn đoán nguyên nhân từ một lần đo. Không nghiên cứu lại hay tuyên bố đã tái kiểm tra mọi URL bên ngoài.
- Câu hỏi giữ liên kết nội bộ tới đúng bài tiếng Việt. N01 dùng kiến thức nhập môn, không có dữ liệu để suy độ khó thực nghiệm. Mức L0–4 dưới đây mô tả thao tác tư duy, không thêm thuộc tính hay thay quy tắc lấy mẫu.

| Bài và tên | Bản bài | MDX / Summary / JSON | Mục tiêu, phần đã dạy và dạng câu (số sau q) |
| --- | --- | --- | --- |
| 01 computers-hardware-software | 2 | 83254d07 / 020911d4 / 590b564d | §§1–4: 01,02,06,08,09,13,15,16,18 nhận diện thiết bị, phần mềm, dữ liệu và dịch vụ (L0–2). §5: 03,10,14,17 phân loại vai trò vào, xử lý, ra, lưu (L1–2). §§5–6: 04,05,07,11,12 tách bằng chứng về phản hồi, xem trước và đọc lại khỏi suy đoán (L2–3). |
| 02 cpu-ram-storage | 1 | 2987dbf4 / 74a2a33d / a8fca73e | “Một bảng chi phí”: 01,02,12 CPU, RAM, bản lưu và bản sao (L1–3). “Đọc một quan sát mẫu”: 03–06,09–11 đọc mẫu số, đơn vị, khoảng đo; phân biệt dung lượng, tốc độ và phạm vi (L1–3). “Ghi bằng chứng”: 07,08 chọn cặp đo và so ước tính với chỗ trống (L2–4). |
| 03 operating-systems | 1 | 83cdb209 / 6ec9eb53 / 79651ff5 | “Điều gì xảy ra khi mở một tệp?”: 01–03,07,08 phân biệt hệ điều hành với logic ứng dụng, điều phối và lỗi chưa rõ nguyên nhân (L0–3). “Hai kết quả”: 11,12 phân biệt kết quả nhập và thông báo/kênh (L2–3). “Nhận biết đúng môi trường” và ví dụ kiểm thử: 04–06,09,10 đối chiếu bản cài, ngôn ngữ và cỡ chữ (L1–3). |
| 04 files-folders-paths | 1 | 840cc5be / 88b0f85b / ee8ebe5c | “Đường dẫn”: 03–05,07,10 lần theo mốc, phân biệt tên và vị trí (L1–2). “Tên gần đúng”: 01,02,06 nhận diện đuôi, định dạng, giới hạn của metadata (L0–2). “Đọc được không đồng nghĩa ghi được”: 08,09,11,12 kiểm nguồn, đích, bản cũ và dữ kiện khi xuất lỗi (L2–3). |
| 05 programs-processes-resources | 1 | e5f43e22 / 8ed75924 / 40d6b645 | “Từ chương trình đến tiến trình”: 01,02,07,11 phân biệt đã cài, nền, cửa sổ và lịch sử (L1–3). “Chậm, treo và thoát”: 03–05,09,12 tách đồng hồ chờ, bằng chứng phản hồi và thông báo thoát (L2–3). “Chỉ quan sát”: 06,08,10 chọn cách ghi mốc, đối tượng và trạng thái ban đầu (L1–3). |
| 06 permissions-system-context | 1 | 4118f6e0 / 395fc4e6 / 4c6ddb73 | “Ba lớp”: 01–05,09 ai được làm gì với tài nguyên nào, xác thực, vai trò, quyền tối thiểu (L1–3). “Từ ‘không có quyền’…”: 06–08,10–12 đối chiếu hai ca, điều kiện giữ nguyên, lời giải thích và bằng chứng đã ẩn thông tin cá nhân (L2–4). |

Cùng bối cảnh nhưng không hỏi lại một điều: bài 1 nhận biết vai trò, bài 2 theo dõi dữ liệu và số đo, bài 3 tách dịch vụ khỏi chức năng, bài 4 tìm đúng tệp, bài 5 xét tiến trình theo thời gian, bài 6 kiểm tra quyền gắn với hành động và tài nguyên. Bài 3 câu 11 vẫn kiểm tra vai trò trung gian của hệ điều hành, chuyển từ nhận diện dịch vụ khi mở ảnh sang kiểm tra kênh sau khi nhập tệp. Bài 5 câu 07 phân biệt tên và danh tính tiến trình; câu 11 phân biệt bằng chứng hiện tại và lịch sử.

## Quyết định biên soạn

Đọc số theo mẫu `n01-<bài>-q<số>`. Giữ các câu có mục tiêu rõ và đáp án phân biệt được; sửa trên cùng mục tiêu nếu lựa chọn sai quá lộ, thiếu điều kiện hoặc cần vận dụng. Bản sửa tăng đúng một phiên bản vì thay tình huống, phương án hoặc điều kiện đánh giá; không dùng ngoại lệ trình bày. Không có mục tiêu mới cần thêm ID hay câu phải lưu trữ. Không đổi ID câu/phương án, loại, bài cha, mức beginner, trạng thái published, tham chiếu hay VI với EN dự phòng.

| Bài | Giữ nguyên | Sửa | Lý do chính |
| --- | --- | --- | --- |
| 01 | 01–06,09–13,15,17 | 07,08 từ v2 lên v3; 14,16,18 từ v1 lên v2 | Bỏ cách lặp nguyên câu dẫn ở đáp án; dùng tệp chuyển máy, màn hình phát video và ghi/phát âm thanh để phân biệt vai trò. |
| 02 | 01,11,12 | 02–10 | Đối chiếu cả hai bản khi lưu; phân biệt số đo toàn máy với ứng dụng, MB với MB/s, ngưỡng chấp nhận với thời gian đã đo. |
| 03 | 01,09 | 02–08,10–12 | Thay nhiễu không liên quan bằng nhầm lẫn giữa hai lớp, bản cài với bản mới nhất, cỡ chữ với kích thước hiển thị, quyền chung với kênh. |
| 04 | 01,05,06 | 02–04,07–12 | Dùng đường dẫn cụ thể, mốc thay đổi, hai tệp cùng tên; tách quan sát về bản cũ với suy đoán lỗi xuất. |
| 05 | Không | 01–12 | Không quy 8 giây là quá chậm khi chưa biết yêu cầu; phân biệt lúc bấm, lúc phản hồi, thời điểm lấy mẫu và bằng chứng thoát; không khẳng định công cụ đo không ảnh hưởng tài nguyên. |
| 06 | Không | 01–12 | Thay các phương án xa chủ đề bằng quyền có thật trong ví dụ, sửa phép so thay hai biến ở 07 và nêu tiêu chí đánh giá trước ở 08. |

Bài 2–6 chuyển v1 lên v2 ở các câu sửa. Năm câu chọn nhiều có tập đúng thay đổi theo các mệnh đề mới: 02-05, 03-06, 03-12, 05-12, 06-09. Không đổi lịch sử điểm hoặc phiên bản bài kiểm tra. Không dùng một thứ tự lựa chọn cố định làm tiêu chí chọn câu.

**Tự kiểm đầu vào → bản soạn:** 57 sửa, 21 giữ; 78 câu (18/12/12/12/12/12), 58 chọn một và 20 chọn nhiều, phiên bản v1/v2/v3 = 16/60/2. Đáp án đúng thuộc nhóm dài nhất theo số ký tự, tính cả đồng hạng, ở 44/58 câu chọn một trước sửa và 20/58 sau sửa. Đây là tín hiệu rà soát, không phải thước đo chất lượng. Mỗi câu nhiều lựa chọn yêu cầu chọn tất cả, có hai đáp án đúng. Không đổi sáu bài kiểm tra 5 câu hay bài chương 10 câu. Đây là so sánh với Git đầu vào, không phải kết quả nhập vào máy chủ.

## QP-04 · Rà soát giáo dục độc lập

AR-06 dùng GPT-6.3 Astra High, không tham gia biên soạn. Reviewer giải 78/78 câu trước khi đối chiếu đáp án (58 câu chọn một, 20 câu chọn đúng toàn bộ tập đáp án), đối chiếu đủ sáu cặp MDX/Summary và rà soát QED-01–12. Kế thừa nguồn CP đã được duyệt; không tuyên bố mở lại các URL bên ngoài. Bản tác giả: `ed2d4d9946d18eca196cbc6861961d9d956999e3`.

| Mức / câu | Phát hiện | Khắc phục đã kiểm tra lại |
| --- | --- | --- |
| P2 / 03-q08 | Báo cáo đúng có môi trường và đường dẫn chưa được đưa trong đề. | Đề nêu rõ Android 14, ứng dụng 2.4 và tệp mẫu; không suy nguyên nhân. |
| P2 / 06-q11 | Chưa phân biệt ghi đè với tạo tệp nhưng đáp án hỏi quyền tạo. | Cả hai tài khoản dùng Lưu bản sao với tên chưa tồn tại ở đích. |
| P3 / 05-q06 | Lời giải khẳng định quá mức rằng quan sát không đổi trạng thái. | Phân biệt quan sát với dừng/thay đổi tiến trình; tăng v1 lên v2 vì nội dung phản hồi đổi. |
| P3 / 01-q07 | Lời giải có thể khiến người đọc đếm sai thao tác. | Ghi rõ hai lần bấm Chụp rồi mở Cài đặt. |

Reviewer kiểm tra lại trên `cad9f31a41927cde8ed597eef8f6238a8c2221c5`: bốn mục đóng, 74 câu còn lại không đổi so với lần review đầu, không đổi tập đáp án trong lượt sửa và không còn vấn đề giáo dục trọng yếu.

## QP-05 · Kiểm chứng kỹ thuật

- Châu duyệt cập nhật test/fixture N01 ngày 17/12/2026, 12:18 và 12:25 ICT. Bỏ kỳ vọng version theo ID và số lượng của bộ câu hiện tại. Test đối chiếu số câu khả dụng với cấu hình 5/10, giữ kiểm tra ID, điều kiện phát hành, tập đáp án và ngưỡng điểm. Ca giả lập đổi đáp án kiểm tra từ chối sửa ngữ nghĩa giữ nguyên version, tăng version đúng cách, từ chối hạ version, chạy lại không đổi và điểm của bài làm đã khóa theo bản gốc. Fixture lấy số hàng câu hỏi từ đầu vào canonical; số domain/module/lesson/assessment/practice vẫn được kiểm tra độc lập. Không đổi runner/CI, engine, DB schema hay dữ liệu Practice.
- Trên bản sửa đã xác minh: Node 24.24.0, pnpm 11.29.1 frozen install, kiểm tra 481 tệp không có chẩn đoán, schema hợp lệ cho 78 câu, kế hoạch in-memory có 94 hàng thêm trên nền rỗng trước phát hành. Đây không phải kết quả ghi DB. Lần replay/dry-run trên DB dùng bộ kiểm tra dùng một lần của Database CI.
- Không xuất bản lên Hosted DEV, không đổi môi trường production. PR source và bước đồng bộ dữ liệu là hai mốc riêng.
