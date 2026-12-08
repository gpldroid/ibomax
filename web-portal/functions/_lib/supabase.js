import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";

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

export async function verifyDevice(db, body) {
  const deviceId = typeof body?.device_id === "string" ? body.device_id.trim() : "";
  const deviceKey = typeof body?.device_key === "string" ? body.device_key.trim() : "";
  if (!deviceId || !deviceKey) return { error: "أدخل Device ID وDevice Key." };

  const { data, error } = await db.from("devices")
    .select("device_id, device_key_hash, status, trial_ends_at, created_at")
    .eq("device_id", deviceId).maybeSingle();

  if (error) return { error: "تعذر التحقق من الجهاز. تحقق من إعداد قاعدة البيانات." };
  if (!data || !data.device_key_hash) return { error: "بيانات الجهاز غير صحيحة." };

  const valid = await bcrypt.compare(deviceKey, data.device_key_hash);
  if (!valid) return { error: "بيانات الجهاز غير صحيحة." };

  const trialEnded = data.status === "trial" && data.trial_ends_at &&
    new Date(data.trial_ends_at).getTime() < Date.now();
  if (data.status === "expired" || trialEnded) {
    return { error: "انتهت الفترة التجريبية لهذا الجهاز." };
  }
  if (!["active", "trial"].includes(data.status)) {
    return { error: "حالة الجهاز لا تسمح بالوصول." };
  }

  return {
    device: {
      device_id: data.device_id,
      status: data.status,
      trial_ends_at: data.trial_ends_at,
      created_at: data.created_at,
    },
  };
}

export function isValidPlaylist(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const hasM3u = typeof body?.m3u_url === "string" && body.m3u_url.trim().length > 0;
  const hasXtream = ["xtream_host", "xtream_user", "xtream_pass"]
    .every((key) => typeof body?.[key] === "string" && body[key].trim().length > 0);
  if (!name || name.length > 100) return "اسم القائمة مطلوب (حتى 100 حرف).";
  if (hasM3u === hasXtream) return "أدخل رابط M3U أو بيانات Xtream Codes فقط.";
  if (hasM3u) {
    try {
      const url = new URL(body.m3u_url);
      if (!["http:", "https:"].includes(url.protocol)) return "رابط M3U غير صالح.";
    } catch { return "رابط M3U غير صالح."; }
  }
  if (hasXtream) {
    try {
      const url = new URL(body.xtream_host);
      if (!["http:", "https:"].includes(url.protocol)) return "عنوان Xtream غير صالح.";
    } catch { return "عنوان Xtream غير صالح."; }
  }
  return null;
}
