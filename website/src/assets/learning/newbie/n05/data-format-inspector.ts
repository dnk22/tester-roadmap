import type { InteractiveDefinition } from "../../../../features/learning/interactive/interactiveRegistry.ts";

const dataFormatInspector = {
  id: "n05-data-format-inspector",
  engineKey: "artifact-inspector",
  engineVersion: 1,
  config: {
    title: "Đối chiếu mẫu dữ liệu",
    steps: [
      {
        id: "absent-active",
        mode: "status",
        context: "Bạn có toàn bộ đối tượng JSON trả về cho sản phẩm 0007.",
        prompt: "Bạn sẽ ghi kết quả này khác quy ước ở điểm nào?",
        columns: [
          {
            id: "expected",
            label: "Quy ước hoặc nguồn",
            clauses: [
              {
                id: "source-record",
                label: "Quy ước của mẫu",
                text: "Mã phải giữ đủ bốn ký tự: 0007. Tên: “Bánh mè, nhỏ”; tồn kho: 0. Trường active phải có và mang giá trị Boolean false.",
              },
            ],
          },
          {
            id: "observed",
            label: "Bạn quan sát được",
            clauses: [
              {
                id: "observed-record",
                label: "Toàn bộ đối tượng JSON",
                text: '{"code":"0007", "name":"Bánh mè, nhỏ", "stock":0}',
              },
            ],
          },
        ],
        choices: [
          {
            id: "option-1",
            label: "Cờ đang mở bán mang giá trị false.",
            feedback:
              "Muốn ghi là false, bạn cần thấy active đi cùng giá trị false. Đối tượng đầy đủ này kết thúc sau stock.",
          },
          {
            id: "option-2",
            label: "Mẫu thiếu một trường phải có.",
            feedback:
              "Quy ước yêu cầu active nhưng mẫu không có tên trường này. Đó là thiếu trường, không phải active có giá trị false.",
          },
          {
            id: "option-3",
            label: "Cờ đang mở bán có giá trị null.",
            feedback:
              "Muốn ghi là null, bạn cần thấy active đi cùng giá trị null. Ở đây không có tên trường active.",
          },
        ],
      },
      {
        id: "changed-active",
        mode: "status",
        context: "Đây là một phản hồi thử riêng cho sản phẩm 0007.",
        prompt: "Bạn sẽ ghi điều gì khi đọc được đối tượng này?",
        columns: [
          {
            id: "expected",
            label: "Quy ước hoặc nguồn",
            clauses: [
              {
                id: "source-record",
                label: "Quy ước của mẫu",
                text: "Mã phải giữ đủ bốn ký tự: 0007. Tên: “Bánh mè, nhỏ”; tồn kho: 0. Trường active phải có và mang giá trị Boolean false.",
              },
            ],
          },
          {
            id: "observed",
            label: "Bạn quan sát được",
            clauses: [
              {
                id: "observed-record",
                label: "Toàn bộ đối tượng JSON",
                text: '{"code":"0007", "name":"Bánh mè, nhỏ", "stock":0, "active":true}',
              },
            ],
          },
        ],
        choices: [
          {
            id: "option-1",
            label: "Mẫu thiếu một trường phải có.",
            feedback:
              "Tên active có mặt ở cuối đối tượng, nên trường này không bị thiếu.",
          },
          {
            id: "option-2",
            label: "Đối tượng JSON sai cú pháp.",
            feedback:
              "JSON cho phép viết true ở vị trí giá trị. Bạn đọc được đối tượng, nhưng vẫn cần kiểm tra giá trị có đúng quy ước không.",
          },
          {
            id: "option-3",
            label: "Một trường có mặt nhưng giá trị không khớp.",
            feedback:
              "Bạn thấy active là true, còn quy ước yêu cầu Boolean false. Hãy ghi rõ cả hai giá trị để người khác đối chiếu.",
          },
        ],
      },
      {
        id: "unquoted-comma",
        mode: "status",
        context:
          "Tệp thử dùng dấu phẩy để phân cách các trường. Nếu tên chứa dấu phẩy, quy ước là đặt cả tên trong dấu nháy kép.",
        prompt: "Khi đọc theo quy ước này, bạn sẽ ghi gì về dòng dữ liệu?",
        columns: [
          {
            id: "expected",
            label: "Quy ước hoặc nguồn",
            clauses: [
              {
                id: "source-record",
                label: "Dòng tên cột",
                text: "code,name,stock,active",
              },
              {
                id: "source-name",
                label: "Tên cần giữ nguyên",
                text: "Bánh mè, nhỏ",
              },
            ],
          },
          {
            id: "observed",
            label: "Bạn quan sát được",
            clauses: [
              {
                id: "observed-record",
                label: "Dòng đọc được",
                text: "0007,Bánh mè, nhỏ,0,false",
              },
            ],
          },
        ],
        choices: [
          {
            id: "option-1",
            label: "Số trường trong dòng không khớp với dòng tên cột.",
            feedback:
              "Không có cặp dấu nháy quanh tên, nên dấu phẩy giữa “mè” và “nhỏ” tách tên thành hai trường. Dòng có năm trường, trong khi có bốn tên cột. Chưa biết công cụ nhập sẽ xử lý dòng này thế nào.",
          },
          {
            id: "option-2",
            label: "Dòng có đủ bốn trường, đúng với dòng tên cột.",
            feedback:
              "Dấu phẩy giữa “mè” và “nhỏ” cũng phân cách hai trường trong dòng này. Vì vậy bạn đếm được năm trường, không phải bốn.",
          },
          {
            id: "option-3",
            label: "Cấu trúc đúng, chỉ sai giá trị tồn kho.",
            feedback:
              "Số 0 vẫn có trong dòng, nhưng nó đã ở trường thứ tư thay vì vị trí thứ ba của stock. Trước khi đọc giá trị tồn kho, hãy chỉ ra số trường đang không khớp.",
          },
        ],
      },
      {
        id: "zero-display",
        mode: "status",
        context:
          "Bạn có tệp gốc và kết quả bảng tính đọc cùng một dòng sản phẩm thử.",
        prompt: "Bạn sẽ kiểm tra gì trước khi nói chức năng xuất làm mất số 0?",
        columns: [
          {
            id: "expected",
            label: "Quy ước hoặc nguồn",
            clauses: [
              {
                id: "source-record",
                label: "Tệp gốc",
                text: "Mã phải giữ đúng 0007. Khi đọc tệp gốc dạng văn bản, mã ghi là 0007.",
              },
            ],
          },
          {
            id: "observed",
            label: "Bạn quan sát được",
            clauses: [
              {
                id: "observed-record",
                label: "Trên bảng tính",
                text: "Cột mã của bảng tính hiển thị 7.",
              },
            ],
          },
        ],
        choices: [
          {
            id: "option-1",
            label: "Kết luận ngay chức năng xuất ghi sai mã.",
            feedback:
              "Tệp gốc ghi đủ 0007. Chỗ bảng tính hiển thị 7 cho thấy có sai khác khi đối chiếu, nhưng chưa chỉ ra chức năng xuất làm mất số 0.",
          },
          {
            id: "option-2",
            label: "So tệp gốc với cách bảng tính đọc cột mã.",
            feedback:
              "Hãy đối chiếu cùng dòng và xem bảng tính đang đọc cột mã dưới dạng chuỗi hay tự hiểu là số. Riêng kết quả hiển thị chưa xác định được bước làm mất số 0.",
          },
          {
            id: "option-3",
            label: "Chấp nhận hai cách ghi vì đều bằng số 7.",
            feedback:
              "Nếu dùng để tính thì chúng có thể cùng là số 7, nhưng đây là mã. Theo quy ước, mã phải giữ đủ bốn ký tự.",
          },
        ],
      },
      {
        id: "accent-display",
        mode: "status",
        context:
          "Bạn đối chiếu cùng sản phẩm 0007. Quy ước dùng UTF-8 để đọc tệp và yêu cầu giữ dấu tiếng Việt khi hiển thị.",
        prompt: "Bạn sẽ kiểm tra gì trước khi nói tệp gốc bị hỏng?",
        columns: [
          {
            id: "expected",
            label: "Quy ước hoặc nguồn",
            clauses: [
              {
                id: "source-record",
                label: "Tệp gốc",
                text: "Trình xem văn bản đọc tên trong tệp gốc là “Bánh mè, nhỏ”.",
              },
            ],
          },
          {
            id: "observed",
            label: "Bạn quan sát được",
            clauses: [
              {
                id: "observed-record",
                label: "Trên màn hình nhập",
                text: "Màn hình sau khi nhập hiển thị “Banh me, nho” (mẫu giả lập).",
              },
            ],
          },
        ],
        choices: [
          {
            id: "option-1",
            label: "Kết luận tệp gốc đã mất dấu.",
            feedback:
              "Trình xem vẫn đọc được tên có đủ dấu từ tệp gốc. Kết quả trên màn hình nhập chưa cho thấy chính tệp đã mất dấu.",
          },
          {
            id: "option-2",
            label: "Chấp nhận vì các chữ cái vẫn giống nhau.",
            feedback:
              "Quy ước yêu cầu tên hiển thị có dấu tiếng Việt. “Banh me, nho” không khớp với tên đã yêu cầu.",
          },
          {
            id: "option-3",
            label: "So lại tên gốc và kiểm tra cách công cụ đọc ký tự.",
            feedback:
              "Hãy đối chiếu hai cách đọc cùng dòng và kiểm tra công cụ có dùng UTF-8 như đã thống nhất không. Bước này giúp thu hẹp chỗ cần kiểm tra, nhưng chưa chứng minh cách đọc ký tự là nguyên nhân.",
          },
        ],
      },
    ],
  },
} satisfies InteractiveDefinition;

export default dataFormatInspector;
