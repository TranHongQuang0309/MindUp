# MindUp Frontend

Giao diện MindUp được xây dựng bằng Next.js App Router, TypeScript và Tailwind CSS, kết nối Laravel API bằng Sanctum cookie/session.

## Chạy cục bộ

```bash
# PowerShell: Copy-Item .env.example .env.local
npm install
npm run dev
```

Đặt `NEXT_PUBLIC_API_URL` thành origin của Laravel, ví dụ `http://localhost:8000`. Frontend và backend phải dùng cùng hostname (`localhost` hoặc `127.0.0.1`) để trình duyệt đọc được cookie `XSRF-TOKEN`. Không đặt secret trong biến `NEXT_PUBLIC_*`.

Cấu hình Laravel phải cho phép đúng frontend origin, bật credentialed CORS và không dùng wildcard. Xác thực dùng Sanctum cookie và CSRF, không dùng JWT hoặc local storage.

## Kiểm tra

```bash
npm run test
npm run lint
npm run typecheck
npm run build
```

## Quy tắc tích hợp đã xác minh

- Phiên đã hoàn thành vẫn được chỉnh sửa theo contract backend.
- `revision` là metadata chống xung đột, không phải trường người dùng nhập.
- Không giả lập tìm kiếm trên dữ liệu chưa được API trả về.
- Không có API khôi phục phiên bản; API admin chỉ quản lý nội dung dùng chung.
- UI AI chưa thuộc FE-001/FE-002. Backend và tests hiện trả đúng ba câu hỏi, trong khi định hướng sản phẩm mới yêu cầu một câu hỏi mỗi lượt. Phải chốt lại contract trước khi triển khai màn hình AI.
- Email xác minh hiện mở URL ký số của backend. Sau khi URL thành công trong cùng trình duyệt, trang xác minh frontend tải lại trạng thái tài khoản.

## Nguyên tắc giao diện

- Thuật ngữ thống nhất: nội dung luyện tập, bài lập luận, câu hỏi gợi mở.
- Trạng thái luôn có chữ hoặc biểu tượng, không truyền đạt chỉ bằng màu.
- Chuyển động tôn trọng `prefers-reduced-motion`.
