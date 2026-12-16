# Sổ tay biên soạn bài học · N01, Bài 2–6

**Đợt rà soát chất lượng #42 · LS v1.2 / CP v2.1.** Hướng dẫn nội bộ cho người viết và người kiểm, không thay đặc tả, không cấp quyền cho bài khác. Người đọc là người Việt mới học kiểm thử, chưa cần nền tảng IT. Chuẩn hóa khung trang và cách thể hiện một loại thông tin. **Mỗi bài được kể theo logic riêng của kiến thức.**

## 1. Nguồn đối chiếu và cách xử lý khác biệt

Đường dẫn tính từ gốc kho. Mốc phê duyệt vòng này: dev `d8cc676f645d461bb8ac8f28d34335a51b5c2fc3`; tiếp tục từ đầu PR `3f89671a45f5a60d0e81a609e66586edced91e16`. Giữ bằng chứng vòng trước theo đúng SHA cũ. LS v1.2 và CP v2.1 thay quy định cũ về độ dài Summary, hồ sơ nguồn và cách gửi bằng chứng.

- **Phạm vi:** `AGENTS.md` (bổ sung CP v2.1), `engineering/implementation-status.md` (N01-LESSON-STANDARDIZATION và sửa đổi ưu tiên, năng lực), `sources/specifications/n01-lesson-standardization.md` v1.2, LS-01–07 và điều chỉnh chất lượng 16/12, blob `628563028a0825f3c897f914145b50ee83a8f400`. Tiếp tục duy nhất `content/n01-lesson-standardization`, PR #42 vào dev, giữ nguyên phê duyệt ban đầu và xét cả năm bài cùng nhau. Kiểm tra điểm bàn giao UI-FEEDBACK-01 trước khi tiếp tục theo hàng đợi. Không tạo nhánh, PR, lịch hay tác vụ mới.
- **Phương pháp:** trong `sources/specifications/content-architecture/`, `content-production-workflow.md` v2.1 CP-01–09, CP-R01–12, REF-01–04, PED-01–04, VIS-01–02, SUM-01, EDU-01–10, blob `d225e397011fd28634e0ba7c610e65cafb85ee56`; `lesson-architecture.md` CA-02.4 v0.4 §§1–4,6; `lesson-content-design-system.md` v1.4 §§1–10 (giữ phép đo v1.2 và thứ tự v1.3, §10 bỏ cách hiểu theo khuôn); `engineering/content-authoring-guide.md` v1.16 §§2–7 và các bổ sung Lesson, CP. Các mục cũ mô tả nội dung cần dạy, không ép tiêu đề hay tình huống mở đầu. Thứ tự sau thân bài xem §2 dưới đây.
- **Nội dung và giao diện:** cùng thư mục kiến trúc, `product-terminology.md` v0.3, `navigation-routing.md` v0.6, `interactive-content-architecture.md` CA-02.5 v0.1 §§1–3, `question-bank-assessment.md` CA-03 v0.4, `media-references-pdf.md` CA-05 v0.1 §§1–2,7, `versioning-i18n.md` CA-06 v0.3, `validation-acceptance.md` CA-08 v0.2; `sources/specifications/ui-color-foundation.md` v1.0 §§1–2. Giữ ngôn ngữ, phiên bản, liên kết, quyền sử dụng và kiểm tra cả nội dung, đánh giá, tương tác, kỹ thuật, trải nghiệm.
- **Mục tiêu và tiền lệ:** trong `sources/specifications/`, `n01-content-production.md` v1.0 §§1–2, `n01-content-delivery-v1.1.md` §§1–2, `content-module-delivery-workflow-v1.1.md`, `n01-content-review-overview-lesson-01.md`, `n01-lesson-01-refinement.md` v1.0 kèm bổ sung. Dùng định danh và quan hệ hiện hành, không chép đường dẫn minh họa, không chuyển về draft hay kế thừa quyền import cũ. `lesson-pdf-pipeline.md` v2.1 PDF-01–05, 06.1 và bổ sung Summary cô đọng, blob `cabc49a4c87b6f8f49fbd3406e65c680195f2eec`; ngoại lệ LS-03 chỉ áp dụng cho năm ứng viên ở đây.
- **Thực thi:** trong `engineering/`, `development-workflow.md` v1.10 §§3–5,7–8, `coding-conventions.md` v1.8 §§2–9, `prompts/mit-scheduled-execution.md` v1.6, `review-findings.md`, `agent-roles.md` v1.1, `multi-agent-execution-protocol.md` v1.2 MA-01–05, `agents/{role-framework,research-agent,task-assignment-contract,knowledge-gap-protocol}.md` và hồ sơ vai trò tương ứng. Theo sửa đổi MA-02 `e4b2b6e2` và hàng đợi, giới hạn cũ một trợ lý trong LS/CP và AR `871c19e8` đã được thay (AR hiện tại `f53d7726`): tối đa ba trợ lý hoạt động **toàn dự án**, thấp hơn nếu quyền thực, cách ly hoặc giới hạn riêng yêu cầu. Không tự tăng số tác vụ cha. Chỉ song song phần độc lập sau khi xác minh đầu vào, không ghi đè tệp hay dùng chung tài nguyên kiểm thử có thể thay đổi.
- **Cách làm:** đối chiếu `.agents/skills/testerlab-{content-authoring,frontend-design,astro-react,ui-accessibility,browser-qa,pr-review}/SKILL.md`. Mít điều phối, nắm Git, xác minh mọi bàn giao trên tệp thật. Không ủy quyền lồng, Work/Codex, chi phí mới, tự duyệt, tự merge hay thao tác hosted. Báo xung đột thực chất cho PO/Kiến trúc sư thay vì suy quyền từ tài liệu cũ.

