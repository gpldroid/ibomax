import { json, readBody, supabase, verifyDevice } from "../../_lib/supabase.js";

export async function onRequestPost({ request, env }) {
  try {
    const body = await readBody(request);
    if (!body) return json({ error: "بيانات الطلب غير صالحة." }, 400);
    const db = supabase(env);
    const result = await verifyDevice(db, body);
    if (result.error) return json({ error: result.error }, 401);
    return json({ device: result.device });
  } catch (error) {
    return json({ error: error.message || "حدث خطأ أثناء تسجيل الدخول." }, 500);
  }
}
