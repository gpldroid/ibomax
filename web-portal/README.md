# IBOMax Web Portal

بوابة عربية RTL لإدارة أجهزة IBOMax وقوائم تشغيل M3U.

## المتطلبات

- Node.js 20 أو أحدث
- Supabase project
- Cloudflare Pages Functions

## التشغيل المحلي

```bash
cd web-portal
npm install
npm run dev
```

## البناء

```bash
npm run build
npm run preview
```

## متغيرات Cloudflare Pages

في **Settings → Variables and Secrets** أضف المتغيرين إلى بيئتي Production وPreview:

- `SUPABASE_URL`: رابط مشروع Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: مفتاح الخدمة السري، ويُحفظ كـ Secret.

لا تضع مفتاح الخدمة في React أو أي متغير يبدأ بـ `VITE_`. تستخدمه Pages Functions على الخادم فقط.

## مخطط قاعدة البيانات المعتمد

تعتمد الواجهة والخلفية حصراً على الأعمدة التالية:

- `devices(device_id, device_key, status)`
- `playlists(device_id, name, m3u_url)`

مفتاح جدول `playlists` مركب من `device_id` و`name`. يتم تسجيل الجهاز أول مرة عبر:

`POST /api/device/register`

وتتحقق بوابة الويب عبر:

`POST /api/device/login`

أما قراءة القوائم وإضافتها فتتم عبر `POST/PUT /api/playlists` والحذف عبر `DELETE /api/playlists/:name`.

تُنشأ الأجهزة الجديدة بحالة `active`. جميع عمليات قاعدة البيانات تمر عبر Pages Functions باستخدام مفتاح الخدمة، مع تفعيل RLS على الجدولين.

## Cloudflare Pages

- Root directory: `web-portal`
- Build command: `npm run build`
- Output directory: `dist`
- Production branch: `main`
