import { json, readBody, supabase, verifyDevice } from "../../_lib/supabase.js";

export async function onRequestPost({ request, env }) {
  try {
    const body = await readBody(request);
    if (!body) return json({ error: "بيانات الطلب غير صالحة." }, 400);

    const deviceId = typeof body.device_id === "string" ? body.device_id.trim().toUpperCase() : "";
    const deviceKey = typeof body.device_key === "string" ? body.device_key.trim() : "";
    if (!/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(deviceId)) {
      return json({ error: "صيغة Device ID غير صالحة." }, 400);
    }
    if (!/^\d{6}$/.test(deviceKey)) {
      return json({ error: "Device Key يجب أن يتكون من 6 أرقام." }, 400);
    }

    const db = supabase(env);
    const { data: existing, error: lookupError } = await db.from("devices")
      .select("device_id, device_key, status")
      .eq("device_id", deviceId).maybeSingle();
    if (lookupError) return json({ error: "تعذر البحث عن الجهاز." }, 500);

    let device = existing;
    if (!existing) {
      const { data: inserted, error: insertError } = await db.from("devices")
        .insert({ device_id: deviceId, device_key: deviceKey, status: "active" })
        .select("device_id, device_key, status").single();

      if (insertError) {
        const { data: raced } = await db.from("devices")
          .select("device_id, device_key, status")
          .eq("device_id", deviceId).maybeSingle();
        if (!raced) return json({ error: "تعذر تسجيل الجهاز." }, 500);
        device = raced;
      } else {
        device = inserted;
      }
    }

    const verified = await verifyDevice(db, { device_id: deviceId, device_key: deviceKey });
    if (verified.error) {
      return json({ error: "هذا المعرّف مسجل بمفتاح مختلف. تواصل مع الدعم." }, 409);
    }

    const { data: playlists, error: playlistsError } = await db.from("playlists")
      .select("device_id, name, m3u_url")
      .eq("device_id", deviceId)
      .order("name", { ascending: true });
    if (playlistsError) return json({ error: "تم تسجيل الجهاز، لكن تعذر جلب القوائم." }, 500);

    return json({
      device: { device_id: device.device_id, status: device.status },
      playlists: playlists || [],
    }, existing ? 200 : 201);
  } catch (error) {
    return json({ error: error.message || "حدث خطأ أثناء تسجيل الجهاز." }, 500);
  }
}