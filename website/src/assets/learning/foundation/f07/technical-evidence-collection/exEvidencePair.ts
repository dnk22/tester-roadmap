import type { InteractiveDefinition } from "../../../../../features/learning/interactive/interactiveRegistry.ts";

export const exEvidencePair = {
  "id": "f07-04-ex-evidence-pair",
  "engineKey": "artifact-inspector",
  "engineVersion": 1,
  "config": {
    "title": "Nối ảnh và yêu cầu tương ứng",
    "steps": [
      {
        "id": "ex-t05-evidence",
        "mode": "inspect",
        "context": "Dữ liệu giả lập được cung cấp. EX-T05, EX-R03, EX-C, 12:01. Người dùng bấm Export.",
        "prompt": "Chọn hai bản ghi, một ảnh và một dòng Network, để nối điều người dùng thấy với yêu cầu tương ứng. Nếu mới chọn một bản ghi, lời giải thích riêng chưa xác nhận được cặp; chọn thêm trước khi kết luận. Sau đó ghi hai mã và phản hồi vào dòng bằng chứng.",
        "columns": [
          {
            "id": "ui",
            "label": "Màn hình",
            "clauses": [
              {
                "id": "screenshot",
                "label": "Ảnh S-05",
                "text": "Màn hình hiện “Export failed”. EX-R03, EX-C, mã yêu cầu ex-17.",
                "regions": [
                  {
                    "id": "s-05",
                    "label": "Đánh dấu ảnh S-05",
                    "excerpts": [
                      "mã yêu cầu ex-17"
                    ],
                    "feedback": "S-05 ghi thông báo trên màn hình và mã yêu cầu ex-17. Đối chiếu mã đó với dòng Network để biết phản hồi nào thuộc thao tác."
                  }
                ]
              }
            ]
          },
          {
            "id": "network",
            "label": "Network (yêu cầu và phản hồi)",
            "clauses": [
              {
                "id": "export",
                "label": "Network ex-17",
                "text": "GET /exports/sample.csv → 503. Mã TEMP_UNAVAILABLE. Authorization: DEMO_SECRET (giá trị hư cấu).",
                "regions": [
                  {
                    "id": "ex-17",
                    "label": "Đánh dấu dòng ex-17",
                    "excerpts": [
                      "GET /exports/sample.csv → 503"
                    ],
                    "feedback": "Dòng ex-17 ghi yêu cầu xuất tệp và phản hồi của yêu cầu này. Đối chiếu mã yêu cầu với ảnh để nối phản hồi với điều người dùng thấy."
                  }
                ]
              },
              {
                "id": "icon",
                "label": "Network ex-18",
                "text": "GET /icons/export.svg → 200 lúc 12:01.",
                "regions": [
                  {
                    "id": "ex-18",
                    "label": "Đánh dấu dòng ex-18",
                    "excerpts": [
                      "GET /icons/export.svg → 200"
                    ],
                    "feedback": "Dòng ex-18 ghi việc tải biểu tượng. Mã 200 chỉ mô tả phản hồi của tài nguyên đó; hãy đối chiếu loại tài nguyên và mã yêu cầu với ảnh."
                  }
                ]
              }
            ]
          }
        ],
        "pairs": [
          {
            "selections": [
              "s-05",
              "ex-17"
            ],
            "label": "Cùng mã yêu cầu",
            "feedback": "S-05 và yêu cầu ex-17 cùng mã: ảnh ghi trang báo xuất thất bại, dòng Network ghi GET xuất tệp trả 503 và mã TEMP_UNAVAILABLE. Giữ EX-R03, EX-C, EX-T05 và 12:01 khi chép bằng chứng. Hai bản ghi chưa cho biết vì sao yêu cầu trả 503."
          }
        ],
        "unrelatedFeedback": "Cùng mốc giờ chưa làm hai dòng thành một cặp. Nếu chọn một ảnh và một dòng Network, hãy đối chiếu mã yêu cầu: dòng tải biểu tượng không phải yêu cầu xuất tệp. Nếu chọn hai dòng Network, bạn vẫn cần ảnh để nối với điều người dùng thấy."
      }
    ]
  }
} satisfies InteractiveDefinition;
