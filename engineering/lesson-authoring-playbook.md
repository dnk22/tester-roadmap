# Sổ tay biên soạn bài học · N01, Bài 2–6

**Phạm vi.** Tài liệu nội bộ cho `N01-LESSON-STANDARDIZATION`, quy trình LS-01–LS-07 v1.0. Bản đối chiếu: dev `baed5084deff697858939bb7483d845d900caaf0`, đặc tả `17024583d29ad9fc3ccaff664aee259c723c88c9`. Ghi dấu vân tay của bản sổ tay đã kiểm tra trong báo cáo thực thi trước khi soạn. Đây là hướng dẫn diễn giải, không thay thế đặc tả hoặc cấp quyền cho các bài khác. Mọi đường dẫn dưới đây tính từ gốc kho trừ khi đã ghi thư mục cha.

## 1. Điểm xuất phát và thứ tự quyết định

| Đối chiếu                                                                                                                                                                                                                                                                                                        | Quy tắc dùng trong đợt này                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`, mục Content Production Workflow; `engineering/implementation-status.md`, dòng N01-LESSON-STANDARDIZATION; `sources/specifications/n01-lesson-standardization.md` v1.0, LS-01–07                                                                                                                     | Một nhánh `content/n01-lesson-standardization`, một PR vào dev cho cả năm bài, không tự merge. Mít kiểm tra từng sản phẩm, giữ quyền Git và báo cáo.                                                                                                       |
| Trong `engineering/`: `development-workflow.md` v1.10 §§3–5,8; `coding-conventions.md` v1.8; `prompts/mit-scheduled-execution.md` v1.4; `review-findings.md`; `agent-roles.md` và `multi-agent-execution-protocol.md` v1.0 MA-01–05                                                                              | Kiểm tra đúng revision, quyền và phụ thuộc. Một trợ lý hoạt động tại một thời điểm. Rà soát quy chuẩn và nghiên cứu kiến thức là hai lượt riêng, không lồng tác vụ. Ghi vai trò, sản phẩm, model thực sự biết, giới hạn và bước tự kiểm.                   |
| Trong `sources/specifications/`: `n01-content-production.md` v1.0 §§1–2; `n01-content-delivery-v1.1.md` §2; `content-module-delivery-workflow-v1.1.md`; `n01-content-review-overview-lesson-01.md` và `n01-lesson-01-refinement.md` v1.0 kèm bổ sung                                                             | Giữ mục tiêu, kiểm tra độ phủ từ bản thảo và ngân hàng hiện hành, không dùng số lượng câu hay tên tệp minh họa cũ. Bài 1 đã tích hợp là mẫu chất lượng, không phải khuôn đếm số khối. Quyền triển khai/import trước đây không áp dụng cho đợt này.         |
| Trong `sources/specifications/content-architecture/`: `product-terminology.md` v0.3; `lesson-architecture.md` CA-02.4 v0.3 §§1–4; `interactive-content-architecture.md` CA-02.5 v0.1 §§1–3; `media-references-pdf.md` CA-05 v0.1 §§1–2,7; `versioning-i18n.md` CA-06 v0.3; `validation-acceptance.md` CA-08 v0.2 | Từ ngữ, ví dụ đặt ngay bên kiến thức, tương tác có mục đích, nguồn đáng tin, phiên bản theo ngữ nghĩa, kiểm tra nội dung/đánh giá/tương tác/kỹ thuật/trải nghiệm. Đối chiếu thêm `question-bank-assessment.md` CA-03 v0.4 và `navigation-routing.md` v0.6. |
| `engineering/content-authoring-guide.md` v1.15, §§2–3 và hai bổ sung cuối; `sources/specifications/content-architecture/lesson-content-design-system.md` v1.3 §§1–9; `sources/specifications/ui-color-foundation.md` v1.0 §§1–2                                                                                  | Áp dụng quy tắc bài học v1.2 được v1.3 giữ lại. Thứ tự cuối trang và bố cục sau kiểm tra Safari ưu tiên hơn ví dụ cũ. Không sửa Tổng quan, giao diện dùng chung hay màu riêng cho bài.                                                                     |
| `sources/specifications/lesson-pdf-pipeline.md` v2.1 PDF-01–05, 06.1 và bổ sung 16/12; LS-03                                                                                                                                                                                                                     | Riêng năm bài này, Mít được soạn Summary ứng viên, kiểm tra rồi triển khai MDX cùng nhánh trước khi PO/Kiến trúc sư duyệt chung. Không áp đặt điều kiện PDF toàn cục, không thêm trình kết xuất, không lưu PDF vào Git.                                    |

Đối chiếu thêm các `SKILL.md` trong `.agents/skills/testerlab-{content-authoring,frontend-design,astro-react,ui-accessibility,browser-qa,pr-review}/`. Ưu tiên hợp đồng mã đang tích hợp khi đường dẫn hoặc giao diện ví dụ khác thực tế. Nếu mâu thuẫn làm thay đổi kiến thức, phiên bản hay hợp đồng, dừng phần đó và trình PO; không tự sửa quy tắc.

## 2. Khóa phạm vi và đầu vào

Trong `website/src/content/`, đối chiếu **cả** `docs/learn/newbie/computer-os/_computers-hardware-software.mdx` (blob `83254d07`) và `summaries/newbie/n01/computers-hardware-software.vi.md` (blob `020911d4`). Bản v2 dùng một tình huống chụp ảnh xuyên suốt, đối chiếu các vai trò và kết thúc bằng cách kiểm tra lại thay vì kết luận từ ảnh xem trước. Summary đủ để đọc độc lập; web mở rộng bằng câu hỏi, đối chiếu, hình và lập luận. Không chép lại tình huống đó một cách máy móc. Giữ nguyên cả hai tệp và `_index.mdx`.

Bản ghi hiện hành: `domainId: newbie`, `moduleId: newbie-n01`, `locale: vi`, `status: published`, `version: 1` cho từng bài dưới đây. ID bài là `newbie-n01-` nối với slug, **không** phải tên thư mục route. Đối chiếu lại ID, tiêu đề, thứ tự, quan hệ, phiên bản trước khi ghi.

| Bài | Slug đã có                     | Trọng tâm cần đối chiếu với bài cũ, câu hỏi và thực hành                                                                                           |
| --- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2   | `cpu-ram-storage`              | CPU, RAM và lưu trữ; đọc/ghi, dung lượng với mức sử dụng; đặt số liệu vào thời điểm và bối cảnh, không suy nguyên nhân từ một chỉ số.              |
| 3   | `operating-systems`            | Vai trò hệ điều hành, tài nguyên và phần cứng; phân biệt ứng dụng, phiên bản, thiết lập và khả năng tương thích trên máy tính, điện thoại.         |
| 4   | `files-folders-paths`          | Tệp, thư mục, phần mở rộng, thông tin mô tả; mốc đường dẫn, quy tắc tên tùy môi trường, đọc/ghi và dung lượng. Chỉ dùng dữ liệu mẫu.               |
| 5   | `programs-processes-resources` | Chương trình và các tiến trình; trạng thái, tài nguyên, phân biệt chậm/treo/thoát. Chỉ quan sát, không ép dừng tiến trình hệ thống.                |
| 6   | `permissions-system-context`   | Quyền tối thiểu, tài khoản thường/quản trị, quyền đối với tệp và ứng dụng, bối cảnh để tái hiện. Không hướng dẫn vượt quyền hoặc thay đổi bảo mật. |

**Thứ tự bắt buộc.** Kiểm tra sổ tay → lập năm hồ sơ nghiên cứu → kiểm tra từng Summary và lưu dấu vân tay → viết MDX tương ứng → kiểm tra độc lập nội dung, giao diện và PDF → bàn giao chung. Ghi mã commit/blob hoặc SHA-256 cho từng bản đóng băng. Khi sửa Summary, kiểm tra lại bản web và PDF liên quan.

Mỗi hồ sơ trong `engineering/` cần một bảng nối **mục tiêu → ý được kiểm tra → nguồn và phạm vi nền tảng → mục trong Summary → phần giải thích/quan sát trên web**. Đọc `question-bank/newbie/n01/`, `website/src/content/assessments/` và `website/src/content/practices/` để nhận ra khoảng trống; không sửa hoặc sao chép đáp án/lời giải. Không đặt báo cáo nội bộ trong nội dung công khai. Giải thích tương đương không cần tăng phiên bản; mục tiêu mới, thay đổi kiến thức thực chất hoặc ảnh hưởng đánh giá phải xin quyết định, không lách bằng cách giữ nguyên số phiên bản.

## 3. Viết cho người lần đầu học

- Mở bằng câu hỏi hoặc thao tác gần gũi có kết quả quan sát được. Chọn mục tiêu đo được: phân biệt, nhận ra, đọc, mô tả, đối chiếu. Không yêu cầu lập trình, cài thêm phần mềm hay có quyền quản trị.
- Mỗi phần trả lời: đó là gì, vì sao cần biết, ví dụ giúp tách hai khả năng nào, Tester kiểm chứng được gì? Giới hạn kết luận ở bằng chứng. Phân biệt điều quan sát, kết quả mong đợi theo yêu cầu, giả thuyết và thông tin còn thiếu. Dùng dữ liệu minh họa đã loại thông tin cá nhân và ghi rõ giả định.
- Dùng tiếng Việt tự nhiên. Giải nghĩa thuật ngữ tiếng Anh ngay lần đầu, không lặp chú giải liên tục. UI dùng Chủ đề, Chương, Bài học, Kiểm tra kiến thức, Thực hành; không biến ID nội bộ, phiên bản hay tên engine thành nhãn cho người học. Giữ nguyên bài tiếng Việt và thông báo dự phòng khi giao diện là tiếng Anh; không tạo bản dịch nửa chừng.
- Đặt bảng, ví dụ hoặc hình **ngay cạnh** ý cần hiểu. Không thêm thẻ chỉ để trang nhiều màu. Đừng biến các vai trò song song thành quy trình nối tiếp. Chỉ dùng mũi tên khi giải thích được chiều và ý nghĩa; ghi rõ phần mô hình đã giản lược.
- Kiểm tra từng liên kết gốc: đúng tuyên bố, phiên bản/nền tảng, ngày kiểm tra, ngôn ngữ, truy cập và quyền sử dụng. Ưu tiên tài liệu chính thức miễn phí. Diễn giải bằng lời của mình, không chép khóa học, hotlink ảnh hay lấy trang giới thiệu thay cho bằng chứng chuyên biệt.

## 4. Summary trước, MDX sau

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

Chỉ bảy trường này. Đối chiếu cả tiêu đề và version với bài đang phục vụ: kiểm tra định danh cho phép nguồn đi trước MDX, nên `pdf:validate` một mình không chứng minh PDF đang dùng đúng phiên bản. Nội dung: tổng quan và mục tiêu, khái niệm và mối liên hệ, ví dụ, cách quan sát và giới hạn, nhầm lẫn nếu có, ghi nhớ và nguồn có giải thích. Không phải dàn ý, đặc tả, lời giải hay bản sao toàn trang. Dùng Markdown thường; tiêu đề tài liệu do mẫu PDF tạo, thân bài bắt đầu ở H2. Tránh bảng dài khó đọc, mỗi ô nên ngắn; trình phân tích cho phép 1–8 cột. Đường dẫn tham khảo HTTP(S) tuyệt đối không chứa thông tin đăng nhập; ưu tiên HTTPS. Không HTML, JSX, import, script, ảnh mạng hoặc đường dẫn ra ngoài thư mục. Nếu thật cần ảnh PDF, dùng PNG/JPEG/SVG hợp lệ ở cạnh Summary hoặc thư mục con, có mô tả ngắn; tổng ảnh tối đa 3 MiB, tệp Markdown tối đa 256.000 byte.

Hợp đồng tại `website/src/features/pdf/`: `adapters/node/{parseSummary,readSummaries}.ts`, `core/{summary,reconcile,markdown,safeResources}.ts`, `templates/lessonSummary.ts`, `DownloadLessonPdf.astro`. Nút trong `website/src/features/learning/LessonHeader.astro` chọn theo ID, ngôn ngữ nội dung và phiên bản; chỉ tải khi người học yêu cầu. Không tạo URL PDF tĩnh hay sửa renderer.

## 5. Soạn MDX bằng đúng thành phần có sẵn

Tệp `website/src/content/docs/learn/newbie/computer-os/_<slug>.mdx`. Giữ metadata và quan hệ đã duyệt. Đọc `website/src/features/content/{contentSchemas,referenceSchema}.ts`: nguồn nằm trong `references` với `title, url, type, provider, language, access, importance`; chỉ thêm `verifiedAt` dạng ngày ISO khi đã kiểm tra. Không tự dựng khối nguồn cuối bài. `CanonicalLearningPage.astro` cùng `LessonLayout.astro` sở hữu đầu trang, **thân bài → tài liệu tham khảo → kiểm tra kiến thức → thực hành liên quan nếu có → trước/sau**. `ResourceLinks.astro` là lớp trình bày liên kết dùng chung, không phải nơi tự khai báo lại quan hệ. Bài cuối nối tiếp Kiểm tra cuối chương. Không thêm H1, nút PDF, quiz hay đường dẫn tĩnh thay cho registry.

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

Các ví dụ rời dưới đây minh họa hợp đồng bằng dữ liệu mẫu, không phải đoạn bắt buộc cho mỗi bài. Giữ dòng trắng giữa thẻ và Markdown trong slot; tránh bọc đoạn Markdown bằng `<p>`. Dùng H2/H3 tự nhiên, giữ neo đang được tham chiếu; đừng giả định mọi H2 do Astro tạo đều được `getHeadings()` thu thập. Kiểm tra TOC thực tế.

```mdx
<LearningCallout variant="scenario" locale="vi" icon={File}>