## 2. Phần cố định và phần người viết quyết định

**CP-R03, CP-R07, CP-R09.** Shell giữ header, breadcrumb, sidebar, mục lục, đầu bài, bookmark và PDF. Trong MDX đặt mục tiêu đo được ở đầu bài, sau lời dẫn ngắn nếu cần. Sau phần kiến thức là Ghi nhớ. Layout tiếp quản **Tài liệu tham khảo → Kiểm tra kiến thức → Thực hành liên quan nếu có → trước/sau**. Giữ quan hệ thật và trạng thái không có nội dung khi áp dụng. Không viết thêm bản sao nhãn, câu hỏi, nút hoặc điều hướng.

**CP-R01, CP-R02, CP-R05, CP-R06, CP-R12.** Giữa mục tiêu và ghi nhớ, để câu hỏi mà người học cần trả lời dẫn dắt cách giải thích. Có thể vào thẳng khái niệm, dẫn bằng văn xuôi hay đặt tình huống khi thật sự có ích. Không bắt buộc chuỗi định nghĩa → ví dụ → góc nhìn Tester, số phần, tiêu đề, hình, thẻ, số trang hay độ dài giống nhau. Ví dụ đặt ngay chỗ nó gỡ nhầm lẫn. Lặp một bối cảnh khi nó làm rõ mối liên hệ, rồi thử chuyển cách suy luận sang bối cảnh khác; đổi tên tệp trong cùng kịch bản chưa phải chuyển ngữ cảnh.

Trong `website/src/content/`, đối chiếu **cả** `docs/learn/newbie/computer-os/_computers-hardware-software.mdx` (blob `83254d07`) và `summaries/newbie/n01/computers-hardware-software.vi.md` (blob `020911d4`). Bản v2 dùng một tình huống chụp ảnh xuyên suốt, đối chiếu các vai trò và kết thúc bằng cách kiểm tra lại thay vì kết luận từ ảnh xem trước. Summary đủ để đọc độc lập; web mở rộng bằng câu hỏi, đối chiếu, hình và lập luận. Không chép lại tình huống đó một cách máy móc. Giữ nguyên cả hai tệp và `_index.mdx`.

Bản ghi hiện hành: `domainId: newbie`, `moduleId: newbie-n01`, `locale: vi`, `status: published`, `version: 1` cho từng bài dưới đây. ID bài là `newbie-n01-` nối với slug, **không** phải tên thư mục route. Đối chiếu lại ID, tiêu đề, thứ tự, quan hệ, phiên bản trước khi ghi.

**Các đích cần đạt, không phải dàn ý** (LS v1.1, mục Lesson-specific targets). Gợi ý dưới đây chỉ định hướng nghiên cứu, chưa thay thế nguồn chuyên môn:

