"use client";
import { useRouter } from "next/navigation"; import { useState } from "react"; import { Label, Rule } from "@/components/ui"; import { call } from "@/components/workspace";
export function Login({ configured }: { configured: boolean }) {
  const r = useRouter(); const [p, setP] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  return <div className="wrap max-w-xl! py-20"><h1 className="text-4xl md:text-5xl">Мұғалім кабинеті</h1><Rule className="mt-5" />
    {configured ? <form className="mt-8" onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(""); try { await call("/api/teacher/login", "POST", { password: p }); r.replace("/mugalim/tazhiribe"); r.refresh(); } catch (x) { setErr((x as Error).message); setBusy(false); } }}><label className="block"><Label>Пароль</Label><input type="password" required autoFocus autoComplete="current-password" className="field" value={p} onChange={(e) => setP(e.target.value)} /></label><p role="alert" className="mt-3 text-[#ffb4a1]">{err}</p><button className="btn btn-gold mt-4 px-10" disabled={busy}>Кіру</button></form>
      : <div className="frame mt-8 p-6"><p className="font-serif text-xl">Мұғалім паролі әлі орнатылмаған</p><p className="mt-2">Сервер тұрған компьютерде мына команданы орындап, осы бетті жаңартыңыз:</p><code className="mt-3 block rounded bg-deep p-3 text-gold">npm run teacher:password</code></div>}</div>;
}
