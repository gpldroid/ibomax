import { createClient } from "@supabase/supabase-js";

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function supabase(env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("إعدادات Supabase غير مكتملة في Cloudflare Pages.");
  }
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { "X-Client-Info": "ibomax-web-portal" } },
  });
}

export async function readBody(request) {
  try { return await request.json(); }
  catch { return null; }
}

function safeEqual(left, right) {
  const a = new TextEncoder().encode(String(left));
  const b = new TextEncoder().encode(String(right));
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function verifyDevice(db, body) {
  const deviceId = typeof body?.device_id === "string" ? body.device_id.trim().toUpperCase() : "";
  const deviceKey = typeof body?.device_key === "string" ? body.device_key.trim() : "";
  if (!deviceId || !deviceKey) return { error: "أدخل Device ID وDevice Key." };

  const { data, error } = await db.from("devices")
    .select("device_id, device_key, status")
    .eq("device_id", deviceId).maybeSingle();

  if (error) return { error: "تعذر التحقق من الجهاز. تحقق من إعداد قاعدة البيانات." };
  if (!data || !safeEqual(deviceKey, data.device_key)) {
    return { error: "بيانات الجهاز غير صحيحة." };
  }
  if (data.status !== "active") {
    return { error: "الجهاز غير مفعل حالياً. تواصل مع الدعم." };
  }
  return { device: { device_id: data.device_id, status: data.status } };
}

export function validatePlaylist(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const m3uUrl = typeof body?.m3u_url === "string" ? body.m3u_url.trim() : "";
  if (!name || name.length > 100) return "اسم القائمة مطلوب (حتى 100 حرف).";
  if (!m3uUrl || m3uUrl.length > 4096) return "رابط M3U مطلوب.";
  try {
    const url = new URL(m3uUrl);
    if (!["http:", "https:"].includes(url.protocol)) return "رابط M3U غير صالح.";
  } catch { return "رابط M3U غير صالح."; }
  return null;
}
