---
lessonId: "newbie-n09-source-version-control"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "source-version-control"
title: "Mã nguồn và quản lý phiên bản"
locale: "vi"
version: 2
---

## Từ tệp đang sửa tới kho của nhóm

**Source Code** (mã nguồn) là đầu vào để phát triển phần mềm. **Git** giữ lịch sử của dự án; **Repository** (kho mã) lưu dữ liệu Git và lịch sử đó. Nhóm có thể dùng kho cục bộ trên máy và kho từ xa để chia sẻ; GitHub/GitLab giúp lưu kho và xem xét thay đổi, không phải chính Git.

1. Sửa và lưu tệp trong **Working Directory** (thư mục làm việc).
2. Chọn phiên bản tệp sẽ ghi vào **Staging Area** (vùng chuẩn bị của Git).
3. **Commit** ghi ảnh chụp trạng thái được quản lý trong kho cục bộ. Nếu sửa tiếp sau khi chọn mà không chọn lại, phần vừa sửa chưa vào ảnh chụp.
4. **Push** gửi commit cần thiết và cập nhật tham chiếu tương ứng ở kho từ xa nếu được chấp nhận. **Pull** lấy thay đổi từ xa và tích hợp vào nhánh đang làm theo cấu hình.

**Staging Area** giữ nội dung trước commit; **môi trường Staging** là nơi chạy phần mềm để thử. **Branch** (nhánh) là tên tham chiếu thường tiến theo lịch sử. **Tag** đánh dấu một **Revision** (mốc trạng thái mã nguồn), không tự tiến cùng nhánh. Mã commit giúp tìm lần ghi, còn lời nhắn mô tả thay đổi; cả hai không chứng minh hành vi đúng.

## CART-27: Đọc lịch sử và hồ sơ đề xuất

Phiếu CART-27 ghi rằng giỏ không tính lại tổng phụ khi thêm A lần thứ hai. Đọc các bản ghi minh họa theo quan hệ commit cha và commit con:

- Trên `dev`, `7cf142a` là một cha của `e7a019b`.
- Trên nhánh sửa, `7cf142a` là cha của `126ab4a` (sửa tổng phụ); `126ab4a` là cha của `143c0de` (thêm kiểm tra). `143c0de` là cha thứ hai của `e7a019b`.
- Tag `v1.4.0` vẫn chỉ `7cf142a` (revision của build 142), dù `dev` đã tiến.

**Pull Request (PR)**, hay **Merge Request**, là đề xuất phối hợp trên nền tảng, không phải commit.

- **#41 (CART-27):** nguồn `fix/cart-total`, đích `dev`, trạng thái Merged, commit hợp nhất `e7a019b`.
- **#42 (đổi nhãn ưu đãi, không thuộc CART-27):** nguồn `feature/discount-label`, đích `dev`, kiểm tra đạt nhưng vẫn Open.

Kiểm tra đạt hoặc được duyệt không thay cho bản ghi hợp nhất. Ghi chú: Gộp commit (**squash**) hoặc đặt lại chuỗi commit trên nền khác (**rebase**) có thể tạo mã và quan hệ cha–con khác ví dụ.

## Từ mã đã hợp nhất đến bản đang chạy

Muốn biết TEST có phần sửa, tìm bản dựng từ revision đã tích hợp, rồi đối chiếu hồ sơ triển khai với bản thực sự đang chạy trên TEST. Tag hay PR hợp nhất không thay cho những dấu vết này; kết quả kiểm thử lại còn cần thao tác trên đúng bản và dữ liệu. Tương tự, PR đổi lời nhắc đặt lịch còn mở: đã duyệt và có bản mẫu giao diện chưa đủ để nói Staging chạy câu mới.

## Tài liệu tham khảo

- [Pro Git: Nhánh và lịch sử commit](https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell)
- [GitHub Docs: Pull request và tích hợp thay đổi](https://docs.github.com/en/pull-requests/reference/pull-requests)
- [Pro Git: Gắn tag cho một mốc](https://git-scm.com/book/en/v2/Git-Basics-Tagging)