- **L02 · `cpu-ram-storage`.** Khi mở, dùng rồi lưu tài liệu, vì sao cần cả CPU thực thi chỉ dẫn, RAM làm việc và lưu trữ SSD/HDD? Nối hoạt động đọc/ghi I/O với cách hiểu MB/GB/TB, %, MB/s; luôn chỉ rõ đo gì, ở đâu, lúc nào. Mô hình giản lược không phải lịch thực thi hay chẩn đoán từ một chỉ số.
- **L03 · `operating-systems`.** Theo một yêu cầu của ứng dụng di động qua lớp dịch vụ hệ điều hành để hiểu vai trò quản lý tiến trình, bộ nhớ, tệp, thiết bị và quyền. So với máy tính để bàn; đối chiếu phiên bản ứng dụng, hệ điều hành và cài đặt khi xét tương thích. Không đi sâu kernel, driver hay lời gọi hệ thống.
- **L04 · `files-folders-paths`.** Tìm đúng bản mẫu giữa những tệp trùng tên. Phân biệt tên, đuôi và định dạng thường gặp (.txt, .jpg/.png, .mp4, .csv, .pdf, .zip), kích thước và thông tin mô tả. So gốc với mốc tra cứu, tuyệt đối với tương đối, quy tắc hoa/thường tùy môi trường. Giải thích thao tác cơ bản, chỗ trống và đọc/ghi; đuôi không chứng minh nội dung.
- **L05 · `programs-processes-resources`.** Khi đóng cửa sổ trình duyệt, điều gì có thể vẫn chạy? Dùng vòng đời từ khởi chạy, hoạt động, chạy nền tới kết thúc để tách chương trình, tiến trình, cửa sổ. Đặt quan sát tài nguyên theo thời gian cạnh biểu hiện chậm, treo, thoát bất thường. Cửa sổ biến mất chưa chứng minh crash. Không ép dừng tiến trình.
- **L06 · `permissions-system-context`.** Tại sao hai người thử cùng thao tác gửi tệp trong ứng dụng nhắn tin lại thấy khác nhau? Phân biệt quyền tệp, quyền hệ điều hành cấp cho ứng dụng và quyền trong ứng dụng; xác thực với kiểm tra quyền, tài khoản thường với quản trị và quyền tối thiểu. **Môi trường là kiến thức cần dạy**: giải thích tác động của thiết bị, phiên bản hệ điều hành/ứng dụng, thiết lập vùng và cấu hình, vai trò, trạng thái quyền, dữ liệu thử. Dùng bản ghi mẫu cho thấy yếu tố nào cần giữ, yếu tố nào cần đối chiếu để tái hiện, bước thực hiện, mong đợi theo yêu cầu, thực tế và bằng chứng đã ẩn thông tin riêng tư. Không chỉ liệt kê trường, tóm tắt lại cả chương hoặc hướng dẫn vượt quyền.

## 3. Từ nguồn đến bản thảo

**Quy trình nội bộ, không phải trình tự các mục trong bài.** Mỗi bàn giao ghi vai trò, chuyên môn, đối tượng, revision, đầu vào đã kiểm, phạm vi đọc/ghi, công cụ thực có, giới hạn, đầu ra và tiêu chí theo hợp đồng phân công. Mít kiểm và khóa bản bằng commit/blob hoặc SHA-256 trước khi dùng ở bước sau. Nếu sửa nguồn, mở lại các phần phụ thuộc và kiểm lại.

1. **CP-01 · AR-01 nghiên cứu quy tắc.** Kiểm sổ tay này một lần cho cả đợt với mã, gallery và L01; ghi dấu vân tay bản đã soát. Không lặp lại toàn bộ khảo sát cho mỗi bài.
2. **CP-02 · AR-01 nghiên cứu kiến thức, nhiệm vụ riêng.** Dùng lại phần đã kiểm trong `engineering/n01-lesson-research.md`. Chỉ bổ sung ghi chú nội bộ nếu cần để kiểm một khoảng trống; không yêu cầu hồ sơ hoặc danh sách nguồn mới. Đọc mục tiêu, bản thảo, `question-bank/newbie/n01/`, `website/src/content/{assessments,practices}/` đúng phạm vi. Nối mục tiêu → ý được đánh giá → cơ chế, điều kiện, giới hạn → nguồn → vị trí dạy trong Summary và MDX. Theo **CP-R11**, ngân hàng là độ phủ tối thiểu, không phải nguồn chứng minh hay trần kiến thức. Không chép đáp án hoặc sửa đánh giá.
3. **CP-03 · AR-02.** Lập kế hoạch dạy riêng từng bài: người đọc đã biết gì, vướng ở đâu, cần hiểu quan hệ nào trước, vì sao cách kể phù hợp, ví dụ nào kiểm tra khả năng áp dụng. Đặt năm kế hoạch cạnh nhau. Nếu thay danh từ mà toàn bộ diễn biến vẫn dùng được, xem lại lý do sắp xếp, không chỉ đổi tiêu đề.
4. **CP-04 · AR-03.** Từ hồ sơ và kế hoạch đã kiểm, viết và chốt dấu vân tay từng Summary ứng viên trước khi triển khai MDX. LS-03 cho phép hai bản ứng viên trên cùng PR trước khi duyệt chung; không thay quyền duyệt kiến thức của PO/Kiến trúc sư. Giải thích sâu hơn trong mục tiêu đã duyệt giữ phiên bản. Phát hiện thay đổi thực chất về kiến thức, mục tiêu, phiên bản hoặc đánh giá: nêu ảnh hưởng, xin quyết định, tiếp tục phần độc lập.
5. **CP-05–07 · AR-04, AR-05 và AR-03.** Ghi lựa chọn trình bày theo khái niệm, lợi ích và phương án đọc tương đương. Kiểm khoảng trống thành phần trước khi viết MDX (§5). **CP-R08:** nếu nhu cầu ngữ nghĩa có thể dùng lại mà Markdown, biến thể sẵn có và hình riêng không đáp ứng, nêu trường hợp, giới hạn hiện tại, nơi sẽ dùng, API/slot/biến thể, token, khả năng tiếp cận, kích thước, theme, locale, tương thích, gallery, kiểm thử và phạm vi xin duyệt. Chọn cách hiện có an toàn hoặc chặn riêng phần thiếu. Không triển khai đề xuất trong #42.

