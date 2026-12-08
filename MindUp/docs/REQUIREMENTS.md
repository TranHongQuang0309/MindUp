
# MindUp - System Requirements

## 1. Functional Requirements

### Authentication and Account Management

- FR-001: Đăng ký tài khoản.
- FR-002: Đăng nhập.
- FR-003: Đăng xuất.
- FR-004: Quản lý thông tin cá nhân.

### Practice Content

- FR-005: Lựa chọn nội dung luyện tập.
- FR-014: Quản lý nội dung luyện tập dùng chung.

### Argumentation Practice

- FR-006: Bắt đầu phiên luyện tập.
- FR-007: Trình bày lập luận.
- FR-008: Quản lý ghi chú.
- FR-009: Quản lý tài liệu tham khảo.
- FR-012: Lưu phiên bản lập luận.
- FR-013: Quản lý lịch sử luyện tập.

### Administration

- FR-015: Quản trị tài khoản.

### AI Integration

- FR-016: Phản hồi lập luận bằng AI ở mức tối thiểu.

Requirement identifiers must be synchronized
with the latest approved SRS.

## 2. Detailed Requirements

### FR-006: Start Practice Session

Actor: User

Description:
Người dùng bắt đầu một phiên luyện tập
từ nội dung luyện tập đã lựa chọn.

Requirements:
- Người dùng phải được xác thực.
- Nội dung luyện tập phải có thể truy cập.
- Tạo phiên thuộc người dùng hiện tại.
- Lưu snapshot của nội dung luyện tập.
- Khởi tạo dữ liệu bài lập luận cần thiết.

Acceptance Criteria:
- Phiên luyện tập được tạo thành công.
- Quan hệ dữ liệu chính xác.
- Snapshot được lưu đầy đủ.
- Người dùng khác không thể truy cập trái phép.

### FR-007: Present Argument

Actor: User

Requirements:
- Hỗ trợ nhập lập luận bằng văn bản.
- Hỗ trợ ghi âm.
- Cho phép cập nhật bài lập luận.
- Cho phép lựa chọn hoặc gỡ bản ghi âm.
- Tuân thủ trạng thái phiên luyện tập.
- Bảo vệ dữ liệu trước xung đột cập nhật.

Acceptance Criteria:
- Nội dung được lưu chính xác.
- Bản ghi âm được lưu trữ riêng tư.
- Người dùng không thể chỉnh sửa bài của người khác.
- Xử lý dữ liệu không hợp lệ.
- Không làm mất dữ liệu lịch sử.

### FR-008: Manage Notes

Actor: User

Requirements:
- Xem danh sách ghi chú.
- Thêm ghi chú.
- Chỉnh sửa ghi chú.
- Xóa ghi chú.
- Ghi chú thuộc phiên luyện tập tương ứng.

### FR-009: Manage Reference Sources

Actor: User

Requirements:
- Xem tài liệu tham khảo.
- Thêm tài liệu tham khảo.
- Chỉnh sửa tài liệu tham khảo.
- Xóa tài liệu tham khảo.
- Kiểm tra quyền sở hữu phiên luyện tập.

### FR-014: Manage Shared Practice Content

Actor: Admin

Requirements:
- Administrators can list, search, filter and view shared practice content.
- Administrators can create shared content with available status.
- The authenticated administrator is recorded as the creator.
- Any administrator can update shared content without changing its creator.
- Shared content uses a 20–150 character neutral title, a 100–600 character
  contextual description and required guidance that supports reflection
  without supplying a model answer.
- Description and guidance do not contain source URLs; structured source
  management is handled separately when that module is implemented.
- Each shared content item selects between one and three active topics and one
  active argument structure.
- Administrators review the complete editorial checklist and provide one
  confirmation before creating, updating or restoring shared content.
- Title, description, guidance, topics and argument structure are editable
  without changing the original creator.
- Status changes use a dedicated endpoint and support available or unavailable.
- Administration APIs never expose or mutate private practice content.
- Unavailable content cannot start new sessions.
- Existing practice sessions retain their content snapshots.
- Shared content is not physically deleted through this feature.

### FR-012: Save Argument Version

Actor: User

Requirements:
- Lưu snapshot của bài lập luận.
- Quản lý số thứ tự phiên bản.
- Bảo toàn nội dung phiên bản cũ.
- Bảo toàn bản ghi âm được tham chiếu.
- Không snapshot lịch sử ghi chú và nguồn.

### FR-013: Manage Practice History

Actor: User

Requirements:
- Xem danh sách phiên luyện tập.
- Xem chi tiết phiên luyện tập.
- Tiếp tục phiên luyện tập theo quy tắc trạng thái.
- Xóa phiên luyện tập theo quy tắc nghiệp vụ.
- Phân trang danh sách.
- Kiểm tra quyền sở hữu.

