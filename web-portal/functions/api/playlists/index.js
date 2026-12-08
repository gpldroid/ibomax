import {
  isValidPlaylist, json, readBody, supabase, verifyDevice,
} from "../../_lib/supabase.js";

export async function onRequestPost({ request, env }) {
  try {
    const body = await readBody(request);
    const db = supabase(env);
    const verified = await verifyDevice(db, body);
    if (verified.error) return json({ error: verified.error }, 401);

    const { data, error } = await db.from("playlists")
      .select("id, device_id, name, m3u_url, xtream_host, created_at")
      .eq("device_id", verified.device.device_id)
      .order("created_at", { ascending: false });

    if (error) return json({ error: "تعذر تحميل القوائم." }, 500);
    return json({ device: verified.device, playlists: data || [] });
  } catch (error) {
    return json({ error: error.message || "حدث خطأ في الخادم." }, 500);
  }
}

export async function onRequestPut({ request, env }) {
  try {
    const body = await readBody(request);
    const db = supabase(env);
    const verified = await verifyDevice(db, body);
    if (verified.error) return json({ error: verified.error }, 401);

    const validation = isValidPlaylist(body);
    if (validation) return json({ error: validation }, 400);

    const row = {
      device_id: verified.device.device_id,
      name: body.name.trim(),
      m3u_url: body.m3u_url?.trim() || null,
      xtream_host: body.xtream_host?.trim() || null,
      xtream_user: body.xtream_user?.trim() || null,
      xtream_pass: body.xtream_pass || null,
    };

    const { data, error } = await db.from("playlists")
      .insert(row)
      .select("id, device_id, name, m3u_url, xtream_host, created_at")
      .single();

    if (error) return json({ error: "تعذرت إضافة القائمة. تحقق من بنية جدول playlists." }, 500);
    return json({ playlist: data }, 201);
  } catch (error) {
    return json({ error: error.message || "حدث خطأ في الخادم." }, 500);
  }
}