**KG-01–06 · mọi vai trò.** Ghi câu hỏi chưa chắc, tác động, phiên bản và bằng chứng cần có. Với sản phẩm, đọc đúng mã/đặc tả và ghi đường dẫn, revision, dòng hoặc phép thử. Với kiến thức bên ngoài, mở tài liệu gốc, ưu tiên chuẩn và tài liệu nhà cung cấp đúng nền tảng, đối chiếu thêm khi mâu thuẫn; không dựa vào đoạn trích tìm kiếm. Ghi tên, URL, mục, ngày truy cập, điều kiện, khẳng định được hỗ trợ và giới hạn. Phân biệt sự kiện đã xác minh, quan sát, suy luận, giả định minh họa. Dùng dữ liệu mẫu an toàn; không sao chép nội dung, ảnh hay thông tin cá nhân. Khi bằng chứng thiếu, thu hẹp, bỏ hoặc trình Mít kèm nguồn đã thử, lựa chọn và khuyến nghị. Chuyển nhật ký RESOLVED/OPEN/BLOCKED, phạm vi cần kiểm lại, hạn chế và NOT_RUN nếu thiếu công cụ; Mít và người kiểm mở lại nguồn, không chấp nhận chỉ vì tên vai trò.

**Thuật ngữ và ví dụ.** Viết câu tiếng Việt tự nhiên; giới thiệu thuật ngữ chuyên môn tiếng Anh đúng ngữ cảnh, giải nghĩa tiếng Việt ngay sau lần đầu. Giải thích chữ viết tắt và đơn vị trước khi dùng để suy luận. Dùng nhất quán trong cả hai bản, không lặp chú giải máy móc hay dùng thuật ngữ thay cho định nghĩa. Tách điều nhìn thấy, mong đợi có căn cứ, giả thuyết và thông tin còn thiếu. Không yêu cầu lập trình, cài thêm công cụ hay quyền quản trị. Giao diện dùng Chủ đề, Chương, Bài học, Ôn tập, Thực hành; không lộ ID nội bộ. Giữ tiếng Việt và nhãn dự phòng khi giao diện là tiếng Anh, không tạo bản dịch dở dang.

**Nguồn cho người học (REF-01–04).** Mỗi danh sách cuối bài (MDX và PDF riêng) ưu tiên 2–3 nguồn, tối đa 5 URL khác nhau. Chọn nguồn có uy tín, dễ tiếp cận và bao quát nội dung chính. Ưu tiên tiếng Việt khi có nguồn đáng tin và phù hợp, nếu không dùng tiếng Anh. Đặt liên kết trong câu khi nó thực sự giúp hiểu một điểm khó, kiểm chứng một nhận định phụ thuộc nền tảng/phiên bản hoặc đọc tiếp. Dùng chữ liên kết có nghĩa và tránh lặp; không chèn liên kết theo mật độ. Kiểm chứng vẫn cần ngay cả khi không đưa nguồn ra trang.

## 4. Summary: bản ghi nhớ đọc độc lập (SUM-01)

Thử đóng website. Người học có thể nhìn lướt để nhớ lại ý chính, phân biệt thuật ngữ và nêu điều kiện quan trọng mà không cần mở lại bài không? Giữ cơ chế cốt lõi và một ví dụ nếu nó giúp ôn; dùng bảng, danh sách ngắn hoặc mô hình chữ khi rõ hơn. Kịch bản đầy đủ, ví dụ chuyển ngữ cảnh và cách tái hiện đặt trong MDX. Không kéo dài theo Bài 1, cũng không rút chữ theo số trang bất chấp nghĩa. Đây là tài liệu ôn lại, không phải giáo trình thứ hai.

Một bản duy nhất tại `website/src/content/summaries/newbie/n01/<slug>.vi.md`. Mẫu **định danh**, không phải nội dung mẫu để xuất bản:

```yaml
---
lessonId: newbie-n01-cpu-ram-storage
domainId: newbie
moduleId: newbie-n01
slug: cpu-ram-storage
title: CPU, RAM và bộ nhớ lưu trữ
locale: vi
version: 1
---
```

