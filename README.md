# Engo Web (`engo-web`)

Frontend Web App cho nền tảng học tiếng Anh **Engo**, xây dựng bằng **React 19 + Vite + TypeScript + Tailwind CSS v4 + shadcn/ui + RTK Query**.

## Yêu cầu môi trường

- Node.js >= 24 (khuyên dùng `v24.23.0` LTS)
- npm >= 10

## Cài đặt & Chạy local

```bash
# 1. Cài dependencies (tự động kích hoạt Husky Git hooks)
npm install

# 2. Tạo file biến môi trường từ bản mẫu
cp .env.example .env

# 3. Chạy dev server
npm run dev
```

- **Local URL:** `http://localhost:5173` (cần bật `engo-api` ở `http://localhost:3001`)

## Các lệnh thường dùng

| Lệnh             | Tác dụng                                           |
| ---------------- | -------------------------------------------------- |
| `npm run dev`    | Chạy dev server (HMR)                              |
| `npm run build`  | Kiểm tra TypeScript (`tsc -b`) và build ra `dist/` |
| `npm run lint`   | Kiểm tra lỗi code bằng Oxlint                      |
| `npm run format` | Format code bằng Prettier                          |