### FR-015: Manage User Accounts

Actor: Admin

Requirements:
- Admin APIs require an authenticated, active and verified administrator.
- Administrators can list, search, filter and view user accounts.
- Account responses must not expose credentials, tokens or session payloads.
- Administrators can change only regular-user status between active and locked.
- Administrator status and roles cannot be changed through this feature.
- Locking a user revokes all existing sessions without deleting practice data.
- Unlocking a user does not restore revoked sessions.
- Reapplying the current status succeeds without updating the account timestamp.

### FR-016: AI Feedback

Requirements:
- Người dùng chủ động yêu cầu phản hồi cho một phiên bản lập luận đã lưu thuộc phiên của mình.
- Đầu vào ưu tiên `body_snapshot`; phiên bản chỉ có audio phải dùng transcript đã hoàn thành của đúng bản ghi được tham chiếu.
- Mỗi kết quả gồm đúng ba câu hỏi gợi mở bằng tiếng Việt.
- Không chấm điểm, khen chê, kết luận chất lượng, viết lại hoặc viết tiếp bài lập luận.
- Lưu phiên bản, đầu vào thực tế, trạng thái và kết quả để người dùng xem lại.
- Xử lý bất đồng bộ qua database queue và dùng chung Gemini provider/project quota với transcription.
- Yêu cầu đang xử lý là idempotent; kết quả hoàn tất được tái sử dụng; lỗi được thử lại theo phân loại an toàn.
- Các giới hạn yêu cầu, timeout và retry phải cấu hình được.
- Lỗi AI không thay đổi bài lập luận, revision, argument versions hoặc lifecycle phiên.
- Không triển khai hướng dẫn lập luận từng bước.

### FR-017: Audio Transcription

Requirements:
- Người dùng được yêu cầu chép lời bản ghi âm thuộc phiên luyện tập của mình.
- Gemini Developer API xử lý bất đồng bộ qua database queue; model được cấu hình bằng biến môi trường.
- Bản ghi tối đa 15 phút và tệp gửi provider không vượt 10.000.000 byte.
- Kết quả, trạng thái và lỗi an toàn được lưu trên bản ghi; bản ghi gốc luôn được bảo toàn.
- Yêu cầu đang xử lý là idempotent; kết quả hoàn tất được tái sử dụng; lỗi có thể thử lại tối đa ba lần gọi provider.
- Transcript không tự ghi đè bài lập luận, không thay đổi revision, phiên bản hoặc lifecycle phiên.
- Hạn mức mặc định có thể cấu hình: 5 yêu cầu mới/người/ngày, 400 lần gọi provider/project/ngày và 10 lần/phút.
- BE-013 không nằm trong phạm vi chức năng này.

## 3. Business Rules

BR-001:
Mỗi phiên luyện tập thuộc một người dùng.

BR-002:
Mỗi phiên bắt đầu từ một nội dung luyện tập.

BR-003:
Phiên lưu snapshot nội dung tại thời điểm bắt đầu.

BR-004:
Xóa nội dung luyện tập gốc không được làm mất
dữ liệu phiên luyện tập cũ.

BR-005:
Phiên bản chỉ lưu snapshot bài lập luận.

BR-006:
Ghi chú và tài liệu tham khảo thuộc phiên luyện tập.

BR-007:
Bản ghi âm phải được lưu trữ riêng tư.

BR-008:
Gỡ bản ghi âm hiện tại không được làm mất
bản ghi đang được phiên bản lịch sử tham chiếu.

BR-009:
Chuyển giọng nói thành văn bản thất bại
không được làm mất bản ghi âm.

BR-010:
Phản hồi AI thất bại không được ngăn cản
quá trình luyện tập thông thường.

BR-011:
Người dùng chỉ được thao tác trên dữ liệu
mà họ có quyền truy cập.

BR-012:
Các thao tác cập nhật phải tuân thủ
cơ chế revision hiện có.

## 4. Non-functional Requirements

### Security

- Authentication.
- Authorization.
- Input validation.
- Password hashing.
- Private file storage.
- Sensitive data protection.

### Reliability

- Database consistency.
- Transaction management.
- Error handling.
- Concurrency protection.

### Maintainability

- Consistent coding conventions.
- Modular architecture.
- Automated testing.
- API documentation.

### Performance

- Pagination for large lists.
- Appropriate database indexes.
- Avoid unnecessary database queries.

## 5. Out of Scope

- Real-time multiplayer debate.
- Social networking features.
- Step-by-step AI argument coaching.
- Unapproved external integrations.

## 6. Open Requirements

Unresolved business decisions must be documented
here and must not be silently invented.

Refer to the latest approved SRS and Use Case
specifications before implementation.
