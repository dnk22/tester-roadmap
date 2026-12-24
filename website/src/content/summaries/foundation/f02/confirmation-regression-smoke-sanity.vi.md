---
lessonId: "foundation-f02-confirmation-regression-smoke-sanity"
domainId: "foundation"
moduleId: "foundation-f02"
slug: "confirmation-regression-smoke-sanity"
title: "Kiểm thử khi phần mềm thay đổi"
locale: "vi"
version: 1
---

## Tách hai mục đích kiểm

**Confirmation testing** (kiểm thử xác nhận, thường gọi là _retest_) kiểm một lỗi cụ thể đã được sửa chưa: trên bản sửa, lặp đúng ca từng không đạt hoặc bước tái lập cùng những điều kiện cần thiết, rồi so với kỳ vọng của lỗi đó. Có thể kiểm thêm phần liên quan trực tiếp đến thay đổi để sửa lỗi nếu cần.

**Regression testing** (kiểm thử hồi quy) tìm tác động không mong muốn của thay đổi đối với hành vi cần giữ. Nó có thể kiểm chính phần sửa, phần khác dùng chung dữ liệu, hệ kết nối hoặc hành vi trên môi trường liên quan. Cải tiến hay đổi cấu hình có thể cần hồi quy dù không có lỗi gốc để xác nhận. Hai mục đích đều áp dụng ở cấp độ phù hợp, không chỉ ở giao diện; một lượt có thể cho hai bằng chứng nếu nêu rõ từng kỳ vọng.

## Đọc một phép so trước và sau thay đổi

Shop giảm cố định **40.000 ₫** bằng mã hợp lệ khi tiền hàng **từ 400.000 ₫**. Giao hàng miễn phí khi tiền hàng **trước giảm từ 400.000 ₫**; dưới đó phí **25.000 ₫**. Không có khoản khác: tổng cần trả bằng tiền hàng sau giảm cộng phí giao.

Hai lượt thử dựng lại cùng giỏ **400.000 ₫**, mã hợp lệ, vùng giao, dữ liệu, môi trường và phiên bản quy tắc; chỉ đổi bản chạy.

| Khoản cần so       | D40 quan sát | D41 quan sát | Kỳ vọng   |
| ------------------ | ------------ | ------------ | --------- |
| Tiền hàng sau giảm | 400.000 ₫    | 360.000 ₫    | 360.000 ₫ |
| Phí giao           | 0 ₫          | 25.000 ₫     | 0 ₫       |

- **Xác nhận:** D40 sai vì không áp giảm ở đúng ngưỡng. D41 cho **400.000 ₫ − 40.000 ₫ = 360.000 ₫**, đạt ở trường hợp đã tái lập.
- **Hồi quy:** Mức phí phải dựa trên **400.000 ₫ trước giảm**, không phải 360.000 ₫ sau giảm. Phí từ đúng **0 ₫** trên D40 sang sai **25.000 ₫** trên D41 trong phép so tương đương. Tổng D41 thực tế là **385.000 ₫**, thay vì **360.000 ₫**. Chưa biết nguyên nhân kỹ thuật hoặc có khoản tiền nào thực sự bị thu.
- **Thiếu bằng chứng cũ:** Nếu không có ghi phí D40, vẫn báo được phí sai được phát hiện khi kiểm hồi quy; chưa khẳng định nó mới phát sinh.

## Chọn phần cần kiểm tiếp

Dùng tiền hàng trước giảm để xác định phí giao, rồi cộng phí giao vào tiền hàng sau giảm để tính tổng cần trả. Tổng và mã đơn có thể được chuyển sang môi trường thanh toán giả lập (_sandbox_). Quan hệ này chỉ nơi cần xem, không chỉ ra sẵn nguyên nhân sai.

Ưu tiên theo khả năng và hậu quả nếu sai, phần dùng chung dữ liệu, thời gian, quyền và môi trường có sẵn. Chẳng hạn, so thêm giỏ không dùng mã ở đúng ngưỡng: phí vẫn **0 ₫**. Khi chỉ còn một lượt, ưu tiên phí hoặc tổng được truyền sang khâu thanh toán giả lập nếu được phép; ghi rõ phần chưa kiểm. Không cần chạy mọi ca mặc định, nhưng cả bộ kiểm thử cũng không đủ nếu thiếu điều kiện có ảnh hưởng. Có thể tự động hóa phép kiểm lặp lại với dữ liệu ổn định, không bắt buộc.

## Hiểu đúng tên của lượt kiểm nhanh

**Smoke test** thường kiểm nhanh vài khả năng cốt lõi để biết bản đủ sẵn sàng cho đợt kiểm dự định, ví dụ tạo được giỏ và vào checkout. Có đội dùng **sanity check** cho lượt nhanh, hẹp quanh phần mới sửa, ví dụ thử áp mã gần ngưỡng rồi đọc giá và phí. Hai tên có thể chồng lấp. Chúng không thay mục tiêu xác nhận hay hồi quy và không chứng minh nghiệm thu. Thay vì chỉ báo “sanity xanh”, hãy ghi bản, dữ liệu, hành vi đã so và phần chưa kiểm.

## Tài liệu tham khảo

- [ISTQB CTFL v4.0.1, mục 2.2.3, tr. 30–31](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=30): xác nhận, hồi quy và phân tích ảnh hưởng.
- [Microsoft Learn, ví dụ smoke test trong triển khai cloud-native](https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/cloud-native/deploy-cloud-native-solutions): bối cảnh của một lượt kiểm nhanh.
