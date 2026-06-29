# BPB Real Panel

پنل fullstack برای مدیریت کاربران BPB، quota، تاریخ انقضا و subscription اختصاصی.

## ساختار

- Frontend: Next.js App Router
- Backend: Next.js API Routes
- Database: PostgreSQL
- ORM: Prisma
- Auth: JWT داخل cookie ادمین
- QR Code: `qrcode`

## راه اندازی

1. پکیج‌ها:

```bash
npm install
```

2. دیتابیس با Docker:

```bash
docker compose up -d
```

3. تنظیم `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5433/bpb_panel"
BPB_SUB_URL="https://i5s-iv8r0o8xeej8q5f1lgd5xgn3-9se.aligoodarzii550.workers.dev/sub/normal/SJ%40-0Irg9%24rYYd-X?app=xray"
JWT_SECRET="change-this-to-a-long-random-secret"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="change-this-admin-password"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

4. ساخت جدول‌ها:

```bash
npm run db:generate
npm run db:migrate -- --name init
```

5. اجرای پروژه:

```bash
npm run dev
```

آدرس‌ها:

```text
http://localhost:3000
http://localhost:3000/admin/login
http://localhost:3000/admin/users
```

## منطق subscription

لینک اصلی BPB فقط در backend داخل `BPB_SUB_URL` نگه داشته می‌شود. کاربر این لینک را نمی‌بیند.

لینک اختصاصی کاربر:

```text
https://your-domain.com/sub/USER_TOKEN?app=xray
```

endpoint `/sub/:token` این موارد را چک می‌کند:

- token معتبر باشد
- کاربر active باشد
- تاریخ انقضا نگذشته باشد
- `usedBytes` کمتر از `trafficLimitBytes` باشد

بعد از تایید، subscription اصلی BPB را fetch می‌کند، remark کانفیگ را با نام کاربر تغییر می‌دهد و خروجی را برمی‌گرداند.

## مصرف واقعی

در این نسخه `usedBytes` از پنل admin دستی/تقریبی ثبت می‌شود. برای مصرف دقیق باید در مرحله بعد یکی از این مسیرها اضافه شود:

- sync از Cloudflare Analytics API
- Worker جدا برای هر 2 تا 3 کاربر
- مسیرهای BPB جدا و job دوره‌ای برای محاسبه مصرف

## تست

```bash
npm run lint
npm run build
```
# panel-vpn