Chỉ bảy trường này. Đối chiếu cả tiêu đề và version với bài đang phục vụ: kiểm tra định danh cho phép nguồn đi trước MDX, nên `pdf:validate` một mình không chứng minh PDF đang dùng đúng phiên bản. Nội dung: ý chính, thuật ngữ và mối liên hệ thiết yếu, điều kiện hoặc ví dụ ngắn khi cần, nguồn chọn lọc. Không bắt buộc một loạt đề mục cố định. Không phải dàn ý, đặc tả, lời giải hay bản sao toàn trang. Dùng Markdown thường; tiêu đề tài liệu do mẫu PDF tạo, nếu có đề mục thì dùng từ H2. Dùng chữ thật cho thuật ngữ, chẳng hạn **File extension (phần mở rộng tên tệp)**, không nhúng component. Tránh bảng dài khó đọc, mỗi ô nên ngắn; trình phân tích cho phép 1–8 cột. Đường dẫn tham khảo HTTP(S) tuyệt đối không chứa thông tin đăng nhập; ưu tiên HTTPS. Dùng đoạn, nhấn mạnh, danh sách, bảng GFM, mã và trích dẫn được hỗ trợ. Không HTML, JSX, import, script, Mermaid trực tiếp, ảnh mạng hoặc đường dẫn tài sản ra ngoài thư mục. Nếu thật cần ảnh PDF, dùng PNG/JPEG/SVG hợp lệ ở cạnh Summary hoặc thư mục con, có mô tả ngắn; tổng ảnh tối đa 3 MiB, tệp Markdown tối đa 256.000 byte.

Hợp đồng tại `website/src/features/pdf/`: `adapters/node/{parseSummary,readSummaries}.ts`, `core/{summary,reconcile,markdown,safeResources}.ts`, `templates/lessonSummary.ts`, `DownloadLessonPdf.astro`. Nút trong `website/src/features/learning/LessonHeader.astro` chọn theo ID, ngôn ngữ nội dung và phiên bản; chỉ tải khi người học yêu cầu. Không tạo URL PDF tĩnh hay sửa renderer.

## 5. Soạn MDX bằng đúng thành phần có sẵn

Hợp đồng đối chiếu theo `website/package.json`: pnpm 11.29.1, Astro 7.5.0, Starlight 0.43.2, `@lucide/astro` 1.89.0, pdfmake 0.3.16. Ưu tiên Markdown và Astro, giữ tô màu và sao chép mã gốc của Starlight. Không dùng HTML thay thế thành phần, kiểu nội tuyến, CSS riêng, React island tự tạo hay phụ thuộc mới.

Tệp `website/src/content/docs/learn/newbie/computer-os/_<slug>.mdx`. Giữ metadata và quan hệ đã duyệt. Đọc `website/src/features/content/{contentSchemas,referenceSchema}.ts`: nguồn nằm trong `references` với `title, url, type, provider, language, access, importance`; chỉ thêm `verifiedAt` dạng ngày ISO khi đã kiểm tra. Không tự dựng khối nguồn cuối bài. Trong `website/src/features/learning/`, `CanonicalLearningPage.astro` cùng `LessonLayout.astro` sở hữu đầu trang, **thân bài → tài liệu tham khảo → kiểm tra kiến thức → thực hành liên quan nếu có → trước/sau**. `ResourceLinks.astro` là lớp trình bày liên kết dùng chung, không phải nơi tự khai báo lại quan hệ. Bài cuối nối tiếp Kiểm tra cuối chương. Không thêm H1, nút PDF, quiz hay đường dẫn tĩnh thay cho registry.

Dùng import đúng vị trí từ các MDX trên; chỉ lấy những thành phần thực sự cần:

```mdx
import Term from "../../../../../features/learning/Term.astro";
import LearningBlock from "../../../../../features/learning/content/LearningBlock.astro";
import LearningCallout from "../../../../../features/learning/content/LearningCallout.astro";
import Definition from "../../../../../features/learning/content/Definition.astro";
import ConceptGrid from "../../../../../features/learning/content/ConceptGrid.astro";
import ConceptCard from "../../../../../features/learning/content/ConceptCard.astro";
import Figure from "../../../../../features/learning/content/Figure.astro";
import { File, Search } from "@lucide/astro";
```

Các đoạn rời dưới đây minh họa API trong `features/learning/Term.astro` và `features/learning/content/*.astro`, không tạo thành một bộ khung để chép sang mỗi bài. Giữ dòng trắng giữa thẻ và Markdown trong slot; tránh bọc đoạn Markdown bằng `<p>`. Dùng H2/H3 tự nhiên, giữ neo đang được tham chiếu; đừng giả định mọi H2 do Astro tạo đều được `getHeadings()` thu thập. Kiểm tra TOC thực tế.

