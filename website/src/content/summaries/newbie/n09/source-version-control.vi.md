---
lessonId: "newbie-n09-source-version-control"
domainId: "newbie"
moduleId: "newbie-n09"
slug: "source-version-control"
title: "Mã nguồn và quản lý phiên bản"
locale: "vi"
version: 1
---

## Các mốc đọc từ kho

Git quản lý revision; GitHub/GitLab là dịch vụ phối hợp. Repository có lịch sử, có thể có bản cục bộ và bản từ xa. Commit ghi snapshot và quan hệ lịch sử, có mã nhận diện; nhánh là tham chiếu có thể tiến; tag đánh dấu mốc. Không dùng nhánh làm tên môi trường hay tag làm bằng chứng triển khai.

## Lần lỗi CART-27

Nhánh `fix/cart-total`: 126ab4a chỉnh tổng, 143c0de thêm kiểm tra. PR #41 liên kết CART-27, từ nhánh đó vào dev, đã merge tại e7a019b. PR #42 đổi nhãn ưu đãi còn mở dù check đạt. Tag v1.4.0 đánh dấu 7cf142a (mốc trước sửa). Vì chiến lược merge có thể khác, đọc kết quả đã ghi thay vì suy từ mã head của nhánh.

## Bước đối chiếu

PR được duyệt khác với đã merge; merge vào dev không cho biết TEST đang chạy bản nào. Hỏi bản nào được dựng từ e7a019b rồi kiểm tra bản đang hoạt động ở TEST. Cùng nguyên tắc với PR đổi lời nhắc đặt lịch còn mở: chưa có bằng chứng được triển khai.

## Tài liệu tham khảo

- [Pro Git: Nhánh và lịch sử commit](https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell)
- [GitHub Docs: Pull request và tích hợp thay đổi](https://docs.github.com/en/pull-requests/reference/pull-requests)
- [Pro Git: Gắn tag cho một mốc](https://git-scm.com/book/en/v2/Git-Basics-Tagging)
