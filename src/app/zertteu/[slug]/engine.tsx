"use client";
import Link from "next/link"; import { useEffect, useRef, useState } from "react"; import { Check } from "lucide-react";
import { KindTag, Label, PdfLinks, Pic, Rule } from "@/components/ui"; import { SaveState, useAnswer, useWorkspace } from "@/components/workspace"; import { project, stages } from "@/lib/shared"; import type { Artifact, Stage } from "@/lib/types";
export function Engine({ a }: { a: Artifact }) {
  const { ready, get } = useWorkspace(); const done = (n: number) => !!get("stage", `${a.slug}:${n}`)?.text?.trim(); const all = stages.every((s) => done(s.n));
  const [n, setN] = useState<number | null>(null); const init = useRef(false);
  // Тоқтаған жерден жалғастыру: бірінші аяқталмаған кезең; бәрі дайын болса – есеп (6)
  useEffect(() => { if (ready && !init.current) { init.current = true; setN(stages.find((s) => !done(s.n))?.n ?? 6); } });
  const cur = stages.find((s) => s.n === n);
  return (
    <div className="wrap pt-10">
      <div className="flex items-center gap-6 md:gap-10"><Pic src={a.image} alt="" eager className="h-24 w-auto object-contain md:h-40" /><div className="min-w-0 flex-1"><p className="text-gold">Заттың көркемдік өмірбаяны</p><h1 className="mt-1 text-[clamp(2rem,4.4vw,3.6rem)]">{a.name}</h1><Rule className="mt-4 max-w-sm" /></div></div>
      <ol className="no-bar -mx-4 mt-10 flex gap-0 overflow-x-auto px-4 pb-2" aria-label="Зерттеу кезеңдері">
        {stages.map((s) => <li key={s.n} className="relative min-w-32 flex-1"><span className={`absolute top-[21px] left-1/2 h-px w-full ${done(s.n) ? "bg-gold" : "bg-gold/30"}`} aria-hidden /><button onClick={() => setN(s.n)} aria-current={n === s.n ? "step" : undefined} className="group relative flex w-full flex-col items-center gap-2 px-1 text-center"><span className={`grid size-11 place-items-center rounded-full border border-gold font-serif text-lg ${done(s.n) ? "bg-gold text-[#1d1408]" : "bg-deep"} ${n === s.n ? "ring-2 ring-gold ring-offset-4 ring-offset-deep" : ""}`}>{done(s.n) ? <Check size={20} /> : s.n}</span><span className={n === s.n ? "text-gold" : "text-ivory/80 group-hover:text-gold"}>{s.title}</span></button></li>)}
        <li className="relative min-w-28 flex-1"><button disabled={!all} onClick={() => setN(6)} className="group relative flex w-full flex-col items-center gap-2 text-center disabled:opacity-50"><span className={`grid size-11 rotate-45 scale-75 place-items-center border border-gold ${n === 6 ? "bg-gold" : "bg-deep"}`} /><span className={n === 6 ? "text-gold" : ""}>Есеп</span></button></li>
      </ol>
      {n === null && <p className="py-20 text-center text-gold" role="status">Жауаптар жүктелуде…</p>}
      {cur && <StageForm key={cur.n} a={a} s={cur} next={() => { setN(cur.n + 1 <= 5 ? cur.n + 1 : 6); document.getElementById("stage")?.scrollIntoView({ block: "nearest" }); }} all={all} />}
      {n === 6 && (all ? <Report a={a} edit={setN} /> : <p className="py-16 text-center">Есеп бес кезең толық сақталғанда ашылады.</p>)}
    </div>);
}
function StageForm({ a, s, next, all }: { a: Artifact; s: Stage; next: () => void; all: boolean }) {
  const f = useAnswer("stage", `${a.slug}:${s.n}`, { text: "", evidence: "", page: "" }); const facts = stages.filter((x) => x.kind === "fact");
  return (
    <section id="stage" className="mt-10 grid scroll-mt-24 gap-10 lg:grid-cols-[1.5fr_1fr]">
      <form onSubmit={(e) => { e.preventDefault(); f.submit(); }}>
        <h2 className="text-3xl">{s.action}</h2><p className="mt-3 font-serif text-xl text-gold">{s.question}</p>
        <fieldset disabled={f.locked} className="mt-6 space-y-5"><label className="block"><Label>Жауабың</Label><textarea required rows={7} className="field" value={f.value.text} onChange={(e) => f.set({ text: e.target.value })} /></label>
          <div className="grid gap-5 sm:grid-cols-[1fr_120px]"><label><Label>Мәтіндік дәлел</Label><textarea rows={3} className="field" placeholder="Мәтіннен қысқа үзінді немесе мазмұндау" value={f.value.evidence} onChange={(e) => f.set({ evidence: e.target.value })} /></label><label><Label>Бет</Label><input inputMode="numeric" className="field" placeholder="179–184" value={f.value.page} onChange={(e) => f.set({ page: e.target.value })} /></label></div></fieldset>
        <div className="mt-6 flex flex-wrap items-center gap-4"><button className={`btn ${f.dirty || !f.saved ? "btn-gold" : "btn-line"} px-8`} disabled={f.locked || !f.value.text.trim() || f.state.s === "saving"}>Сақтау</button><button type="button" className={`btn ${f.saved && !f.dirty ? "btn-gold" : "btn-line"}`} disabled={!f.saved || f.dirty || (s.n === 5 && !all)} onClick={next}>{s.n === 5 ? "Есепті ашу" : "Келесі кезең"}</button><SaveState state={f.state} />{s.n === 5 && f.saved && !all && <span className="text-ivory/80">Есеп үшін қалған кезеңдерді де сақтаңыз.</span>}</div>
      </form>
      <aside className="paper self-start p-6"><h3 className="text-xl">Мәтіндік тірек</h3><ul className="mt-3 space-y-3">{(s.kind === "fact" ? facts.filter((x) => x.n !== s.n) : facts).map((x) => <li key={x.key}><span className="block text-sm text-[#5a4c3a]">{x.title}</span>{a.passport[x.key]}</li>)}</ul><p className="mt-4 border-t border-antique/50 pt-3">{a.locator}</p><p className="mt-3"><KindTag kind={s.kind} /></p><p className="mt-2 text-[#5a4c3a]">{s.kind === "fact" ? "Бұл кезеңде мәтінде бар оқиғаға сүйен. Болжам қоспа." : "Бұл кезеңде өз түсіндірмеңді жазасың. Оны мәтіндік фактімен негізде."}</p></aside>
    </section>);
}
function Report({ a, edit }: { a: Artifact; edit: (n: number) => void }) {
  const { get, me } = useWorkspace();
  return (
    <article className="paper mt-10 p-6 md:p-12"><p>Шағын зерттеу есебі · {me.code ?? "Қонақ зерттеуші"}</p><h2 className="mt-2 text-3xl md:text-4xl">{a.name}: заттың көркемдік өмірбаяны</h2><p className="mt-2 text-[#5a4c3a]">{project.primary.work}, «{project.primary.chapter}» тарауы, {project.primary.pages}. Есепте тек өзің енгізген жауаптар бар.</p>
      {stages.map((s) => { const d = get("stage", `${a.slug}:${s.n}`)!; return <section key={s.n} className="mt-7 border-t border-antique/50 pt-5"><h3 className="flex items-baseline justify-between gap-4 text-xl"><span>{s.n}. {s.title}</span>{!me.readOnly && <button className="min-h-11 font-sans text-base font-normal text-[#7a4a12] underline underline-offset-4" onClick={() => edit(s.n)}>Түзету</button>}</h3><p className="mt-1 max-w-[72ch] whitespace-pre-wrap">{d.text}</p>{d.evidence && <p className="mt-2 max-w-[72ch] border-l-2 border-[#1d4a6d] pl-4 whitespace-pre-wrap text-[#1d4a6d]">{d.evidence}{d.page && ` (${d.page}-бет)`}</p>}</section>; })}
      <div className="mt-9 flex flex-wrap gap-3"><PdfLinks path={`report/${a.slug}`} dark={false} /><Link className="btn border border-antique hover:bg-antique/15" href="/kabinet">Кабинетке өту</Link></div>
    </article>);
}
