# IBOMax Web Portal

بوابة عربية RTL لإدارة قوائم التشغيل المرتبطة بجهاز IBOMax.

## المتطلبات

- Node.js 20 أو أحدث
- مشروع Supabase يحتوي جدولي `devices` و`playlists`
- Cloudflare Pages لتشغيل الواجهة وPages Functions

## التثبيت والتشغيل المحلي

من جذر المستودع:

```bash
cd web-portal
npm install
npm run dev
```

افتح الرابط الذي يعرضه Vite (غالباً http://localhost:5173).

## البناء

```bash
npm run build
npm run preview
```

## متغيرات Cloudflare Pages

من إعدادات المشروع: **Settings → Variables and Secrets** أضف المتغيرين التاليين لبيئتي Production وPreview:

- `SUPABASE_URL`: رابط مشروع Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: مفتاح الخدمة السري للمشروع.

لا تضف مفتاح `service_role` إلى ملفات `.env` التي تُرفع إلى GitHub أو إلى متغيرات Vite التي تبدأ بـ `VITE_`. لا يرسل التطبيق هذا المفتاح إلى المتصفح؛ تستخدمه Pages Functions على الخادم فقط.

## عقد قاعدة البيانات

تتوقع Pages Functions الأعمدة التالية:

- `devices`: `device_id`, `device_key_hash`, `status`, `trial_ends_at`, `created_at`.
- `playlists`: `id`, `device_id`, `name`, `m3u_url`, `xtream_host`, `xtream_user`, `xtream_pass`, `created_at`.

يجب أن تكون قيمة `device_key_hash` بصيغة bcrypt المتوافقة مع `bcryptjs`. يجب ألا تكون جداول Supabase متاحة مباشرة للمتصفح بمفتاح عام؛ جميع عمليات القراءة والكتابة تمر عبر Pages Functions وتتحقق من بيانات الجهاز.

## Cloudflare Pages

- Root directory: `web-portal`
- Build command: `npm run build`
- Build output directory: `dist`
- Production branch: `main`

بعد ربط المستودع، أضف متغيرات Supabase السرية أعلاه ثم أعد نشر المشروع.
