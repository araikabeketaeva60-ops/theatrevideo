"use client";
import Link from "next/link"; import { useEffect, useRef, useState } from "react"; import { AnimatePresence, motion } from "framer-motion"; import { ChevronDown, Volume2, VolumeX } from "lucide-react";
import { KindTag, Motif, PageTitle, Pic } from "@/components/ui"; import type { Artifact, Shot } from "@/lib/types";

/** Түпнұсқа синтез: бес нотасы бар қоңырау әуені, соңында бұзылып тоқтайды. */
function useChest() {
  const ctx = useRef<AudioContext | null>(null); const [on, setOn] = useState(false); const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stop = () => { ctx.current?.close(); ctx.current = null; clearTimeout(t.current); setOn(false); };
  useEffect(() => () => { ctx.current?.close(); clearTimeout(t.current); }, []);
  const play = () => {
    const c = new AudioContext(); ctx.current = c; setOn(true); const out = c.createGain(); out.gain.value = 0.22; out.connect(c.destination);
    const ping = (f: number, at: number, len: number, bend = 1) => [1, 2.76, 5.4].forEach((m, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * m, c.currentTime + at); if (bend !== 1) o.frequency.exponentialRampToValueAtTime(f * m * bend, c.currentTime + at + len); g.gain.setValueAtTime(0, c.currentTime + at); g.gain.linearRampToValueAtTime([0.6, 0.16, 0.05][i], c.currentTime + at + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + at + len / (i + 1)); o.connect(g).connect(out); o.start(c.currentTime + at); o.stop(c.currentTime + at + len + 0.05); });
    [587, 659, 784, 880, 784, 659, 587].forEach((f, i) => ping(f, 0.1 + i * 0.38, 1.3)); ping(784, 3.0, 0.7, 0.8); ping(659, 3.7, 0.5, 0.6); ping(180, 4.4, 0.12, 0.5);
    t.current = setTimeout(stop, 5400);
  };
  return { on, toggle: () => (on ? stop() : play()) };
}
const Figure = ({ s, dim }: { s: Shot; dim?: boolean }) => (
  <span className="relative flex flex-col items-center"><span className="absolute inset-0 bg-[radial-gradient(48%_44%_at_50%_54%,#d6b57a2e,transparent)]" /><Pic src={s.image} alt={s.alt} className={`relative h-32 w-auto max-w-full object-contain md:h-44 ${dim ? "brightness-[.62] saturate-[.55]" : ""}`} /><span className="hex relative -mt-3 px-4 py-0.5 text-sm">{s.label}</span></span>
);
export function FateMap({ items }: { items: Artifact[] }) {
  const [open, setOpen] = useState<string | null>(null); const snd = useChest();
  return (
    <div className="relative isolate"><div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_50%_at_50%_0%,#17294a,transparent)]" />
      <div className="wrap">
        <PageTitle lead="Әр тағдыр сызығын басып, өзгерістің себебін ашыңыз.">Тарихи жады</PageTitle>
        <div className="mx-auto max-w-[1240px]">
          <div className="hidden grid-cols-[1fr_1.25fr_1fr] md:grid"><p className="text-center"><span className="hex px-8 py-1.5 font-serif text-xl">Бастапқы күйі</span></p><span /><p className="text-center"><span className="hex px-8 py-1.5 font-serif text-xl">Кейінгі тағдыры</span></p></div>
          {items.map((a, i) => { const is = open === a.slug, chest = a.slug === "sandugash-sandyq"; return (
            <section key={a.slug} className="border-b border-gold/35">
              <h2 className="font-sans text-base font-normal">
                <button aria-expanded={is} aria-controls={`f-${a.slug}`} onClick={() => setOpen(is ? null : a.slug)} className="group grid w-full items-center gap-2 py-7 transition-colors hover:bg-gold/[.05] md:grid-cols-[1fr_1.25fr_1fr]">
                  <Figure s={a.path.before} />
                  <span className="relative block py-2 text-center md:py-0">
                    <span className="font-display text-3xl font-medium md:text-4xl">{a.name}</span><Motif className="mx-auto mt-2 w-9 text-gold" />
                    <svg viewBox="0 0 440 60" className="mx-auto mt-1 hidden w-full max-w-[440px] text-gold md:block" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                      <motion.path d="M20 18c70-8 120 28 200 28s130-36 196-28" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.5, delay: 0.2 + i * 0.15 }} />
                      <path className="flow" d="M20 18c70-8 120 28 200 28s130-36 196-28" pathLength={100} stroke="#fff1c9" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="7 93" style={{ animationDelay: `${1.8 + i * 0.5}s` }} />
                      <circle cx="20" cy="18" r="5" fill="currentColor" className="drop-shadow-[0_0_8px_#ffe0a0]" /><motion.path d="M406 9l14 9-15 8" fill="currentColor" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1.5 + i * 0.15 }} />
                    </svg>
                    <span className="mx-auto mt-2 block h-8 w-px bg-gold md:hidden" />
                    <span className="mt-1 inline-flex items-center gap-1.5 text-gold">{is ? "Түсіндірмені жабу" : "Не өзгертті?"}<ChevronDown size={18} className={`transition-transform ${is ? "rotate-180" : ""}`} /></span>
                  </span>
                  <Figure s={a.path.after} dim={chest} />
                </button>
              </h2>
              <AnimatePresence initial={false}>{is && (
                <motion.div id={`f-${a.slug}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4 }} className="overflow-hidden">
                  <div className="paper mb-8 p-6 md:p-8">
                    <div className="grid gap-6 md:grid-cols-3">{([["Бастапқы мәртебе", a.passport.status], ["Өзгеріс себебі", a.passport.cause], ["Кейінгі тағдыры", a.passport.fate]] as const).map(([t, v]) => <div key={t}><h3 className="text-lg">{t}</h3><p className="mt-1 mb-2 text-lg">{v}</p><KindTag kind="fact" /></div>)}</div>
                    <p className="mt-6 border-t border-antique/50 pt-4"><strong>Дерек шегі:</strong> {a.passport.limit}. <strong className="ml-1">Локатор:</strong> {a.locator}.</p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2"><Link className="py-2 font-semibold text-[#7a4a12] underline underline-offset-4" href={`/pasport/${a.slug}`}>Ғылыми паспортын ашу</Link>
                      {chest && <span className="flex flex-wrap items-center gap-3"><button onClick={snd.toggle} aria-pressed={snd.on} className="btn border border-antique hover:bg-antique/15">{snd.on ? <Volume2 size={20} /> : <VolumeX size={20} />}{snd.on ? "Дыбысты тоқтату" : "Үннің тоқтауын тыңдау"}</button><span className="max-w-[38ch] text-sm">Заманауи дыбыстық дизайн. Тарихи жазба да, романдағы нақты әуен де емес.</span></span>}</div>
                  </div>
                </motion.div>)}</AnimatePresence>
            </section>); })}
        </div>
      </div>
    </div>
  );
}