```mdx
<LearningBlock kind="objectives" locale="vi" id="mục-tiêu" label="Mục tiêu">

- Phân biệt điều quan sát được với giả thuyết cần kiểm tra.

</LearningBlock>

<Definition term="Draft" gloss="bản nháp" locale="vi">

Bản đang chỉnh sửa, chưa phải bản cuối cùng.

</Definition>

Đối chiếu <Term term="Revision" gloss="lần sửa đổi" locale="vi" /> ở hai nơi.

<LearningCallout variant="example" locale="vi">

Bạn đổi tên một bản nháp. Sau khi mở lại, bạn vẫn thấy tên cũ.

</LearningCallout>

<LearningCallout variant="mistake" locale="vi" misconception="Tên cũ chứng tỏ mọi thay đổi đã mất.">

Mở lại đúng bản mẫu, đối chiếu cả tên và nội dung trước khi kết luận.

</LearningCallout>

<LearningBlock kind="takeaways" locale="vi" id="ghi-nhớ" label="Ghi nhớ">

- Ghi nhận điều đã kiểm tra và điều còn chưa biết.

</LearningBlock>
```

- `LearningBlock` cần `kind`, `locale`, `id` duy nhất; `label` tùy chọn. Giữ neo đã có, kể cả dấu tiếng Việt. Dùng danh sách Markdown một cột, không tự thêm nhãn hoặc dấu kiểm. `Definition` dùng slot giải thích với ngữ nghĩa `dl/dt/dd`; thuật ngữ ngắn trong câu dùng `Term`. Cả hai nhận `term` tiếng Anh, `locale` theo nội dung, `gloss` tùy chọn, chỉ hiện khi `locale="vi"`. Tên tiếng Anh đậm 600, chú giải tiếng Việt bằng chữ thật cỡ 0,875em.
- `LearningCallout`: chỉ `scenario` có thể thêm `label` và `icon` (ví dụ `<LearningCallout variant="scenario" locale="vi" icon={File}>…</LearningCallout>`); `example` làm rõ một ví dụ; `tester` chỉ ra cách kiểm; `mistake` nhận `misconception` là một chuỗi, phần đối chiếu đúng đặt trong slot. Nếu không có cặp rõ ràng thì dùng dạng đơn. Không tô đỏ giả thuyết chưa kiểm chứng.
- **ConceptComparison là cách ghép**, không có tệp `ConceptComparison.astro`. Hai `ConceptCard` trực tiếp trong một `ConceptGrid`; dùng nhãn rõ, không phụ thuộc màu. `default` cho văn bản ngắn, `illustrated` cho vật thể có hình biểu trưng phía trên, `compact` cho phân nhóm hoặc đối chiếu. Chỉ `title` bắt buộc trên thẻ; nếu thêm chú giải, đặt `glossLang` đúng ngôn ngữ. `example` là chuỗi tùy chọn ở cuối thẻ.

```mdx
<LearningCallout variant="tester" locale="vi">
  <ConceptGrid>
    <ConceptCard variant="compact" title="Điều thấy được" icon={Search}>

Sau khi mở lại, tên hiển thị chưa đổi.

    </ConceptCard>
    <ConceptCard variant="compact" title="Điều cần kiểm tra" icon={File}>

Có mở lại đúng bản vừa sửa không?

    </ConceptCard>

  </ConceptGrid>
</LearningCallout>
```

Nhiều thuộc tính cùng trục so sánh → bảng Markdown có tiêu đề cột. Nếu cần cuộn ngang, dùng đúng vùng có tên và focus bàn phím như Bài 1 (wrapper theo hợp đồng CSS, không thay bảng bằng div); tuyệt đối không để cả trang cuộn ngang.

```mdx
<div class="lc-table-scroll" role="region" aria-label="Hai lần quan sát bản mẫu" tabIndex="0">

| Thời điểm      | Tên hiển thị |
| -------------- | ------------ |
| Trước khi đóng | Bản mới      |
| Khi mở lại     | Bản cũ       |

</div>
```

Hình cần nhãn đọc được ở màn nhỏ, mô tả truyền tải thông tin và chú thích khác với alt. Dùng `Figure` với **một** trong hai lựa chọn: `image` gồm `src, width, height, alt`, hoặc slot sơ đồ có ngữ nghĩa. Ví dụ với tài sản hiện hữu ở Bài 4:

```mdx
import pathTree from "../../../../../assets/learning/newbie/n01/path-tree.svg";

<Figure
  image={{
    src: pathTree.src,
    width: 360,
    height: 192,
    alt: "Trong testerlab có thư mục mau chứa tệp anh.jpg.",
  }}
  caption="Từ thư mục mốc testerlab, đường dẫn tương đối là mau/anh.jpg."
/>
```

