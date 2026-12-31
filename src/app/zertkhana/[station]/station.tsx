"use client";
import Link from "next/link"; import { useState } from "react"; import { motion } from "framer-motion"; import { ArrowLeft, Check, X } from "lucide-react";
import { Label, Pic } from "@/components/ui"; import { call, SaveState, useAnswer, useWorkspace } from "@/components/workspace"; import { KIND_LABEL } from "@/lib/shared"; import type { Station } from "@/lib/content"; import type { Kind } from "@/lib/types";
type A = { slug: string; name: string; image: string };
export function StationView({ s, items, next }: { s: Station; items: A[]; next: { slug: string; title: string } | null }) {
  const { me } = useWorkspace(); const fb = me.feedback[s.id]; const rv = me.reviews.find((r) => r.ref === `lab:${s.id}`);
  return (
    <div className="wrap max-w-[1180px]! pt-8"><Link href="/zertkhana" className="inline-flex min-h-11 items-center gap-2 text-gold underline-offset-4 hover:underline"><ArrowLeft size={18} />Барлық станция</Link>
      <header className="mt-4 flex items-center gap-6 border-b border-gold/40 pb-8"><Pic src={s.image} alt="" eager className="hidden h-36 sm:block" /><div><h1 className="text-[clamp(2rem,4.4vw,3.4rem)]">{s.title}</h1><p className="mt-3 max-w-[64ch] text-lg text-ivory/85">{s.task}</p></div></header>
      <div className="mt-8">{s.id === "I" ? <Detective items={items} /> : s.id === "II" ? <Compare items={items} /> : s.id === "III" ? <Facts cards={s.cards!} /> : s.id === "IV" ? <Secret /> : <Researcher items={items} />}</div>
      {fb && <motion.aside initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="paper mt-10 p-6 md:p-8"><h2 className="font-serif text-2xl">Бағыттаушы түсіндірме</h2><p className="mt-2 max-w-[74ch]">{fb}</p>{next && <Link className="btn mt-5 border border-antique hover:bg-antique/15" href={`/zertkhana/${next.slug}`}>Келесі: {next.title}</Link>}</motion.aside>}
      {rv && <aside className="frame mt-6 p-6"><h2 className="font-serif text-2xl text-gold">Мұғалім пікірі</h2>{rv.score !== null && <p className="mt-1">Баға: {rv.score} / 2 (жаттығу)</p>}<p className="mt-1 whitespace-pre-wrap">{rv.comment}</p></aside>}
    </div>);
}
function Submit({ f, ok }: { f: ReturnType<typeof useAnswer<any>>; ok: boolean }) {
  return <div className="mt-7 flex flex-wrap items-center gap-5"><button className="btn btn-gold px-8" disabled={f.locked || !ok || f.state.s === "saving"}>Жауапты сақтау</button><SaveState state={f.state} />{!ok && <span className="text-ivory/75">Сақтау үшін негізгі өрістерді толтыр.</span>}</div>;
}
function Detective({ items }: { items: A[] }) {
  type T = { common: string; items: Record<string, { change: string; evidence: string; page: string }> }; const blank = { change: "", evidence: "", page: "" };
  const f = useAnswer<T>("lab", "I", { common: "", items: Object.fromEntries(items.map((i) => [i.slug, blank])) });
  const up = (s: string, p: Partial<typeof blank>) => f.set({ items: { ...f.value.items, [s]: { ...f.value.items[s], ...p } } });
  const badPage = (p: string) => p.trim() !== "" && !(p.match(/\d+/g) ?? ["0"]).every((n) => +n >= 179 && +n <= 184);
  return (
    <form onSubmit={(e) => { e.preventDefault(); f.submit(); }}><fieldset disabled={f.locked}>
      <label className="block"><Label>Төрт бұйымның ортақ мәртебесі қандай?</Label><input className="field" value={f.value.common} onChange={(e) => f.set({ common: e.target.value })} /></label>
      <div className="mt-8 divide-y divide-gold/30">{items.map((i) => { const v = f.value.items[i.slug] ?? blank; return <section key={i.slug} className="grid gap-5 py-6 md:grid-cols-[150px_1fr_1fr_110px]"><h2 className="flex items-center gap-4 font-serif text-lg md:flex-col md:items-start"><Pic src={i.image} alt="" className="h-20 object-contain" />{i.name}</h2><label><Label>Кейінгі өзгерісі</Label><textarea rows={3} className="field" value={v.change} onChange={(e) => up(i.slug, { change: e.target.value })} /></label><label><Label>Мәтіндік дәлел</Label><textarea rows={3} className="field" value={v.evidence} onChange={(e) => up(i.slug, { evidence: e.target.value })} /></label><label><Label>Бет</Label><input inputMode="numeric" className="field" value={v.page} onChange={(e) => up(i.slug, { page: e.target.value })} aria-invalid={badPage(v.page)} />{badPage(v.page) && <span className="mt-1 block text-sm text-[#ffb4a1]">Тарау 179–184-беттерде</span>}</label></section>; })}</div>
    </fieldset><Submit f={f} ok={!!f.value.common.trim() && items.every((i) => f.value.items[i.slug]?.change.trim())} /></form>);
}
function Compare({ items }: { items: A[] }) {
  const f = useAnswer("lab", "II", { a: "kiiz-uy", b: "kebezhe", common: "", diff: "", evidence: "" }); const v = f.value;
  return (
    <form onSubmit={(e) => { e.preventDefault(); f.submit(); }}><fieldset disabled={f.locked}>
      <div className="grid grid-cols-2 gap-5">{(["a", "b"] as const).map((k) => <label key={k} className="text-center"><Label>{k === "a" ? "Бірінші жәдігер" : "Екінші жәдігер"}</Label><select className="field bg-navy" value={v[k]} onChange={(e) => f.set({ [k]: e.target.value })}>{items.map((i) => <option key={i.slug} value={i.slug} disabled={i.slug === v[k === "a" ? "b" : "a"]}>{i.name}</option>)}</select><Pic src={items.find((i) => i.slug === v[k])!.image} alt="" className="mx-auto mt-4 h-28 object-contain sm:h-44" /></label>)}</div>
      <div className="mt-6 grid gap-5 md:grid-cols-2"><label><Label>Ортақ белгілері</Label><textarea rows={5} className="field" value={v.common} onChange={(e) => f.set({ common: e.target.value })} /></label><label><Label>Айырмашылығы</Label><textarea rows={5} className="field" value={v.diff} onChange={(e) => f.set({ diff: e.target.value })} /></label></div>
      <label className="mt-5 block"><Label hint="бет нөмірімен">Мәтіндік дәлел</Label><textarea rows={3} className="field" value={v.evidence} onChange={(e) => f.set({ evidence: e.target.value })} /></label>
    </fieldset><Submit f={f} ok={!!v.common.trim() && !!v.diff.trim()} /></form>);
}
function Secret() {
  const f = useAnswer("lab", "IV", { text: "", evidence: "", page: "" }); const v = f.value;
  return <form onSubmit={(e) => { e.preventDefault(); f.submit(); }}><fieldset disabled={f.locked} className="space-y-5"><label className="block"><Label hint="дұрыс жауап біреу емес, дәлел маңызды">Жауабың</Label><textarea rows={8} className="field" value={v.text} onChange={(e) => f.set({ text: e.target.value })} /></label><div className="grid gap-5 sm:grid-cols-[1fr_130px]"><label><Label>Мәтіндік дәлел</Label><textarea rows={3} className="field" value={v.evidence} onChange={(e) => f.set({ evidence: e.target.value })} /></label><label><Label>Бет</Label><input inputMode="numeric" className="field" value={v.page} onChange={(e) => f.set({ page: e.target.value })} /></label></div></fieldset><Submit f={f} ok={!!v.text.trim()} /></form>;
}
function Researcher({ items }: { items: A[] }) {
  const { prog } = useWorkspace();
  return <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{items.map((i) => { const n = prog.stageCount[i.slug]; return <li key={i.slug}><Link href={`/zertteu/${i.slug}`} className="frame group flex h-full flex-col items-center p-5 text-center transition duration-300 hover:-translate-y-1 hover:border-gold"><Pic src={i.image} alt="" className="h-36 object-contain" /><span className="mt-4 font-serif text-xl">{i.name}</span><span className="mt-3 h-1.5 w-full overflow-hidden rounded bg-gold/20" aria-hidden><span className="block h-full bg-gold transition-[width] duration-700" style={{ width: `${n * 20}%` }} /></span><span className="mt-2 text-gold">{n === 5 ? "Есеп дайын" : n ? `${n}/5 кезең` : "Бастау"}</span></Link></li>; })}</ul>;
}
type Res = { answers: Record<string, Kind>; result: Record<string, boolean>; correct: number; total: number };
function Facts({ cards }: { cards: { id: string; text: string }[] }) {
  const { get, refresh, me, ready } = useWorkspace(); const saved = get("lab", "III") as Res | undefined;
  const [ans, setAns] = useState<Record<string, Kind> | null>(null); const [drag, setDrag] = useState<string | null>(null); const [over, setOver] = useState<string | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const cur = ans ?? saved?.answers ?? {}; const res = ans ? null : saved; const lock = !ready || me.readOnly;
  const put = (id: string, k: Kind | null) => { if (lock) return; const n = { ...cur }; if (k) n[id] = k; else delete n[id]; setAns(n); };
  const check = async () => { setBusy(true); setErr(""); try { await call("/api/lab/check", "POST", { answers: cur }); await refresh(); setAns(null); } catch (e) { setErr((e as Error).message); } setBusy(false); };
  const zone = (k: Kind | null) => ({ onDragOver: (e: React.DragEvent) => { e.preventDefault(); setOver(k ?? "pool"); }, onDragLeave: () => setOver(null), onDrop: (e: React.DragEvent) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData("text/plain") || drag; if (id && cards.some((c) => c.id === id)) put(id, k); setDrag(null); } });
  const card = (c: { id: string; text: string }) => { const k = cur[c.id]; const r = res?.result[c.id]; return (
    <motion.li layout key={c.id} className="list-none"><div draggable={!lock} onDragStart={(e) => { e.dataTransfer.setData("text/plain", c.id); setDrag(c.id); }} className={`rounded-lg border p-4 ${lock ? "" : "cursor-grab active:cursor-grabbing"} ${r === undefined ? "border-gold/45 bg-[#1b2940]" : r ? "border-[#8fd0a0] bg-[#16382a]" : "border-[#f0a28e] bg-[#40201c]"}`}>
      <p className="flex items-start justify-between gap-3">{c.text}{r !== undefined && <span className="flex shrink-0 items-center gap-1 text-sm">{r ? <><Check size={17} />Дұрыс</> : <><X size={17} />Қайта ойлан</>}</span>}</p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Топты таңдау">{(["fact", "interpretation"] as const).map((x) => <button type="button" key={x} disabled={lock} aria-pressed={k === x} onClick={() => put(c.id, k === x ? null : x)} className={`min-h-10 rounded-md border px-3 text-sm transition-colors ${k === x ? "border-gold bg-gold text-[#1d1408]" : "border-gold/50 hover:bg-gold/15"}`}>{x === "fact" ? "Факт" : "Интерпретация"}</button>)}</div></div></motion.li>); };
  const pool = cards.filter((c) => !cur[c.id]);
  return (
    <div>{pool.length > 0 && <section {...zone(null)} className="mb-8"><h2 className="font-serif text-2xl">Тұжырымдар <span className="text-gold">({pool.length})</span></h2><p className="mt-1 text-ivory/75">Карточканы сүйреп апар немесе астындағы батырманы бас.</p><ul className="mt-4 grid gap-3 md:grid-cols-2">{pool.map(card)}</ul></section>}
      <div className="grid gap-5 md:grid-cols-2">{(["fact", "interpretation"] as const).map((k) => <section key={k} {...zone(k)} className={`min-h-52 rounded-2xl border-2 border-dashed p-5 transition-colors ${over === k ? "border-gold bg-gold/15" : "border-gold/40"}`}><h2 className="font-serif text-2xl">{KIND_LABEL[k]}</h2><p className="text-ivory/75">{k === "fact" ? "Мәтінде тікелей баяндалған" : "Дәлелді түсіндірме"}</p><ul className="mt-4 space-y-3">{cards.filter((c) => cur[c.id] === k).map(card)}</ul></section>)}</div>
      <div className="mt-7 flex flex-wrap items-center gap-5"><button className="btn btn-gold px-8" disabled={lock || busy || pool.length > 0 || !ans} onClick={check}>Тексеру</button><span role="status">{err ? <span className="text-[#ffb4a1]">{err}</span> : res ? `Дұрыс орналасқаны: ${res.correct} / ${res.total}` : pool.length ? `Тағы ${pool.length} карточка қалды` : ""}</span></div></div>);
}
