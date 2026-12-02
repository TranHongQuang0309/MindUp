# MindUp Frontend

Giao diện web MindUp được xây dựng bằng Next.js App Router, TypeScript và
Tailwind CSS. Frontend sử dụng Laravel Sanctum cookie/session từ backend;
không lưu API key hoặc access token trong mã nguồn trình duyệt.

## Chạy cục bộ

```bash
npm install
copy .env.example .env.local
npm run dev
```

Mở `http://localhost:3000`. Backend Laravel mặc định chạy tại
`http://localhost:8000` theo `NEXT_PUBLIC_API_URL`.

## Kiểm tra

```bash
npm run lint
npm run build
```

## Nguyên tắc giao diện

- Thuật ngữ thống nhất: nội dung luyện tập, bài lập luận, câu hỏi gợi mở.
- AI chỉ đặt câu hỏi, không chấm điểm hoặc viết bài thay người dùng.
- Trạng thái luôn có chữ hoặc biểu tượng, không truyền đạt chỉ bằng màu.
- Chuyển động tôn trọng `prefers-reduced-motion`.
- Các biến `NEXT_PUBLIC_*` là dữ liệu công khai; không đặt secret trong đó.
