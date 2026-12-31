"use client";
import Link from "next/link"; import { useState } from "react"; import { AnimatePresence, motion } from "framer-motion"; import { ArrowLeftRight } from "lucide-react";
import { KindTag, Label, PageTitle, Pic } from "@/components/ui"; import { Plinth, Tilt } from "@/components/viewer"; import { SaveState, useAnswer, useWorkspace } from "@/components/workspace"; import { pairRef, PAIRS, stages } from "@/lib/shared"; import type { Artifact, Criterion } from "@/lib/types";
export function Dialogue({ items, a0, b0 }: { items: Artifact[]; a0: string; b0: string }) {
  const [a, setA] = useState(a0), [b, setB] = useState(b0), [k, setK] = useState<Criterion>("status");
  const A = items.find((x) => x.slug === a)!, B = items.find((x) => x.slug === b)!; const st = stages.find((s) => s.key === k)!;
  const pick = (na: string, nb: string) => { setA(na); setB(nb); history.replaceState(null, "", `/dialog?a=${na}&b=${nb}`); };
  const { prog } = useWorkspace(); const name = (s: string) => items.find((x) => x.slug === s)!.name;
  const side = ({ x, on, label }: { x: Artifact; on: (s: string) => void; label: string }) => (
    <div className="flex min-w-0 flex-col items-center">
      <label className="hex w-full max-w-[340px]"><span className="sr-only">{label}</span><select value={x.slug} onChange={(e) => on(e.target.value)} className="w-full cursor-pointer bg-transparent px-3 py-2.5 text-center font-serif text-lg [text-align-last:center] sm:text-2xl">{items.map((i) => <option key={i.slug} value={i.slug} className="bg-navy text-lg">{i.name}</option>)}</select></label>
      <AnimatePresence mode="wait"><motion.div key={x.slug} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="mt-5 w-full max-w-[500px]"><Tilt><Plinth><div className="flex aspect-[1.45] items-end justify-center"><Pic src={x.image} alt={`${x.name}, көркем реконструкция`} eager className="max-h-full max-w-[86%] object-contain drop-shadow-[0_18px_16px_#000b]" /></div></Plinth></Tilt></motion.div></AnimatePresence>
    </div>);
  return (
    <div className="relative isolate"><div className="absolute inset-0 -z-10 bg-[radial-gradient(34%_46%_at_22%_12%,#d6b57a24,transparent),radial-gradient(34%_46%_at_78%_12%,#d6b57a24,transparent)]" />
      <div className="wrap"><PageTitle lead="Екі жәдігерді таңдап, бес өлшем бойынша сөйлестіріңіз.">Заттар диалогі</PageTitle>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-[1fr_270px_1fr] lg:gap-x-10">
          {side({ x: A, label: "Бірінші жәдігер", on: (s) => pick(s, s === b ? a : b) })}
          <div className="order-last col-span-2 flex flex-col items-center lg:order-none lg:col-span-1">
            <button className="mb-4 inline-flex min-h-11 items-center gap-2 px-3 text-gold underline-offset-4 hover:underline" onClick={() => pick(b, a)}><ArrowLeftRight size={18} />Орындарын ауыстыру</button>
            <div role="tablist" aria-label="Салыстыру өлшемдері" className="flex w-full flex-wrap justify-center gap-3 lg:flex-col">
              {stages.map((s, i) => { const on = s.key === k; return <div key={s.key} className="relative lg:w-full"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.3 + i * 0.08, duration: 0.6 }} className={`absolute top-1/2 -inset-x-9 hidden h-px lg:block ${on ? "bg-gold shadow-[0_0_10px_1px_#ffdf9f]" : "bg-gold/35"}`} aria-hidden /><button role="tab" aria-selected={on} aria-controls="crit" onClick={() => setK(s.key)} className={`hex relative min-h-12 px-6 font-serif text-lg transition-colors lg:w-full ${on ? "bg-gold! text-[#1d1408]" : "bg-[#231c14]! hover:bg-walnut!"}`}>{s.title}</button></div>; })}
            </div>
          </div>
          {side({ x: B, label: "Екінші жәдігер", on: (s) => pick(s === a ? b : a, s) })}
        </div>
        <div id="crit" role="tabpanel" aria-label={st.title} className="mt-8 grid gap-4 md:grid-cols-2 lg:gap-10">{[A, B].map((x, i) => <div key={i} className="frame p-6"><p className="flex flex-wrap items-center gap-3 text-gold">{x.name}<KindTag kind={st.kind} /></p><p className="mt-2 text-xl">{x.passport[k]}</p></div>)}</div>
        <Compare A={A} B={B} />
        <Conclusion key={pairRef(a, b)} refId={pairRef(a, b)} title={`${A.name} мен ${B.name}`} />
        <section className="mt-14"><h2 className="text-3xl">Алты диалог</h2><ul className="mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">{PAIRS.map(([x, y]) => { const d = prog.dialogs.some(([p, q]) => p === x && q === y); return <li key={x + y}><button className="flex min-h-12 w-full items-center justify-between gap-3 border-b border-gold/30 py-3 text-left hover:text-gold" onClick={() => { pick(x, y); scrollTo({ top: 0 }); }}><span>{name(x)} – {name(y)}</span><span className="text-sm text-gold">{d ? "Тұжырым бар" : ""}</span></button></li>; })}</ul></section>
      </div></div>);
}
function Compare({ A, B }: { A: Artifact; B: Artifact }) {
  const common = stages.map((s) => ({ s, t: A.tags[s.key].filter((x) => B.tags[s.key].includes(x)) })).filter((x) => x.t.length);
  const diff = (x: Artifact, y: Artifact) => stages.flatMap((s) => x.tags[s.key].filter((t) => !y.tags[s.key].includes(t)));
  return (
    <section className="mt-14"><h2 className="text-3xl">Салыстыру кестесі</h2>
      <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[620px] border-collapse text-left"><thead><tr className="border-b border-gold font-serif text-lg text-gold"><th className="py-3 pr-4 font-semibold">Өлшем</th><th className="py-3 pr-4 font-semibold">{A.name}</th><th className="py-3 font-semibold">{B.name}</th></tr></thead><tbody>{stages.map((s) => <tr key={s.key} className="border-b border-gold/25 align-top"><th scope="row" className="w-56 py-3 pr-4 font-medium">{s.title}<span className="mt-1 block font-normal"><KindTag kind={s.kind} /></span></th><td className="py-3 pr-4">{A.passport[s.key]}</td><td className="py-3">{B.passport[s.key]}</td></tr>)}</tbody></table></div>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="frame p-5"><h3 className="text-xl text-gold">Ортақ белгілері</h3><ul className="mt-2 space-y-1">{common.map(({ s, t }) => <li key={s.key}><span className="text-ivory/70">{s.title}:</span> {t.join(", ")}</li>)}</ul></div>
        {([[A, B], [B, A]] as const).map(([x, y]) => <div key={x.slug} className="frame p-5"><h3 className="text-xl text-gold">Тек {x.name}</h3><p className="mt-2">{diff(x, y).join(", ")}</p></div>)}
      </div>
      <p className="mt-4 text-ivory/75">Мәтіндік дәлелді «Сандуғаш сандық» тарауының 179–184-беттерінен табыңыз. <Link href="/derekqor?bolim=matin" className="text-gold underline underline-offset-4">Дереккөзді ашу</Link></p>
    </section>);
}
function Conclusion({ refId, title }: { refId: string; title: string }) {
  const f = useAnswer("dialog", refId, { common: "", diff: "", evidence: "", conclusion: "" });
  return (
    <form className="mt-14" onSubmit={(e) => { e.preventDefault(); f.submit(); }}><h2 className="text-3xl">Тұжырым жасау</h2><p className="mt-2 text-ivory/80">{title}</p>
      <fieldset disabled={f.locked} className="mt-5 grid gap-5 md:grid-cols-2">
        <label><Label>Мен байқаған ортақ белгі</Label><textarea className="field" rows={3} value={f.value.common} onChange={(e) => f.set({ common: e.target.value })} /></label>
        <label><Label>Мен байқаған айырмашылық</Label><textarea className="field" rows={3} value={f.value.diff} onChange={(e) => f.set({ diff: e.target.value })} /></label>
        <label className="md:col-span-2"><Label hint="бет нөмірімен">Мәтіндік дәлел</Label><textarea className="field" rows={2} value={f.value.evidence} onChange={(e) => f.set({ evidence: e.target.value })} /></label>
        <label className="md:col-span-2"><Label>Өзіндік тұжырымым</Label><textarea required className="field" rows={5} value={f.value.conclusion} onChange={(e) => f.set({ conclusion: e.target.value })} /></label>
      </fieldset>
      <div className="mt-5 flex flex-wrap items-center gap-5"><button className="btn btn-gold px-8" disabled={f.locked || f.state.s === "saving" || !f.value.conclusion.trim()}>Тұжырымды сақтау</button><SaveState state={f.state} />{f.saved && !f.dirty && <Link href="/kabinet" className="py-2 text-gold underline underline-offset-4">Кабинеттен көру</Link>}</div>
    </form>);
}