Nếu dùng `lc-flow` trong slot, cung cấp `role="img"` và `aria-label` mô tả quan hệ; biểu tượng trang trí `aria-hidden="true"`. Kiểm tra khi khối hẹp hơn 38rem: các nút xếp dọc, mũi tên trực tiếp xoay. Không dùng hàng mũi tên cho nhóm không có quan hệ hướng. Không chế tác CSS/JS cho từng bài hoặc tạo hệ thống sơ đồ. Tương tác chỉ khi làm rõ mục tiêu: `website/src/features/learning/interactive/InteractiveBlock.astro` nhận `definition` (`id`, `engineKey`, `engineVersion`, `config`) và `locale`; `interactiveRegistry.ts` chỉ có `step-flow` và `range-simulator` v1; ID duy nhất, cấu hình hợp lệ, nêu dữ liệu giả lập, có hướng dẫn tĩnh, bàn phím và đặt lại. Không mô phỏng quan hệ tài nguyên giả, không ghi tiến độ. Nội dung tĩnh đủ tốt thì không thêm tương tác.

## 6. Cổng kiểm tra độc lập và bàn giao

### CP-08 · AR-06: kiểm tra khả năng học (CP-R10)

Đọc từng Summary không dựa vào MDX, rồi đối chiếu cả hai với hồ sơ và nguồn gốc. Người không tham gia viết kiểm khi có thể; nếu chỉ tự kiểm, ghi rõ giới hạn và chuyển PO quyết định. Với từng phát hiện ghi vị trí, thực tế, điều cần đạt, bằng chứng, mức độ, ảnh hưởng, cách sửa và kết quả kiểm lại. Xem chéo cả năm bài, gồm các điểm sau:

| Điểm rà | Bằng chứng cần tìm |
| --- | --- |
| F01 P2 | MDX dạy đủ tiền đề để người mới giải thích điều gì xảy ra và vì sao; PDF giữ đủ ý cốt lõi để ôn độc lập, không ép độ dài. |
| F02 P2 | Đối chiếu các lần đầu dùng thuật ngữ, nghĩa tiếng Việt, ký hiệu và cách dùng lại giữa hai bản. |
| F03 P2 | Giải thích được mối liên hệ giữa các khái niệm, tách mô hình giản lược khỏi bảo đảm thực tế. Không cần đoán ý mũi tên. |
| F04 P3 | Dẫn được ví dụ khác bối cảnh vẫn áp dụng được cách suy luận; không lặp thao tác mở/lưu ảnh làm ví dụ chính khắp chương. |
| F05 P3 | Có căn cứ kiểm chứng ý quan trọng, đúng nền tảng và giới hạn. Nguồn cuối bài chọn lọc; liên kết trong câu chỉ khi có ích. |
| F06 P2 | Từ MDX L06, người khác có thể thử lại hai vai trò và ghi nhận kết quả an toàn; Summary chỉ cần nhớ được biến cần giữ và biến cần so. |
| F07 P2 | Trình tự từng bài có lý do sư phạm, không phải cùng dàn ý đổi tên. Bố cục chung vẫn đúng. |

Đối chiếu EDU-01–10: mức độ cho người mới, giọng dạy tự nhiên, tiền đề trước thuật ngữ, giải thích bằng ví dụ/hình có ý nghĩa, chuyển ngữ cảnh, bỏ dè dặt lặp lại, nguồn chọn lọc, dẫn chứng đúng chỗ, Summary cô đọng và thuật ngữ nhất quán. Newbie dạy kiến thức nền trước, sau đó mới vận dụng kiểm thử; không dùng tỷ lệ từ hay số trang làm điều kiện đạt. Giữ điều kiện kỹ thuật ảnh hưởng kết luận và trình bày mỗi đoạn một ý chính.

### CP-09 · AR-07: kiểm tra kỹ thuật và hiển thị

Chuẩn từ `website/src/features/learning/content/lessonContent.css`, `website/src/styles/tokens.css`, bộ mẫu `website/tests/fixtures/learning/{README.md,gallery.mdx,smoke.mjs}`. Đo ở cỡ gốc 16px và thử phóng to; đây là tiêu chí kiểm tra, không phải đề nghị gắn kiểu nội tuyến.

- Giới hạn đọc 880px, lề ngang di động 16px. Be Vietnam Pro, JetBrains Mono cho mã, Lucide. Cỡ chữ/chiều cao dòng: H1 30/40, H2 24/32, H3 20/28, H4 18/26, thân 16/28, tiêu đề thẻ 16/24, mô tả 15/24, bảng và mã trong dòng 14/22, chú thích 13/20. Khoảng trước/sau H2 40/16, H3 24/12, hình 24/24; đoạn 16, mục danh sách 8.
- Nền đọc trung tính, chữ `--tl-text` và `--tl-muted`, liên kết `--tl-link`. Ví dụ và ô biểu tượng dùng `--tl-accent-surface-subtle`; không dùng màu đang chọn để trang trí. Kiểm cả hai giao diện, độ tương phản, dấu hiệu ngoài màu và focus rõ.
- Mục tiêu: dấu chấm gốc không đè dòng. Định nghĩa: nhãn, thuật ngữ và thân thẳng mép. Tình huống: biểu tượng cùng hàng nhãn, nội dung bên dưới rộng toàn hàng. Thẻ cùng hàng có mép trên/dưới ngang nhau dù độ dài khác nhau; không cố định chiều cao. Nhầm lẫn có cấu trúc: **tối thiểu 16px** từ tiêu đề tới nhóm đầu, **8px** từ nhãn tới thân, **16px** giữa hai nhóm; dấu X và dấu kiểm đi kèm chữ. Không chèn khoảng trắng thủ công để chữa lỗi chung.

