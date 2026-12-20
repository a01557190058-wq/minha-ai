"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Save, ShieldCheck, LogIn, UserPlus, LogOut, ClipboardCheck } from "lucide-react";
import { useI18n } from "@/components/Providers";
import { Reveal } from "@/components/ui";
import { eligibilityApi, getProfile, setProfile as storeProfile } from "@/lib/api";
import { SEED_OPPS, oppTitle } from "@/lib/seed";
import { BRAND } from "@/lib/brand";

const inp = "w-full rounded-2xl border border-navy/15 dark:border-white/15 bg-white dark:bg-navy-900 px-4 py-3 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition text-navy dark:text-cream";
const lbl = "block text-sm font-bold text-navy/70 dark:text-cream/70 mb-1.5";

export default function ProfilePage() {
  const { t, lang } = useI18n();
  const [p, setP] = useState<any>({ name: "", university: "", gpa: "", level: "MSc", field: "Engineering", ielts: "", email: "" });
  const [msg, setMsg] = useState("");
  const [oppId, setOppId] = useState(SEED_OPPS[3]?.id || "");
  const [result, setResult] = useState<any>(null);
  const [checking, setChecking] = useState(false);
  const [auth, setAuth] = useState({ email: "", password: "", name: "" });
  const [user, setUser] = useState<string>("");
  const [authMsg, setAuthMsg] = useState("");

  useEffect(() => {
    const saved = getProfile();
    if (saved && Object.keys(saved).length) setP((v: any) => ({ ...v, ...saved }));
    try { setUser(localStorage.getItem("minha_user") || ""); } catch {}
  }, []);

  const save = async () => {
    const clean: any = { ...p, gpa: p.gpa === "" ? undefined : Number(p.gpa), ielts: p.ielts === "" ? undefined : Number(p.ielts) };
    storeProfile(clean); setMsg(t.profile.savedMsg);
    try {
      const tok = localStorage.getItem("minha_token");
      if (tok) await fetch(`${BRAND.apiUrl}/api/profile`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${tok}` }, body: JSON.stringify(clean), signal: AbortSignal.timeout(8000) });
    } catch {}
    setTimeout(() => setMsg(""), 2600);
  };

  const check = async () => {
    setChecking(true);
    const clean: any = { ...p, gpa: p.gpa === "" ? undefined : Number(p.gpa), ielts: p.ielts === "" ? undefined : Number(p.ielts) };
    const res = await eligibilityApi(clean, oppId);
    setResult(res); setChecking(false);
  };

  const doAuth = async (mode: "login" | "signup") => {
    setAuthMsg("");
    try {
      const r = await fetch(`${BRAND.apiUrl}/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(auth), signal: AbortSignal.timeout(10000) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.detail || "auth failed");
      localStorage.setItem("minha_token", d.token); localStorage.setItem("minha_user", d.email);
      setUser(d.email); setAuthMsg(t.profile.authOk);
      setP((v: any) => ({ ...v, email: d.email }));
    } catch (e: any) {
      setAuthMsg(lang === "ar" ? "تعذّر الاتصال بخادم المصادقة — يعمل كل شيء محليًا بدون حساب." : "Auth API unreachable — everything still works locally without an account.");
    }
  };
  const logout = () => { try { localStorage.removeItem("minha_token"); localStorage.removeItem("minha_user"); } catch {} setUser(""); };

  return (
    <div className="pt-[72px] min-h-screen relative">
      <div className="absolute inset-0 pattern opacity-30 dark:opacity-15 pointer-events-none" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <Reveal>
          <h1 className="text-4xl font-extrabold text-navy dark:text-cream">{t.profile.title}</h1>
          <p className="mt-3 text-navy/65 dark:text-cream/65 max-w-2xl leading-relaxed">{t.profile.sub}</p>
        </Reveal>

        <div className="grid lg:grid-cols-5 gap-6 mt-10 items-start">
          <Reveal className="lg:col-span-3">
            <div className="rounded-[2rem] bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-card p-7">
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className={lbl}>{t.profile.name}</label><input className={inp} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></div>
                <div><label className={lbl}>{t.profile.uni}</label><input className={inp} value={p.university} onChange={(e) => setP({ ...p, university: e.target.value })} /></div>
                <div><label className={lbl}>{t.profile.email}</label><input className={inp} value={p.email} onChange={(e) => setP({ ...p, email: e.target.value })} inputMode="email" /></div>
                <div><label className={lbl}>{t.profile.gpa}</label><input className={inp} value={p.gpa} onChange={(e) => setP({ ...p, gpa: e.target.value })} inputMode="decimal" placeholder="3.5" /></div>
                <div><label className={lbl}>{t.profile.level}</label>
                  <select className={inp} value={p.level} onChange={(e) => setP({ ...p, level: e.target.value })}>
                    <option value="BSc">{t.chatFull.bsc}</option><option value="MSc">{t.chatFull.msc}</option><option value="PhD">{t.chatFull.phd}</option>
                  </select></div>
                <div><label className={lbl}>{t.profile.field}</label>
                  <select className={inp} value={p.field} onChange={(e) => setP({ ...p, field: e.target.value })}>
                    {["Engineering", "Medicine", "Science", "Data", "General", "Research", "Public Policy", "Business", "Law", "Humanities"].map((f) => <option key={f} value={f}>{f}</option>)}
                  </select></div>
                <div><label className={lbl}>{t.profile.ielts}</label><input className={inp} value={p.ielts} onChange={(e) => setP({ ...p, ielts: e.target.value })} inputMode="decimal" placeholder="7.0" /></div>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <button onClick={save} className="inline-flex items-center gap-2 bg-navy dark:bg-gold text-cream dark:text-navy font-extrabold px-6 py-3 rounded-2xl shadow-gold hover:scale-[1.02] transition">
                  <Save className="w-5 h-5" />{t.profile.save}
                </button>
                <AnimatePresence>{msg && <motion.span initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-success font-bold inline-flex items-center gap-1"><ShieldCheck className="w-4 h-4" />{msg}</motion.span>}</AnimatePresence>
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-2 space-y-6">
            <Reveal delay={.1}>
              <div className="rounded-[2rem] bg-navy text-cream p-7 pattern-dark shadow-soft">
                <h2 className="font-extrabold text-lg flex items-center gap-2"><ClipboardCheck className="w-5 h-5 text-gold" />{t.profile.checkTitle}</h2>
                <label className={lbl + " !text-cream/70 mt-4"}>{t.profile.pickOpp}</label>
                <select value={oppId} onChange={(e) => setOppId(e.target.value)} className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 outline-none focus:border-gold text-cream">
                  {SEED_OPPS.map((o) => <option key={o.id} value={o.id} className="text-navy">{oppTitle(o, lang)}</option>)}
                </select>
                <button onClick={check} disabled={checking} className="mt-4 w-full bg-gold text-navy font-extrabold py-3 rounded-2xl shadow-gold disabled:opacity-50 hover:bg-gold-light transition">
                  {checking ? "…" : t.profile.checkBtn}
                </button>
                <AnimatePresence>
                  {result && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0 }} className="overflow-hidden">
                      <div className="mt-5">
                        <div dir="ltr" className="flex items-center gap-3">
                          <svg width="64" height="64" viewBox="0 0 64 64" className="shrink-0 -rotate-90">
                            <circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,.15)" strokeWidth="7" fill="none" />
                            <motion.circle cx="32" cy="32" r="26" stroke="#2E9E6B" strokeWidth="7" fill="none" strokeLinecap="round"
                              strokeDasharray={2 * Math.PI * 26} initial={{ strokeDashoffset: 2 * Math.PI * 26 }}
                              animate={{ strokeDashoffset: 2 * Math.PI * 26 * (1 - (result.score_pct || 0) / 100) }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }} />
                          </svg>
                          <div><p className="text-2xl font-black text-gold">{result.score_pct}%</p><p className="text-xs text-cream/60">{t.profile.score}</p></div>
                        </div>
                        <ul className="mt-4 space-y-2 text-sm">
                          {(result.checks || []).map((c: any, i: number) => (
                            <li key={i} className="flex items-center gap-2">
                              <span className={`w-5 h-5 rounded-full grid place-items-center text-[11px] font-black ${c.ok ? "bg-success/25 text-success" : "bg-red-400/20 text-red-300"}`}>{c.ok ? "✓" : "✗"}</span>
                              <span className="text-cream/85">{lang === "ar" ? c.ar : c.en}{c.detail ? <span className="text-cream/45"> — {c.detail}</span> : null}</span>
                            </li>
                          ))}
                        </ul>
                        {result.placeholder_warning && <p className="mt-3 text-xs text-amberw">⚠ {lang === "ar" ? "بيانات بذرة — تحقق من المصدر الرسمي" : "Seed data — verify at the official source"}</p>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>

            <Reveal delay={.18}>
              <div className="rounded-[2rem] bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-card p-7">
                <h2 className="font-extrabold text-navy dark:text-cream">{t.profile.authTitle}</h2>
                <p className="text-sm text-navy/55 dark:text-cream/55 mt-1.5 leading-relaxed">{t.profile.authSub}</p>
                {user ? (
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span dir="ltr" className="font-bold text-teal truncate">{user}</span>
                    <button onClick={logout} className="inline-flex items-center gap-1.5 text-sm font-bold text-red-500 hover:scale-105 transition shrink-0"><LogOut className="w-4 h-4" />{t.profile.logout}</button>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    <input className={inp} placeholder={t.profile.name} value={auth.name} onChange={(e) => setAuth({ ...auth, name: e.target.value })} />
                    <input className={inp} placeholder={t.profile.email} value={auth.email} onChange={(e) => setAuth({ ...auth, email: e.target.value })} inputMode="email" />
                    <input className={inp} type="password" placeholder="••••••••" value={auth.password} onChange={(e) => setAuth({ ...auth, password: e.target.value })} />
                    <div className="flex gap-2">
                      <button onClick={() => doAuth("login")} className="flex-1 inline-flex items-center justify-center gap-1.5 bg-navy dark:bg-gold text-cream dark:text-navy font-bold py-2.5 rounded-2xl"><LogIn className="w-4 h-4" />{t.profile.login}</button>
                      <button onClick={() => doAuth("signup")} className="flex-1 inline-flex items-center justify-center gap-1.5 border-2 border-gold text-gold-dark dark:text-gold font-bold py-2.5 rounded-2xl hover:bg-gold/10"><UserPlus className="w-4 h-4" />{t.profile.signup}</button>
                    </div>
                  </div>
                )}
                {authMsg && <p className="mt-3 text-sm font-semibold text-success">{authMsg}</p>}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}
