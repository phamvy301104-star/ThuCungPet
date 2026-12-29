# DichVuPet

Nền tảng chăm sóc thú cưng toàn diện (dịch vụ · mua bán · cộng đồng · AI) với giao diện Premium Glassmorphism + 3D Motion. Frontend và Backend tách biệt hoàn toàn, giao tiếp qua REST API.

## Yêu cầu
- Node.js 20+
- MongoDB chạy tại `mongodb://127.0.0.1:27017` (hoặc đổi `MONGODB_URI`)

## Chạy dự án

```powershell
# 1. Backend (http://localhost:5000)
cd backend
copy .env.example .env      # chỉnh JWT_SECRET khi triển khai thật
npm install
npm run seed                # nạp dữ liệu mẫu + tài khoản demo
npm run dev

# 2. Frontend (http://localhost:5173, proxy /api -> :5000)
cd frontend
npm install
npm run dev
```

Tài khoản demo: `user@dichvupet.vn / User@123` · `admin@dichvupet.vn / Admin@123`

Kiểm tra: `npm run typecheck` (cả hai), `npm run build` (cả hai). Kiểm thử: `npm test` trong `backend` chạy unit test, kiểm thử API và kiểm thử đồng thời (cần MongoDB, dùng database tạm riêng, không gọi dịch vụ AI).

**Triển khai thật (VPS + Caddy + pm2 + MongoDB Atlas):** xem [deploy/README.md](deploy/README.md).

## Kiến trúc

**Frontend** (`frontend/src`): React + TypeScript + Vite + Tailwind CSS v4
- `components/animations` – SmoothScroll (Lenis + GSAP ScrollTrigger), Reveal, Parallax, Floating, Magnetic, TiltCard, PageTransition, CursorGlow, Hero3D (React Three Fiber, lazy-load)
- `components/ui`, `components/common`, `components/layout` – UI dùng chung
- `pages/*` – 12 trang độc lập (Home, Services, PetMarketplace, Community, Shop, Contact, Cart, Profile, Dashboard, Admin, AIChat, PetRecognition) + Auth
- `services` (gọi API) · `store` (Zustand) · `hooks` · `routes` · `layouts` · `types`
- Hỗ trợ `prefers-reduced-motion`: tắt Lenis, 3D, parallax, tilt, cursor và các animation CSS.

**Backend** (`backend/src`): Node.js + Express 5 + TypeScript + MongoDB (Mongoose)
- `routes` → `controllers` → `services` → `models`; `middlewares` (JWT, phân quyền `admin`, lỗi), `validators` (Zod)
- `integrations/ai-chat`, `ai-recognition`, `payment` – các provider có interface riêng; hiện là bản mô phỏng (rule-based / mock / sandbox), thay bằng dịch vụ thật mà không đổi controller.

## API chính (`/api`)
`auth` · `services` · `bookings` · `pets` · `products` · `orders` · `posts` · `contact` · `ai/chat` · `ai/recognize` · `admin/*`
