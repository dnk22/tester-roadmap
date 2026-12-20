---
lessonId: "newbie-n09-source-version-control"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "source-version-control"
title: "Mã nguồn và quản lý phiên bản"
locale: "vi"
version: 2
---

## Từ tệp đang sửa tới kho nhóm

Git giữ lịch sử; GitHub/GitLab hỗ trợ chia sẻ và review. Tệp sửa ở thư mục làm việc chưa vào lịch sử. Chọn phiên bản tệp ở vùng chuẩn bị, rồi commit ghi ảnh chụp trạng thái được quản lý vào lịch sử cục bộ. Push cập nhật kho từ xa khi được chấp nhận; pull lấy và tích hợp thay đổi từ xa theo quy trình. Nhánh là tên có thể tiến theo commit, tag thường không tự tiến. PR là đề xuất hợp nhất, không phải commit.

**Staging area** của Git là vùng chuẩn bị phần thay đổi cho commit kế tiếp; **môi trường Staging** là nơi chạy bản để thử, thường được bố trí gần điều kiện Production.

## CART-27: đọc mũi tên từ cha đến con

```text
7cf142a -> 126ab4a -> 143c0de
   |                    |
   +-------> e7a019b <--+
```

`7cf142a` ở dev trước sửa, có tag v1.4.0 và build 142. Nhánh fix/cart-total thêm `126ab4a` sửa tổng rồi `143c0de` thêm kiểm tra. PR #41 vào dev có merge commit `e7a019b` với cha là `7cf142a` và `143c0de`. PR #42 đổi nhãn ưu đãi còn mở dù check đạt. Không áp sơ đồ này cho mọi cách merge: gộp hoặc đặt lại commit có thể tạo mã khác.

## Cần bằng chứng nào trước lần thử?

Commit đã push chưa chắc vào nhánh đích; PR duyệt chưa chắc merge. Merge xác nhận thay đổi vào nhánh đích, không xác nhận bản chạy. Hỏi build nào từ `e7a019b` đã thực sự hoạt động ở TEST; chỉ ca thử trên đúng bản mới cho kết quả retest. Với PR đổi lời nhắc đặt lịch còn mở, chưa có bằng chứng nội dung mới được triển khai.

## Tài liệu tham khảo

- [Pro Git: Nhánh và lịch sử commit](https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell)
- [GitHub Docs: Pull request và tích hợp thay đổi](https://docs.github.com/en/pull-requests/reference/pull-requests)
- [Pro Git: Gắn tag cho một mốc](https://git-scm.com/book/en/v2/Git-Basics-Tagging)
