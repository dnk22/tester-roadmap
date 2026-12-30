# Software development vocabulary

<!-- docs-graph -->
```json
{"id":"VOCAB-SOFTWARE-DEVELOPMENT","kind":"standard","related":["LEARNING-VOCABULARY"]}
```
<!-- /docs-graph -->

Use [Vocabulary lifecycle](README.md) and LANG-03. Glosses are editorial starting points, not fixed learner copy; verify scope and context against taught material.

| Preferred term | Accessible Vietnamese gloss | Distinction / usage |
| --- | --- | --- |
| Hardware | Phần vật lý của máy | Dùng tiếng Việt tự nhiên khi không cần thuật ngữ. |
| Software | Chương trình và dữ liệu điều khiển máy | Phân biệt Hardware. |
| Operating System (OS) | Phần mềm quản lý tài nguyên và cung cấp môi trường chạy ứng dụng | Phân biệt ứng dụng. |
| CPU | Bộ xử lý thực hiện lệnh | Mở rộng Central Processing Unit khi giới thiệu. |
| RAM | Bộ nhớ làm việc tạm thời | Phân biệt lưu trữ lâu dài. |
| Process | Một chương trình đang được hệ điều hành thực thi | Không đồng nhất với tệp chương trình. |
| IP Address | Địa chỉ dùng để định danh giao tiếp trên mạng IP | Không suy ra danh tính người dùng. |
| Domain Name | Tên giúp truy cập tài nguyên mạng dễ nhớ hơn địa chỉ số | Phân biệt DNS. |
| DNS | Hệ thống phân giải tên miền và thông tin liên quan | Không chỉ là một máy chủ. |
| Port | Số dùng để phân biệt điểm giao tiếp dịch vụ trên máy | Theo giao thức/ngữ cảnh. |
| URL | Địa chỉ của tài nguyên, chẳng hạn một trang web | Uniform Resource Locator. Tên miền chỉ là một phần của URL trong ví dụ web; phần `#...` không được gửi trong yêu cầu HTTP. |
| Client | Bên gửi yêu cầu sử dụng dịch vụ | Vai trò giao tiếp; không nhất thiết là máy riêng biệt. |
| Server | Bên cung cấp dịch vụ | Vai trò giao tiếp; không nhất thiết là máy riêng biệt. |
| Frontend | Phần người dùng tương tác | Không mặc định một kiến trúc. |
| Backend | Phần xử lý nghiệp vụ và dịch vụ phía sau | Không mặc định một kiến trúc. |
| HTTP | Giao thức trao đổi thông tin trên web | Hypertext Transfer Protocol. |
| HTTPS | HTTP được bảo vệ bằng TLS | Không bảo đảm toàn bộ ứng dụng an toàn. |
| Request | Yêu cầu gửi đi | Nêu bên gửi, bên nhận và dữ liệu cụ thể. |
| Response | Phản hồi nhận về | Phân biệt Request. |
| Method | Phần cho biết bên gửi muốn làm gì trong một yêu cầu HTTP | Ví dụ `GET` để lấy thông tin; tác động cụ thể còn tùy hợp đồng API. |
| Header | Trường thông tin đi kèm yêu cầu hoặc phản hồi HTTP | Ví dụ `Content-Type` cho biết kiểu nội dung, không phải chính nội dung. |
| Body | Phần chứa nội dung của yêu cầu hoặc phản hồi HTTP, nếu có | Ví dụ yêu cầu `GET` đọc mục M07 trong giỏ không có Body, còn phản hồi chứa JSON. |
| Status Code | Mã trong phản hồi cho biết kết quả ở mức HTTP | Mã `200` không tự chứng minh kết quả nghiệp vụ đúng. Nếu không nhận được phản hồi HTTP thì không có mã phản hồi để đọc. |
| API | Giao diện cho các phần mềm giao tiếp theo hợp đồng | Không đồng nhất với HTTP hoặc UI. |
| Endpoint | Điểm tiếp nhận yêu cầu tại một địa chỉ của API dùng HTTP | Đối chiếu địa chỉ cùng Method để nhận diện thao tác theo hợp đồng API; không mặc định có một lớp phần mềm riêng. |
| DevTools | Bộ công cụ dành cho nhà phát triển, tích hợp trong trình duyệt | Chọn thẻ Network khi cần xem các yêu cầu của trình duyệt. |
| Network | Thẻ trong DevTools để xem các yêu cầu và phản hồi mà trình duyệt ghi nhận | Ở đây là tên thẻ, không phải thuật ngữ chỉ mạng máy tính; thẻ không cho thấy toàn bộ xử lý bên trong dịch vụ. |
| Payload | Dữ liệu gửi đi trong yêu cầu đang xét | Nghĩa dùng khi đọc thẻ `Payload` của Network, nếu có; phân biệt với dữ liệu máy chủ trả về trong thẻ `Response`. |
| Integration | Sự phối hợp giữa các thành phần hoặc hệ thống | Nêu các bên trao đổi gì; không suy ra các bên hoàn tất cùng lúc. |
| Dependency | Sự phụ thuộc vào dữ liệu hoặc kết quả của phần khác | Nêu điều kiện để bước phụ thuộc có thể đi tiếp; không mặc định mọi bước phải chờ nhau. |
| Data Type | Kiểu cho biết hệ thống hiểu và xử lý giá trị ra sao | Cách một giá trị hiển thị không tự cho biết kiểu lưu trữ. |
| String | Chuỗi ký tự | Dùng cho mã hoặc số điện thoại khi cần giữ số 0 đầu hay dấu cộng; không đọc thành số chỉ vì có chữ số. |
| Integer | Số nguyên | Kiểu số nguyên không quyết định trường có cho nhập số âm hay không. |
| Boolean | Kiểu có hai giá trị đúng hoặc sai | Phân biệt giá trị `false` với chuỗi `"false"`. |
| Null | Giá trị biểu thị chưa có hoặc không có thông tin theo quy ước | Phân biệt `null` với trường vắng mặt, chuỗi rỗng, `0` và `false`. |
| Object | Đối tượng gom các giá trị theo tên trường | Trong mẫu JSON, đọc tên trường để tìm giá trị. |
| Array | Mảng, danh sách phần tử có thứ tự | Khi cần tìm theo mã, đừng mặc định phần tử vẫn ở vị trí cũ. |
| Default Value | Giá trị hệ thống dùng khi điều kiện đã định được đáp ứng | Không phải một kiểu dữ liệu; gửi `null` không mặc nhiên kích hoạt mặc định. |
| Database | Nơi tổ chức và lưu trữ dữ liệu để truy xuất/quản lý | Phân biệt tệp và hệ quản trị theo ngữ cảnh. |
| DBMS | Phần mềm quản lý cơ sở dữ liệu | Database Management System; hỗ trợ đọc, ghi và áp dụng quy tắc đã khai báo, không phải tập dữ liệu được quản lý. |
| Primary Key (PK) | Khóa chính nhận diện duy nhất một bản ghi trong bảng | Có thể gồm nhiều cột: tổ hợp phải duy nhất và không cột nào trong khóa được nhận `null`. |
| Foreign Key (FK) | Khóa ngoại tham chiếu một khóa hợp lệ | Khóa đích thường là khóa chính; khóa ngoại không tự làm giá trị duy nhất hay bắt buộc. |
| JSON | Định dạng biểu diễn dữ liệu dạng đối tượng, mảng và giá trị | JavaScript Object Notation; không đồng nhất với cơ sở dữ liệu. |
| XML | Định dạng biểu diễn dữ liệu bằng thẻ đánh dấu | Extensible Markup Language. |
| CSV | Định dạng văn bản biểu diễn dữ liệu dạng bảng bằng các trường phân cách | Comma-Separated Values; kiểm tra quy ước phân cách thực tế. |
| CRUD | Bốn nhóm thao tác dữ liệu: tạo, đọc, cập nhật, xóa | Create, Read, Update, Delete; gọi tên mục đích thao tác, không chỉ ra cơ chế xử lý hay lưu. |
| Cache | Bộ nhớ đệm giữ dữ liệu để dùng tiếp | Hai màn hình chưa khớp không đủ để kết luận do bộ nhớ đệm. |
| Data Consistency | Tính nhất quán: cùng dữ liệu cho kết quả phù hợp ở các nơi đọc theo quy tắc đã định | Đối chiếu đúng dữ liệu và mốc áp dụng; không mặc định mọi nơi phải khớp ngay. |
| Data Persistence | Khả năng dữ liệu được lưu và giữ lại để dùng tiếp | Thấy dữ liệu khi tải lại chỉ là bằng chứng ở lần quan sát, không cho biết nơi hoặc cách lưu. |
| Account | Bản ghi ứng dụng quản lý để gắn thông tin và hoạt động với người dùng | Không đồng nhất với người dùng, mã định danh hay phiên đăng nhập. |
| Identity | Thông tin dùng để phân biệt một chủ thể trong phạm vi hệ thống | Không mặc định là danh tính ngoài đời hoặc có ý nghĩa giống nhau ở các hệ thống. |
| Identifier | Giá trị dùng để chỉ ra đúng đối tượng trong phạm vi đã định | Mã người dùng có thể là một ví dụ; biết mã hay tên đăng nhập không phải bằng chứng xác thực. |
| Credential | Trong ngữ cảnh NIST SP 800-63B-4, thông tin liên kết định danh với một hoặc nhiều phương thức xác thực | Không dùng như từ đồng nghĩa với riêng email, tên đăng nhập hay mật khẩu trong ngữ cảnh này. |
| Authentication | Xác minh người dùng hoặc thực thể là ai | Phân biệt Authorization. |
| OTP (One-Time Password) | Mã dùng một lần | Xét mã chứng minh điều gì; chỉ thấy ô nhập OTP chưa đủ để kết luận có MFA. |
| MFA (Multi-Factor Authentication) | Xác thực bằng ít nhất hai loại yếu tố khác nhau | Xét loại bằng chứng được kiểm tra, không đếm màn hình hoặc số bước. |
| SSO (Single Sign-On) | Đăng nhập một lần để dùng nhiều ứng dụng có quan hệ tin cậy | Có thể dùng lại phiên nhà cung cấp nếu phiên còn hợp lệ và chính sách cho phép; từng ứng dụng vẫn xét điều kiện truy cập và có thể có phiên riêng. |
| Authorization | Xác định thực thể được phép làm gì | Không đồng nhất với đăng nhập. |
| Session | Phiên tương tác với ứng dụng | Kiểm tra cách quản lý phiên thực tế. |
| Session ID | Mã dùng để tham chiếu một phiên | Không phải mã tài khoản; trong mô hình máy chủ giữ phiên, Cookie có thể mang mã phiên. |
| Cookie | Dữ liệu trình duyệt lưu và gửi theo quy tắc HTTP | Không đồng nhất với Session. |
| Token | Giá trị đại diện cho thông tin hoặc quyền theo hợp đồng | Không phải mọi Token là JWT hoặc quyền truy cập. |
| Access Token | Giá trị dùng để truy cập tài nguyên trong phạm vi và thời hạn đã cấp | Ứng dụng gửi access token cho dịch vụ tài nguyên; dịch vụ kiểm tra hiệu lực, phạm vi token và quyền truy cập. |
| Refresh Token | Giá trị dùng để xin access token mới nếu hệ thống hỗ trợ | Khi làm mới và refresh token còn hợp lệ, ứng dụng chỉ gửi nó cho bên cấp token; không gửi cho dịch vụ tài nguyên. |
| Role | Vai trò trong mô hình phân quyền | Nêu mô hình quyền thực tế. |
| Permission | Quyền thực hiện hành động cụ thể | Phân biệt Role. |
| RBAC (Role-Based Access Control) | Kiểm soát truy cập theo vai trò | Ứng dụng còn có thể giới hạn quyền theo chủ sở hữu, chi nhánh hoặc điều kiện nghiệp vụ. |
| SDLC | Vòng đời phát triển phần mềm | Software Development Lifecycle; không mặc định một mô hình tuần tự. |
| Waterfall | Mô hình phát triển tuần tự | Không mặc định mọi dự án áp dụng giống nhau. |
| V-model | Mô hình thể hiện quan hệ giữa phát triển và kiểm thử | Không áp đặt mọi mức test chạy theo một thứ tự. |
| Agile | Cách tiếp cận phát triển linh hoạt, thích nghi | Không đồng nhất với Scrum. |
| Iterative | Phát triển theo các vòng, quay lại xem xét và cải tiến phần đã có | Cùng một thay đổi có thể vừa cải tiến phần đã có, vừa bổ sung khả năng dùng được. |
| Incremental | Phát triển bằng cách bổ sung từng phần có thể dùng được so với trước | Một việc nội bộ đã xong không tự chứng minh có thêm khả năng dùng được. Dùng được không đồng nghĩa đã phát hành. |
| Scrum | Khung làm việc để phát triển sản phẩm phức tạp | Không đồng nhất với Agile nói chung. |
| Sprint | Khoảng thời gian làm việc có độ dài cố định, tối đa một tháng, trong Scrum | Bao gồm các sự kiện và công việc của Sprint, không chỉ thời gian lập trình. |
| Product Backlog | Danh sách có thứ tự về những việc cần làm để cải thiện sản phẩm | Được cập nhật khi có thông tin mới; không giới hạn trong một Sprint. |
| Product Goal | Mục tiêu dài hạn về trạng thái sản phẩm mà nhóm Scrum hướng tới | Là cam kết của Product Backlog, không phải danh sách các mục việc. |
| Sprint Backlog | Kế hoạch cho Sprint gồm Sprint Goal, các mục đã chọn từ Product Backlog và cách thực hiện | Developers cập nhật kế hoạch khi có thông tin mới; đây không chỉ là danh sách các mục việc. |
| Sprint Goal | Mục tiêu duy nhất của một Sprint, định hướng cách nhóm chọn và điều chỉnh công việc | Là cam kết của Sprint Backlog; đóng hết các mục việc không tự chứng minh mục tiêu đã đạt. |
| Increment | Phần kết quả tích hợp, dùng được và hoạt động cùng những phần đã có | Phải đáp ứng Definition of Done; dùng được không có nghĩa đã phát hành. |
| Definition of Done (DoD) | Chuẩn chất lượng dùng chung mà kết quả tích hợp phải đáp ứng để được coi là hoàn thành | Là cam kết của Increment; khác Acceptance Criteria cho một yêu cầu cụ thể. |
| Kanban | Phương pháp quản lý và cải thiện dòng công việc | Không đồng nhất với Scrum. |
| WIP (Work in Progress) | Các việc đã bắt đầu nhưng chưa kết thúc theo định nghĩa của luồng đang xét | Việc đã bắt đầu vẫn tính khi bị chặn giữa luồng; giới hạn WIP chỉ áp dụng trong phạm vi đã định, không mặc định theo từng cột. |
| BA (Business Analyst) | Người phân tích nghiệp vụ và nhu cầu | Không gọi mọi business representative là BA. |
| PO (Product Owner) | Người đảm nhiệm trách nhiệm về giá trị sản phẩm trong ngữ cảnh vai trò này | Không đánh đồng với PM. |
| PM (Project Manager) | Người quản lý dự án | Abbreviation có thể khác trong ngữ cảnh, xác minh khi dùng. |
| Product Manager | Người tìm hiểu nhu cầu và định hướng sản phẩm | Chữ PM có thể chỉ Product Manager hoặc Project Manager; không đồng nhất với Product Owner. |
| Developer | Người phát triển phần mềm | Trong câu thường dùng tiếng Việt tự nhiên. |
| Tester | Người kiểm thử | Trong câu thường dùng tiếng Việt tự nhiên. |
| DevOps | Cách tiếp cận cộng tác và cải tiến giữa phát triển, vận hành | Không chỉ là một chức danh. |
| User Story | Mô tả nhu cầu người dùng và giá trị họ muốn nhận | Không đồng nhất với toàn bộ đặc tả. |
| Acceptance Criteria | Điều kiện cần đáp ứng để chấp nhận công việc | Có thể là căn cứ cho kiểm thử; không tự đồng nhất với Test Case. |
| Requirements | Các nhu cầu, điều kiện hoặc khả năng hệ thống cần đáp ứng | Giữ chính xác phạm vi/ngữ cảnh. |
| Business Rule | Quy tắc nghiệp vụ cần tuân theo | Có thể giới hạn hành vi; không tự quy định mọi chi tiết triển khai hoặc câu chữ thông báo. |
| Work Item | Mục công việc được ghi lại để theo dõi | Có thể là việc cần làm, nhu cầu hoặc vấn đề; không mặc định mọi mục là Bug. Xem [Severity và Priority](core-testing.md) khi đánh giá vấn đề. |
| Ticket / Issue | Phiếu theo dõi công việc (tên gọi tùy công cụ) | Trong ngữ cảnh Work Item, không mặc định là lỗi. |
| Backlog | Danh sách các việc có thể cần làm, được sắp theo cách của nhóm | Không đồng nhất với việc đã chọn; không mặc định là Product Backlog hoặc Sprint Backlog của Scrum. |
| Reporter | Người ghi nhận vấn đề hoặc đưa việc vào hệ thống theo dõi | Có thể là cùng người với Assignee. |
| Assignee | Người hoặc đầu mối được giao phụ trách một mục công việc | Phân công không chỉ ra nguyên nhân gây lỗi. |
| Blocker | Vướng mắc khiến phần việc dự định hiện chưa thể tiếp tục | Nêu đúng phần bị chặn và điều kiện còn thiếu; quan hệ Dependency vẫn còn khi điều kiện đã được đáp ứng và không còn chặn bước đó. |
| DEV | Môi trường phát triển | Tên và chức năng tùy dự án. |
| TEST | Môi trường kiểm thử | Tên và chức năng tùy dự án. |
| UAT | Kiểm thử chấp nhận của người dùng; có thể chỉ môi trường phục vụ hoạt động này | Không đồng nhất hoạt động với môi trường. |
| Staging | Môi trường chuẩn bị phát hành | Kiểm tra mức tương đồng thực tế với PROD. |
| PROD | Môi trường vận hành thực tế | Không dùng dữ liệu hoặc truy cập thật khi không được phép. |
| Environment | Bối cảnh phần mềm chạy | Gồm bản phần mềm, cấu hình, tài nguyên, kết nối, dữ liệu và quyền. URL hoặc tên môi trường không xác nhận đủ các điều kiện này. |
| Sandbox | Vùng hoặc dịch vụ dành cho thử trong điều kiện được kiểm soát | Không mặc định mọi sandbox đều không có tác động thật. |
| Build | Tạo bản phần mềm từ nguồn và cấu hình | Phân biệt Deployment. |
| Deployment | Đưa bản phần mềm tới môi trường | Không nhất thiết đã Release. |
| Release | Đưa tính năng hoặc phiên bản tới đối tượng sử dụng | Không đồng nhất với Deployment. |
| Artifact | Đầu ra được nhận diện và lưu để dùng sau | Gói phần mềm có thể dùng để triển khai; báo cáo kiểm tra cũng là một artifact nhưng không phải gói chạy. |
| Version | Nhãn nhận diện phiên bản phần mềm theo quy ước dự án | Nhiều Build ID có thể mang cùng một Version; nhãn ở một thành phần không tự nhận diện bản của thành phần khác. |
| Build ID | Mã nhận diện lần dựng hoặc gói phần mềm theo quy ước dự án | Không phải nhãn Version hay mã nhận diện mốc nguồn. |
| Feature Flag | Thiết lập điều khiển việc mở tính năng theo đối tượng hoặc điều kiện | Không suy giá trị của thiết lập chỉ từ việc nút có hiện hay không; phân biệt bản đã triển khai và phạm vi được dùng. |
| Rollback | Quay về bản hoặc trạng thái đã biết trước đó khi hệ thống hỗ trợ | Cần có quyền và bằng chứng quay về; không suy từ triển khai chưa hoàn tất hoặc mặc định dữ liệu tự hoàn tác. |
| Pipeline | Cách tổ chức các việc dựng bản, kiểm tra và chuyển bản trong ngữ cảnh phát triển phần mềm | Các việc có thể chạy song song hoặc theo điều kiện khác nhau. Không mặc định một thứ tự duy nhất. |
| CI (Continuous Integration) | Tích hợp thay đổi thường xuyên và dùng kiểm tra tự động để phát hiện vấn đề sớm | Dấu xanh chỉ cho biết kết quả của các kiểm tra đã chạy. |
| Continuous Delivery (CD) | Giữ thay đổi sẵn sàng để triển khai | Việc đưa bản đủ điều kiện lên PROD có thể cần quyết định riêng; phân biệt Continuous Deployment. |
| Continuous Deployment (CD) | Tự động đưa thay đổi đáp ứng điều kiện tới PROD theo chính sách | Không mặc định bỏ kiểm tra hoặc phê duyệt; chỉ tự động vào TEST chưa chứng minh đây là cách làm của đội. |
| Version Control | Quản lý lịch sử thay đổi của mã nguồn hoặc sản phẩm công việc | Phân biệt Git với dịch vụ lưu trữ Git. |
| Repository | Kho lưu dữ liệu quản lý phiên bản và lịch sử thay đổi | Có kho cục bộ và kho từ xa; phân biệt với dịch vụ hỗ trợ lưu kho và phối hợp. |
| Staging Area | Vùng chuẩn bị của Git giữ trạng thái tệp được chọn cho lần commit tiếp | Không phải môi trường Staging; lưu thêm vào tệp không tự cập nhật phần đã chọn. |
| Commit | Mốc ghi ảnh chụp trạng thái nội dung được quản lý | Trong Git, phần đã chọn được ghi; mã và lời nhắn commit không chứng minh hành vi đúng. |
| Branch | Tên tham chiếu thường tiến theo các commit của một đường phát triển | Không phải môi trường chạy. |
| Tag | Tên đánh dấu một mốc đã chọn trong lịch sử | Thường không tự tiến cùng nhánh; không chứng minh bản đã triển khai hay phát hành. |
| Revision | Mốc trạng thái của mã nguồn được nhận diện trong lịch sử | Commit SHA nhận diện một commit Git; không phải Build ID hay bằng chứng bản đang chạy. |
| Pull Request (PR) / Merge Request (MR) | Đề xuất xem xét và hợp nhất thay đổi từ nhánh nguồn vào nhánh đích | Trên nền tảng phối hợp, không phải commit; được duyệt hoặc có check đạt không đồng nghĩa đã hợp nhất. |
| Log | Bản ghi sự kiện hoặc thông tin hoạt động | Không tự suy ra nguyên nhân từ một dòng log. |
| Request ID | Mã nhận diện một yêu cầu theo quy ước hệ thống | Không mặc định dùng để nhận diện người dùng hay toàn bộ lần xử lý qua nhiều thành phần. |
| Correlation ID | Mã liên kết các sự kiện liên quan khi được truyền và ghi nhất quán | Phân biệt Request ID; mã giống nhau hoặc thời điểm gần nhau không tự chứng minh nguyên nhân. |
| Shift-left | Đưa hoạt động kiểm thử phù hợp về sớm hơn | Không thay thế toàn bộ kiểm thử muộn. |
| TDD (Test-Driven Development) | Phát triển dựa trên kiểm thử được viết trước | Phân biệt BDD và [ATDD](test-design.md). |
| BDD (Behavior-Driven Development) | Phát triển dựa trên mô tả hành vi mong muốn | Không đồng nhất với công cụ hoặc cú pháp Given/When/Then. |
