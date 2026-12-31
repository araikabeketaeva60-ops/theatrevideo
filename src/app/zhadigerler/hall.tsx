"use client";
import Link from "next/link"; import { motion } from "framer-motion"; import { ArrowRight, Check } from "lucide-react";
import { PageTitle, Pic, ReconTag } from "@/components/ui"; import { useWorkspace } from "@/components/workspace"; import type { Artifact } from "@/lib/types";
export function Hall({ items }: { items: Artifact[] }) {
  const { prog } = useWorkspace();
  return (
    <div className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#0b1a2f,#07131f)]" />
      <div className="wrap">
        <PageTitle>Жәдігерлер залы</PageTitle>
        <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((a, i) => (
            <motion.li key={a.slug} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.12, duration: 0.7 }} className="group flex flex-col">
              <Link href={`/zhadigerler/${a.slug}`} tabIndex={-1} aria-hidden className="relative block aspect-[68/82] overflow-hidden">
                <Pic src="/img/niche.webp" alt="" eager className="absolute inset-0 size-full object-cover object-top brightness-110 transition duration-700 [mask-composite:intersect] [mask-image:linear-gradient(#000_80%,transparent_95%),linear-gradient(90deg,transparent,#000_7%_93%,transparent),linear-gradient(transparent,#000_7%)] group-hover:brightness-150" />
                <span className="absolute inset-x-0 bottom-[25.5%] mx-auto block transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.03]" style={{ width: a.ratio < 1.2 ? "57%" : "72%" }}>
                  <span className="absolute inset-x-[4%] -bottom-[4%] block h-[13%] rounded-[50%] bg-black/75 blur-md" />
                  <Pic src={a.image} alt="" eager className="relative w-full" />
                </span>
                <span className="absolute inset-x-0 bottom-[11.5%] text-center"><ReconTag /></span>
              </Link>
              <div className="flex flex-1 flex-col items-center text-center">
                <h2 className="font-serif text-[1.7rem]"><Link className="transition-colors hover:text-gold" href={`/zhadigerler/${a.slug}`}>{a.name}</Link></h2>
                <p className="mt-1 flex min-h-7 items-center gap-1.5 text-sm text-gold">{prog.visited.includes(a.slug as never) && <><Check size={16} />Көрілді · зерттеу {prog.stageCount[a.slug]}/5</>}</p>
                <Link href={`/zhadigerler/${a.slug}`} aria-label={`${a.name}: зерттеу`} className="btn btn-line mt-2 w-full max-w-60 justify-between text-lg">Зерттеу<ArrowRight size={19} className="text-gold" /></Link>
                <div className="mt-2 flex gap-5"><Link className="py-2 text-gold underline-offset-4 hover:underline" href={`/pasport/${a.slug}`}>Паспорты</Link><Link className="py-2 text-gold underline-offset-4 hover:underline" href={`/dialog?a=${a.slug}`}>Салыстыру</Link></div>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