**Trên đúng bản tích hợp cuối, thu bằng chứng mới. Dưới đây là yêu cầu, không phải kết quả đã đạt:**

1. Từ `website/` dùng Node 24 và pnpm đã ghim: `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm format:check`, `pnpm validate:content`, `pnpm pdf:validate`, `pnpm test`, `pnpm build`, `pnpm verify:artifact`. Trong checkout đúng commit, chạy `pnpm content:manifest --source-revision "$(git rev-parse HEAD)"`; so sánh `contentDigest` với nền và giải thích riêng `sourceRevision`. Không sửa manifest bằng tay hoặc đồng bộ dữ liệu hosted. Kiểm tra diff không chạm Bài 1, Tổng quan, bank, đánh giá, thực hành, engine, CSS, schema, lockfile hay tệp sinh.
2. Chạy preview cục bộ, `pnpm smoke` và kiểm thử liên quan; thử gallery tách biệt theo README cùng `node tests/fixtures/learning/smoke.mjs`. Không đưa fixture vào bản phục vụ. Kiểm cả trang học thật, không dùng gallery thay thế. Không mô phỏng ngân hàng hoặc báo đạt khi luồng thật không chạy.
3. Cho từng bài, kiểm đường dẫn `/learn/newbie/computer-os/<slug>/` và bản có tiền tố `/en`, 320/390/768/1024/1440px, sáng/tối, trạng thái sidebar/TOC và chiều rộng thực. Đối chiếu một H1, liên kết neo có đích, danh sách, bảng, mã, sơ đồ, tiêu điểm, bàn phím, nội dung khi thiếu JS, ngôn ngữ dự phòng, Quiz và Thực hành theo quan hệ thật, điều hướng trước/sau. Kiểm hồi quy Bài 1 và Tổng quan. Lưu ảnh trọn trang và khối chính có SHA, route, viewport, theme, locale và trạng thái; không gọi giả lập là thiết bị thật.
4. Kiểm **tải thực** từng PDF: không yêu cầu tài nguyên Summary, renderer và phông PDF trước khi bấm; sau bấm đúng `/lesson-summary-data/<id>/vi-v1.json`, tên `<slug>.vi.v1.pdf`, nhãn dự phòng VI trên giao diện EN. Mở PDF kiểm tiêu đề, dấu tiếng Việt, đoạn chữ chọn được, ví dụ, liên kết, bảng, ngắt trang và chân trang; không để chữ bị cắt. Kiểm từng trang, chữ nhúng, glyph, liên kết bấm được, hàng bảng và đề mục ở ranh giới trang, số trang, khả năng đọc. Ghi số trang/kích thước để đối chiếu và nêu giới hạn kiểm thử. Tệp kiểm tra ngoài Git, không phát hành qua `dist/`.
5. Ma trận từng bài: ID/URL, Summary/version/dấu vân tay, hồ sơ và nguồn thực, độ phủ, lý do chọn thành phần, ảnh/PDF, lỗi và lần kiểm lại. Báo cáo LS-06 ghi phân công và xác minh thực tế, giới hạn, kể cả việc chưa chạy. Đối chiếu Website CI và Database CI trên SHA cuối; không bỏ qua lỗi do nhánh nền hoặc sửa ngoài phạm vi. Tách bằng chứng cục bộ, CI và hosted.

### AR-08 và Mít · chốt đúng revision

Người rà soát không tham gia viết kiểm chéo toàn bộ bản tích hợp và các phát hiện còn mở. Mít xác minh lại trên đúng SHA, gửi riêng cho PO năm PDF thực đã kiểm và ảnh phần bị ảnh hưởng; không bắt buộc gắn vào PR hay tạo thêm hồ sơ nghiên cứu. Báo cáo LS-06 ghi phân công thực, model nếu quan sát được, việc tự làm và NOT_RUN. Đối chiếu lại dev trước bàn giao; thay đổi nào ảnh hưởng bằng chứng phải kiểm lại phần đó. Nếu lỗi định dạng Practice phía dev còn chặn, ghi **BLOCKED** và tách tình trạng nội dung khỏi tình trạng CI. Không sửa ngoài phạm vi, miễn kiểm tra hay chạy lại vô ích. Đủ cổng mới dừng **IN_REVIEW**, chờ PO/Kiến trúc sư duyệt chung #42. Không tự chấp nhận, merge, import hoặc triển khai.
