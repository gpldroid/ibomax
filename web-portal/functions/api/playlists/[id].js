import { json, readBody, supabase, verifyDevice } from "../../_lib/supabase.js";

export async function onRequestDelete({ request, env, params }) {
  try {
    const body = await readBody(request);
    const db = supabase(env);
    const verified = await verifyDevice(db, body);
    if (verified.error) return json({ error: verified.error }, 401);
    const playlistName = decodeURIComponent(params.id || "");
    if (!playlistName) return json({ error: "اسم القائمة غير صالح." }, 400);
    const { data, error } = await db.from("playlists")
      .delete()
      .eq("device_id", verified.device.device_id)
      .eq("name", playlistName)
      .select("name")
      .maybeSingle();
    if (error) return json({ error: "تعذر حذف القائمة." }, 500);
    if (!data) return json({ error: "القائمة غير موجودة أو لا تخص هذا الجهاز." }, 404);
    return json({ success: true });
  } catch (error) {
    return json({ error: error.message || "حدث خطأ في الخادم." }, 500);
  }
}