"use client";
import Link from "next/link"; import { useRouter } from "next/navigation"; import { useCallback, useEffect, useState } from "react"; import { BarChart3, ClipboardList, Download, FileText, FlaskConical, LogOut, TrendingUp, Users } from "lucide-react";
import { Pic, Rule } from "@/components/ui"; import { call } from "@/components/workspace"; import type { Participant, SessionRow } from "@/lib/types"; import { TABS, type Tab } from "./tabs";
import { Experiment, Exports, Members } from "./sections"; import { Diagnostic, ContentEditor } from "./content-editors"; import { Grading } from "./grading"; import { Analytics } from "./analytics";
const ICON = { tazhiribe: FlaskConical, qatysushylar: Users, diagnostika: ClipboardList, bagalau: BarChart3, analitika: TrendingUp, eksport: Download, kontent: FileText };
export type Data = { session: SessionRow; participants: Participant[] };
export type PanelCtx = { sessions: SessionRow[]; data: Data | null; select: (id: number) => void; reload: () => Promise<void>; setData: (d: Data) => void; act: (f: () => Promise<unknown>) => Promise<boolean> };
export function Panel({ tab }: { tab: Tab }) {
  const router = useRouter(); const [sessions, setSessions] = useState<SessionRow[] | null>(null); const [data, setData] = useState<Data | null>(null); const [err, setErr] = useState("");
  const load = useCallback(async (want?: number) => {
    const list = await call<SessionRow[]>("/api/teacher/sessions"); const saved = want ?? Number(sessionStorage.getItem("ts")); const s = list.find((x) => x.id === saved) ?? list.find((x) => !x.is_demo) ?? list[0];
    setData(s ? await call<Data>(`/api/teacher/sessions/${s.id}`) : null); if (s) sessionStorage.setItem("ts", String(s.id)); setSessions(list);
  }, []);
  const act = useCallback(async (f: () => Promise<unknown>) => { setErr(""); try { await f(); return true; } catch (e) { setErr((e as Error).message); return false; } }, []);
  useEffect(() => { act(() => load()); }, [act, load, tab]);
  const ctx: PanelCtx = { sessions: sessions ?? [], data, select: (id) => act(() => load(id)), reload: () => load(data?.session.id), setData, act };
  return (
    <div className="wrap pt-6 pb-20">
      <header className="relative isolate flex min-h-40 items-center overflow-hidden"><Pic src="/img/sore.webp" alt="" eager className="absolute top-0 right-0 -z-10 hidden h-full w-auto opacity-90 lg:block" /><div><h1 className="text-[clamp(2.2rem,4.4vw,3.6rem)]">Мұғалім кабинеті</h1><Rule className="mt-4 max-w-xs" /></div></header>
      <div className="mt-6 grid gap-8 lg:grid-cols-[230px_1fr] lg:gap-10">
        <nav aria-label="Басқару бөлімдері" className="no-bar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">{TABS.map((t) => { const I = ICON[t.key]; return <Link key={t.key} href={`/mugalim/${t.key}`} aria-current={t.key === tab ? "page" : undefined} className="flex min-h-13 shrink-0 items-center gap-3 rounded-lg border border-transparent px-4 text-lg transition-colors hover:bg-gold/10 aria-[current]:border-gold aria-[current]:bg-[#4a3d2a]"><I size={22} className="text-gold" />{t.title}</Link>; })}
          <button className="flex min-h-13 shrink-0 items-center gap-3 px-4 text-left text-ivory/80 hover:text-gold lg:mt-4" onClick={() => act(async () => { await call("/api/teacher/login", "DELETE"); router.replace("/mugalim"); router.refresh(); })}><LogOut size={20} />Шығу</button></nav>
        <div className="min-w-0">
          {err && <p role="alert" className="mb-5 rounded-lg border border-[#f0a28e] bg-[#40201c] p-4">{err}</p>}
          {tab !== "tazhiribe" && tab !== "kontent" && tab !== "diagnostika" && sessions && sessions.length > 0 && <label className="mb-6 flex flex-wrap items-center gap-3"><span>Сессия</span><select className="field w-auto! min-w-64 bg-navy" value={data?.session.id} onChange={(e) => ctx.select(+e.target.value)}>{sessions.map((s) => <option key={s.id} value={s.id}>{s.name}{s.is_demo ? " (үлгілік)" : ""}</option>)}</select></label>}
          {data?.session.is_demo && !["tazhiribe", "kontent", "diagnostika"].includes(tab) ? <p className="mb-6 rounded-lg border-2 border-dashed border-[#f0a28e] p-3 text-lg font-semibold text-[#ffcfc2]">Үлгілік деректер. Бұл сандар ойдан алынған, нақты зерттеу нәтижесі емес.</p> : null}
          {tab === "kontent" ? <ContentEditor /> : tab === "diagnostika" ? <Diagnostic /> : !sessions ? <p role="status" className="py-10 text-gold">{err ? "" : "Жүктелуде…"}</p> : tab === "tazhiribe" ? <Experiment c={ctx} /> : !data ? <div className="frame p-7"><p className="font-serif text-2xl">Сессия әлі ашылмаған</p><p className="mt-2">Алдымен «Тәжірибе» бөлімінде сессия құрыңыз.</p><Link className="btn btn-gold mt-5" href="/mugalim/tazhiribe">Сессия ашу</Link></div> : tab === "qatysushylar" ? <Members c={ctx} d={data} /> : tab === "bagalau" ? <Grading key={data.session.id} c={ctx} d={data} /> : tab === "analitika" ? <Analytics d={data} /> : <Exports c={ctx} d={data} />}
        </div></div></div>);
}