Bạn đổi tên một bản nháp. Sau khi mở lại, bạn vẫn thấy tên cũ.

</LearningCallout>

<LearningBlock kind="objectives" locale="vi" id="muc-tieu">

- Phân biệt điều quan sát được với giả thuyết cần kiểm tra.

</LearningBlock>

<Definition term="Draft" gloss="bản nháp" locale="vi">

Bản đang chỉnh sửa, chưa phải bản cuối cùng.

</Definition>

Đối chiếu <Term term="Revision" gloss="lần sửa đổi" locale="vi" /> ở hai nơi.

<LearningCallout variant="mistake" locale="vi" misconception="Tên cũ chứng tỏ mọi thay đổi đã mất.">

Mở lại đúng bản mẫu, đối chiếu cả tên và nội dung trước khi kết luận.

</LearningCallout>

<LearningBlock kind="takeaways" locale="vi" id="ghi-nho">

- Ghi nhận điều đã kiểm tra và điều còn chưa biết.

</LearningBlock>
```

- `LearningBlock` cần `kind`, `locale`, `id` duy nhất. Dùng danh sách Markdown một cột, không tự thêm nhãn hoặc dấu kiểm. `Definition` dùng slot giải thích với ngữ nghĩa `dl/dt/dd`; thuật ngữ ngắn trong câu dùng `Term`. Tên tiếng Anh đậm 600, chú giải tiếng Việt bằng chữ thật cỡ 0,875em.
- `LearningCallout`: `scenario` có thể thêm `label` và `icon`; `example` làm rõ một ví dụ; `tester` chỉ ra cách kiểm; `mistake` nhận `misconception` là một chuỗi, phần đối chiếu đúng đặt trong slot. Nếu không có cặp rõ ràng thì dùng dạng đơn. Không tô đỏ giả thuyết chưa kiểm chứng.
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

Nhiều thuộc tính cùng trục so sánh → bảng Markdown có tiêu đề cột. Nếu cần cuộn ngang, dùng đúng vùng có tên và focus bàn phím như Bài 1; tuyệt đối không để cả trang cuộn ngang.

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

Nếu dùng `lc-flow` trong slot, cung cấp `role="img"` và `aria-label` mô tả quan hệ; biểu tượng trang trí `aria-hidden="true"`. Kiểm tra khi khối hẹp hơn 38rem: các nút xếp dọc, mũi tên trực tiếp xoay. Không dùng hàng mũi tên cho nhóm không có quan hệ hướng. Không chế tác CSS/JS cho từng bài hoặc tạo hệ thống sơ đồ. Tương tác chỉ khi làm rõ mục tiêu: `features/learning/interactive/InteractiveBlock.astro` nhận `definition` và `locale`, registry chỉ có `step-flow` và `range-simulator` v1; ID duy nhất, cấu hình hợp lệ, nêu dữ liệu giả lập, có hướng dẫn tĩnh, bàn phím và đặt lại. Không mô phỏng quan hệ tài nguyên giả, không ghi tiến độ. Nội dung tĩnh đủ tốt thì không thêm tương tác.

## 6. Kiểm tra trực quan và bàn giao

Chuẩn từ `website/src/features/learning/content/lessonContent.css`, `website/src/styles/tokens.css`, bộ mẫu `website/tests/fixtures/learning/{README.md,gallery.mdx,smoke.mjs}`. Đo ở cỡ gốc 16px và thử phóng to; đây là tiêu chí kiểm tra, không phải đề nghị gắn kiểu nội tuyến.

- Giới hạn đọc 880px, lề ngang di động 16px. Be Vietnam Pro, JetBrains Mono cho mã, Lucide. Cỡ chữ/chiều cao dòng: H1 30/40, H2 24/32, H3 20/28, H4 18/26, thân 16/28, tiêu đề thẻ 16/24, mô tả 15/24, bảng và mã trong dòng 14/22, chú thích 13/20. Khoảng trước/sau H2 40/16, H3 24/12, hình 24/24; đoạn 16, mục danh sách 8.
- Nền đọc trung tính, chữ `--tl-text` và `--tl-muted`, liên kết `--tl-link`. Ví dụ và ô biểu tượng dùng `--tl-accent-surface-subtle`; không dùng màu đang chọn để trang trí. Kiểm cả hai giao diện, độ tương phản, dấu hiệu ngoài màu và focus rõ.
- Mục tiêu: dấu chấm gốc không đè dòng. Định nghĩa: nhãn, thuật ngữ và thân thẳng mép. Tình huống: biểu tượng cùng hàng nhãn, nội dung bên dưới rộng toàn hàng. Thẻ cùng hàng có mép trên/dưới ngang nhau dù độ dài khác nhau; không cố định chiều cao. Nhầm lẫn có cấu trúc: **tối thiểu 16px** từ tiêu đề tới nhóm đầu, **8px** từ nhãn tới thân, **16px** giữa hai nhóm; dấu X và dấu kiểm đi kèm chữ. Không chèn khoảng trắng thủ công để chữa lỗi chung.

**Bằng chứng bắt buộc, không phải kết quả đã đạt:**

1. Từ `website/` dùng Node 24 và pnpm đã ghim: `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm format:check`, `pnpm validate:content`, `pnpm pdf:validate`, `pnpm test`, `pnpm build`, `pnpm verify:artifact`. Trong checkout đúng commit, chạy `pnpm content:manifest --source-revision "$(git rev-parse HEAD)"`; so sánh `contentDigest` với nền và giải thích riêng `sourceRevision`. Không sửa manifest bằng tay hoặc đồng bộ dữ liệu hosted. Kiểm tra diff không chạm Bài 1, Tổng quan, bank, đánh giá, thực hành, engine, CSS, schema, lockfile hay tệp sinh.
2. Chạy preview cục bộ, `pnpm smoke` và kiểm thử liên quan; thử gallery tách biệt theo README cùng `node tests/fixtures/learning/smoke.mjs`. Không đưa fixture vào bản phục vụ. Kiểm cả trang học thật, không dùng gallery thay thế. Không mô phỏng ngân hàng hoặc báo đạt khi luồng thật không chạy.
3. Cho từng bài, kiểm đường dẫn `/learn/newbie/computer-os/<slug>/` và bản có tiền tố `/en`, 320/390/768/1024/1440px, sáng/tối, trạng thái sidebar/TOC và chiều rộng thực. Đối chiếu một H1, liên kết neo có đích, danh sách, bảng, mã, sơ đồ, tiêu điểm, bàn phím, nội dung khi thiếu JS, ngôn ngữ dự phòng, Quiz và Thực hành theo quan hệ thật, điều hướng trước/sau. Kiểm hồi quy Bài 1 và Tổng quan. Lưu ảnh trọn trang và khối chính có SHA, route, viewport, theme, locale và trạng thái; không gọi giả lập là thiết bị thật.
4. Kiểm **tải thực** từng PDF: không yêu cầu tài nguyên Summary, renderer và phông PDF trước khi bấm; sau bấm đúng `/lesson-summary-data/<id>/vi-v1.json`, tên `<slug>.vi.v1.pdf`, nhãn dự phòng VI trên giao diện EN. Mở PDF kiểm tiêu đề, dấu tiếng Việt, đoạn chữ chọn được, ví dụ, liên kết, bảng, ngắt trang và chân trang; không để chữ bị cắt. Ghi số trang/kích thước và giới hạn kiểm thử. Tệp kiểm tra ngoài Git, không phát hành qua `dist/`.
5. Ma trận từng bài: ID/URL, Summary/version/dấu vân tay, hồ sơ và nguồn thực, độ phủ, lý do chọn thành phần, ảnh/PDF, lỗi và lần kiểm lại. Báo cáo LS-06 ghi phân công và xác minh thực tế, giới hạn, kể cả việc chưa chạy. Đối chiếu Website CI và Database CI trên SHA cuối; không bỏ qua lỗi do nhánh nền hoặc sửa ngoài phạm vi. Tách bằng chứng cục bộ, CI và hosted. Dừng ở bước duyệt chung theo điều kiện LS-07, không tự chấp nhận, merge, import hoặc triển khai.
