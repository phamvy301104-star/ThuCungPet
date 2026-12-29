# Triển khai DichVuPet lên VPS (Vietnix hoặc bất kỳ VPS Ubuntu)

Mô hình: **Caddy** (HTTPS + phục vụ `frontend/dist`) → proxy `/api` và `/uploads` tới **Node (pm2, cổng 5000)** → **MongoDB Atlas**.
Frontend và API dùng chung một tên miền nên không cần cấu hình CORS/`VITE_API_URL`.

## Cách nhanh: chạy từ máy bạn qua Cloudflare Tunnel (demo, không cần VPS)
```powershell
powershell -ExecutionPolicy Bypass -File deploy\share.ps1
```
Script build, chạy server production ở cổng 8080 (phục vụ cả giao diện lẫn API) và in link `https://....trycloudflare.com`. Máy phải bật và có MongoDB chạy. Nhấn Ctrl+C để dừng. Link đổi mỗi lần chạy; muốn link cố định hãy dùng tunnel có tên (`-Token`) với tên miền của bạn.

## Triển khai trên VPS

## 1. Chuẩn bị
- VPS Ubuntu 22.04/24.04, RAM ≥ 2GB (khuyến nghị 4GB vì YOLO26l dùng ~750MB).
- Tên miền trỏ **A record** (cả `@` và `www`) về IP VPS.
- MongoDB Atlas (gói free): tạo cluster, user, rồi Network Access cho phép IP của VPS. Lấy chuỗi `mongodb+srv://...`.

## 2. Cài môi trường (1 lần)
```bash
sudo bash deploy/setup-vps.sh        # Node 22, pm2, Caddy, tường lửa, swap
```

## 3. Đưa mã nguồn lên `/var/www/dichvupet`
```bash
git clone <repo> /var/www/dichvupet     # hoặc scp/rsync từ máy bạn
cd /var/www/dichvupet
cp backend/.env.example backend/.env && nano backend/.env
```
Trong `backend/.env` bắt buộc đặt:
```
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=<chuỗi ngẫu nhiên ≥ 32 ký tự>   # tạo: openssl rand -hex 32
CLIENT_URL=https://ten-mien.vn
AI_API_KEY=<khóa Gemini MỚI>               # khóa cũ đã lộ, hãy tạo lại
GOOGLE_CLIENT_ID=<tùy chọn, để bật đăng nhập Google; thêm https://ten-mien.vn vào Authorized JavaScript origins>
SEPAY_WEBHOOK_KEY=<tùy chọn, nếu muốn tự xác nhận chuyển khoản>
```
Ứng dụng từ chối khởi động ở production nếu `JWT_SECRET` ngắn hơn 32 ký tự.

## 4. Build và chạy
```bash
bash deploy/deploy.sh                # build, tải model YOLO, chạy pm2
pm2 startup                          # chạy lệnh nó in ra để tự khởi động cùng VPS
```

## 5. Cấu hình Caddy
```bash
sudo cp deploy/Caddyfile /etc/caddy/Caddyfile
sudo sed -i 's/ten-mien.vn/TÊN-MIỀN-CỦA-BẠN/g' /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

## 6. Tạo tài khoản admin (KHÔNG chạy `npm run seed` ở production, nó xóa sạch dữ liệu)
```bash
cd backend && npm run create-admin -- admin@ten-mien.vn 'MatKhauManh!' 'Quản trị viên'
```
Sau đó đăng nhập → Dashboard → **Cài đặt** để nhập tài khoản ngân hàng và liên kết mạng xã hội, rồi thêm dịch vụ/sản phẩm trong Dashboard.

## 7. SePay (tùy chọn)
Webhook URL: `https://ten-mien.vn/api/payments/sepay-webhook`, kiểu xác thực API Key = `SEPAY_WEBHOOK_KEY`.

## Vận hành
- Cập nhật phiên bản mới: `git pull && bash deploy/deploy.sh`
- Log: `pm2 logs dichvupet-api`
- **Sao lưu**: thư mục `backend/uploads` (ảnh/video người dùng) và dữ liệu Atlas (bật backup).
- Giấy phép: trọng số YOLO26l là AGPL-3.0 (Ultralytics). Dùng thương mại cần xem xét giấy phép.
