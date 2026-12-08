import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowLeft, Check, ChevronLeft, CircleAlert, Clapperboard,
  Clock3, Copy, Database, Film, KeyRound, ListVideo, LoaderCircle,
  LogOut, Plus, RefreshCw, Server, ShieldCheck, Trash2, Tv, Wifi,
  X,
} from "lucide-react";

const request = async (path, options = {}) => {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "تعذر تنفيذ الطلب.");
  return payload;
};

const formatDate = (value) => {
  if (!value) return "غير محدد";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "غير محدد";
  return new Intl.DateTimeFormat("ar", {
    year: "numeric", month: "long", day: "numeric",
  }).format(date);
};

function App() {
  const [credentials, setCredentials] = useState(null);
  const [device, setDevice] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [deviceId, setDeviceId] = useState("");
  const [deviceKey, setDeviceKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [sourceType, setSourceType] = useState("m3u");
  const [form, setForm] = useState({
    name: "", m3u_url: "", xtream_host: "", xtream_user: "", xtream_pass: "",
  });

  const authBody = useMemo(() => credentials ? {
    device_id: credentials.device_id,
    device_key: credentials.device_key,
  } : null, [credentials]);

  const loadDashboard = useCallback(async (auth) => {
    const result = await request("/api/playlists", {
      method: "POST",
      body: JSON.stringify(auth),
    });
    setDevice(result.device);
    setPlaylists(result.playlists || []);
  }, []);

  const login = async (event) => {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      const auth = { device_id: deviceId.trim(), device_key: deviceKey.trim() };
      const result = await request("/api/device/login", {
        method: "POST", body: JSON.stringify(auth),
      });
      setCredentials(auth);
      setDevice(result.device);
      await loadDashboard(auth);
    } catch (err) {
      setCredentials(null); setDevice(null); setPlaylists([]);
      setError(err.message);
    } finally { setBusy(false); }
  };

  const refresh = async () => {
    if (!authBody) return;
    setBusy(true); setError("");
    try { await loadDashboard(authBody); setNotice("تم تحديث البيانات."); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const logout = () => {
    setCredentials(null); setDevice(null); setPlaylists([]);
    setDeviceId(""); setDeviceKey(""); setError(""); setNotice("");
  };

  const addPlaylist = async (event) => {
    event.preventDefault();
    if (!authBody) return;
    setBusy(true); setError(""); setNotice("");
    const payload = sourceType === "m3u"
      ? { ...authBody, name: form.name.trim(), m3u_url: form.m3u_url.trim() }
      : {
          ...authBody, name: form.name.trim(),
          xtream_host: form.xtream_host.trim(),
          xtream_user: form.xtream_user.trim(),
          xtream_pass: form.xtream_pass,
        };
    try {
      await request("/api/playlists", { method: "PUT", body: JSON.stringify(payload) });
      await loadDashboard(authBody);
      setForm({ name: "", m3u_url: "", xtream_host: "", xtream_user: "", xtream_pass: "" });
      setModalOpen(false); setNotice("تمت إضافة القائمة بنجاح.");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const deletePlaylist = async (id) => {
    if (!authBody || !window.confirm("هل تريد حذف هذه القائمة؟")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await request(`/api/playlists/${encodeURIComponent(id)}`, {
        method: "DELETE", body: JSON.stringify(authBody),
      });
      await loadDashboard(authBody);
      setNotice("تم حذف القائمة.");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  if (!credentials || !device) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
        <div className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
        <section className="glass relative w-full max-w-md rounded-3xl p-7 sm:p-9">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
              <Tv size={25} />
            </div>
            <div>
              <p className="text-2xl font-extrabold tracking-wide text-white">IBOMax</p>
              <p className="text-xs text-slate-400">بوابة إدارة قوائم التشغيل</p>
            </div>
          </div>
          <div className="mb-7">
            <h1 className="text-2xl font-bold text-white">إدارة جهازك</h1>
            <p className="mt-2 text-sm leading-7 text-slate-400">
              أدخل بيانات الجهاز للمتابعة وإدارة قوائم IPTV الخاصة بك.
            </p>
          </div>
          <form onSubmit={login} className="space-y-5">
            <label className="block space-y-2">
              <span className="text-sm font-semibold text-slate-300">Device ID</span>
              <span className="relative block">
                <Tv className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input className="field pr-11" value={deviceId}
                  onChange={(e) => setDeviceId(e.target.value)}
                  placeholder="أدخل معرّف الجهاز" autoComplete="username" required />
              </span>
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-semibold text-slate-300">Device Key</span>
              <span className="relative block">
                <KeyRound className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input className="field pr-11" value={deviceKey}
                  onChange={(e) => setDeviceKey(e.target.value)}
                  placeholder="أدخل مفتاح الجهاز" autoComplete="current-password"
                  inputMode="numeric" required />
              </span>
            </label>
            {error && <Alert type="error">{error}</Alert>}
            <button className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-bold" disabled={busy}>
              {busy ? <LoaderCircle className="animate-spin" size={19} /> : <ShieldCheck size={19} />}
              {busy ? "جارٍ التحقق..." : "إدارة القوائم"}
              {!busy && <ArrowLeft size={17} />}
            </button>
          </form>
          <div className="mt-7 flex items-center justify-center gap-2 border-t border-white/5 pt-5 text-xs text-slate-500">
            <ShieldCheck size={14} /> اتصال آمن للتحقق من بيانات الجهاز
          </div>
        </section>
      </main>
    );
  }

  const isActive = device.status === "active";
  const isExpired = device.status === "expired" ||
    (device.status === "trial" && device.trial_ends_at && new Date(device.trial_ends_at) < new Date());

  return (
    <main className="min-h-screen px-4 py-6 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300"><Tv /></div>
            <div>
              <p className="text-xl font-extrabold text-white">IBOMax</p>
              <p className="text-xs text-slate-500">لوحة إدارة الجهاز</p>
            </div>
          </div>
          <button onClick={logout} className="btn-muted flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-slate-300 hover:text-white">
            <LogOut size={16} /> تسجيل الخروج
          </button>
        </header>

        <section className="glass mb-7 overflow-hidden rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm text-slate-400"><Activity size={16} /> حالة الجهاز</div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">مرحباً بك في لوحة التحكم</h1>
              <p className="mt-2 text-sm text-slate-400">معرّف الجهاز: <bdi className="font-mono text-slate-300">{device.device_id}</bdi></p>
            </div>
            <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${isExpired ? "bg-rose-500/10 text-rose-300" : isActive ? "bg-emerald-500/10 text-emerald-300" : "bg-amber-500/10 text-amber-300"}`}>
              <span className="h-2 w-2 rounded-full bg-current" />
              {isExpired ? "انتهت الفترة التجريبية" : isActive ? "نشط" : "فترة تجريبية"}
            </span>
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <Stat icon={<ShieldCheck />} label="حالة الاشتراك" value={isActive ? "اشتراك نشط" : isExpired ? "منتهي" : "تجريبي"} />
            <Stat icon={<Clock3 />} label="انتهاء الفترة التجريبية" value={formatDate(device.trial_ends_at)} />
            <Stat icon={<ListVideo />} label="القوائم المسجلة" value={String(playlists.length)} />
          </div>
        </section>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">قوائم التشغيل</h2>
            <p className="mt-1 text-sm text-slate-500">إضافة وإدارة مصادر البث المرتبطة بجهازك.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={refresh} disabled={busy} className="btn-muted flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-300">
              <RefreshCw size={16} className={busy ? "animate-spin" : ""} /> تحديث
            </button>
            <button onClick={() => { setError(""); setModalOpen(true); }} className="btn-primary flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold">
              <Plus size={17} /> إضافة قائمة
            </button>
          </div>
        </div>

        {error && <div className="mb-4"><Alert type="error">{error}</Alert></div>}
        {notice && <div className="mb-4"><Alert type="success">{notice}</Alert></div>}

        {playlists.length === 0 ? (
          <section className="glass flex min-h-64 flex-col items-center justify-center rounded-3xl px-5 py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300"><Clapperboard size={30} /></div>
            <h3 className="text-lg font-bold text-white">لا توجد قوائم حتى الآن</h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">أضف أول قائمة تشغيل باستخدام رابط M3U أو بيانات Xtream Codes.</p>
            <button onClick={() => setModalOpen(true)} className="btn-primary mt-5 flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"><Plus size={17} /> إضافة أول قائمة</button>
          </section>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {playlists.map((item) => (
              <article key={item.id} className="glass rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-300">
                      {item.m3u_url ? <Wifi size={20} /> : <Server size={20} />}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-white">{item.name}</h3>
                      <p className="mt-1 text-xs text-slate-500">{item.m3u_url ? "رابط M3U مباشر" : "Xtream Codes"}</p>
                    </div>
                  </div>
                  <button onClick={() => deletePlaylist(item.id)} disabled={busy}
                    aria-label="حذف القائمة" title="حذف القائمة"
                    className="rounded-xl p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300">
                    <Trash2 size={17} />
                  </button>
                </div>
                <div className="mt-4 rounded-xl bg-black/20 p-3 text-xs text-slate-400">
                  <p className="truncate" dir="ltr">{item.m3u_url || item.xtream_host || "—"}</p>
                  <p className="mt-2 text-[11px] text-slate-600">تاريخ الإضافة: {formatDate(item.created_at)}</p>
                </div>
              </article>
            ))}
          </div>
        )}

        <footer className="mt-12 border-t border-white/5 py-6 text-center text-xs text-slate-600">IBOMax · بوابة إدارة قوائم التشغيل</footer>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <section className="glass my-5 w-full max-w-lg rounded-3xl p-6 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div><h2 className="text-xl font-bold text-white">إضافة قائمة تشغيل</h2><p className="mt-1 text-xs text-slate-500">اختر نوع المصدر وأدخل بياناته.</p></div>
              <button onClick={() => setModalOpen(false)} className="rounded-xl p-2 text-slate-400 hover:bg-white/5 hover:text-white"><X size={20} /></button>
            </div>
            <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-black/20 p-1">
              <button onClick={() => setSourceType("m3u")} className={`rounded-lg py-2.5 text-sm font-semibold ${sourceType === "m3u" ? "bg-violet-500 text-white" : "text-slate-400"}`}>رابط M3U</button>
              <button onClick={() => setSourceType("xtream")} className={`rounded-lg py-2.5 text-sm font-semibold ${sourceType === "xtream" ? "bg-violet-500 text-white" : "text-slate-400"}`}>Xtream Codes</button>
            </div>
            <form onSubmit={addPlaylist} className="space-y-4">
              <Field label="اسم القائمة"><input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="مثال: القنوات المفضلة" required /></Field>
              {sourceType === "m3u" ? (
                <Field label="رابط M3U"><input className="field" type="url" dir="ltr" value={form.m3u_url} onChange={(e) => setForm({ ...form, m3u_url: e.target.value })} placeholder="https://example.com/playlist.m3u" required /></Field>
              ) : (
                <>
                  <Field label="Server URL"><input className="field" type="url" dir="ltr" value={form.xtream_host} onChange={(e) => setForm({ ...form, xtream_host: e.target.value })} placeholder="https://server.example.com:8080" required /></Field>
                  <Field label="Username"><input className="field" dir="ltr" value={form.xtream_user} onChange={(e) => setForm({ ...form, xtream_user: e.target.value })} required /></Field>
                  <Field label="Password"><input className="field" type="password" dir="ltr" value={form.xtream_pass} onChange={(e) => setForm({ ...form, xtream_pass: e.target.value })} required /></Field>
                </>
              )}
              {error && <Alert type="error">{error}</Alert>}
              <button disabled={busy} className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 font-bold">
                {busy ? <LoaderCircle size={18} className="animate-spin" /> : <Plus size={18} />} حفظ القائمة
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

function Field({ label, children }) {
  return <label className="block space-y-2"><span className="text-sm font-semibold text-slate-300">{label}</span>{children}</label>;
}
function Stat({ icon, label, value }) {
  return <div className="rounded-2xl border border-white/5 bg-black/15 p-4">
    <div className="mb-3 flex items-center gap-2 text-slate-500">{icon}<span className="text-xs">{label}</span></div>
    <p className="font-bold text-white">{value}</p>
  </div>;
}
function Alert({ type, children }) {
  const success = type === "success";
  return <div className={`flex items-start gap-2 rounded-xl border px-3 py-3 text-sm ${success ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300" : "border-rose-500/20 bg-rose-500/10 text-rose-300"}`}>
    {success ? <Check size={17} className="mt-0.5 shrink-0" /> : <CircleAlert size={17} className="mt-0.5 shrink-0" />}
    <span>{children}</span>
  </div>;
}

export default App;
