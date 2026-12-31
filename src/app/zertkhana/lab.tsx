"use client";
import Link from "next/link"; import { motion } from "framer-motion"; import { Check } from "lucide-react"; import { PageTitle, Pic } from "@/components/ui"; import { useWorkspace } from "@/components/workspace"; import type { Station } from "@/lib/content";
export function Lab({ items }: { items: Station[] }) {
  const { prog } = useWorkspace(); const next = items.find((s) => !prog.stations.includes(s.id)) ?? items[0];
  return (
    <div className="relative isolate -mb-20 overflow-hidden pb-[17vw]"><div className="absolute inset-0 -z-20 bg-[radial-gradient(60%_60%_at_50%_30%,#2b1c14,#0b1420_75%)]" />
      <Pic src="/img/ustel2.webp" alt="" className="absolute inset-x-0 bottom-0 -z-10 w-full" />
      <div className="wrap"><PageTitle lead="Бес станция – бес зерттеу тәсілі. Бұл жаттығулар диагностика балына қосылмайды.">Әдеби зертхана</PageTitle>
        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-6 lg:grid-cols-5">{items.map((s, i) => { const ok = prog.stations.includes(s.id); return (
          <motion.li key={s.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.08 }} className={i < 3 ? "md:col-span-2 lg:col-span-1" : "md:col-span-3 lg:col-span-1"}><Link href={`/zertkhana/${s.slug}`} className="frame group flex h-full items-center gap-4 border-gold! [background:linear-gradient(160deg,#35231a,#211510)]! p-4 text-center transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_10px_40px_-10px_#d6b57a88] sm:flex-col sm:gap-2 sm:p-5"><Pic src={s.image} alt="" className="h-24 object-contain transition-transform duration-500 group-hover:scale-105 sm:h-36" /><span className="flex-1 sm:flex sm:flex-col sm:items-center sm:justify-center"><span className="block font-serif text-xl leading-tight font-semibold">{s.title}</span><span className={`mt-2 flex items-center justify-center gap-1 text-sm ${ok ? "text-gold" : "text-ivory/70"}`}>{ok ? <><Check size={16} />Орындалды</> : `${s.id} станция`}</span></span></Link></motion.li>); })}</ol>
        <p className="mt-10 text-center"><Link href={`/zertkhana/${next.slug}`} className="btn btn-gold min-h-15 px-12 text-xl">{prog.stations.length ? "Жалғастыру" : "Тапсырманы бастау"}</Link></p>
      </div></div>);
}
