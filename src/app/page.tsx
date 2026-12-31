"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Pic, ReconTag, Rule } from "@/components/ui";
import { useLite } from "@/components/shell";
import { project } from "@/lib/shared";
export default function Entrance() {
  const router = useRouter(); const { lite } = useLite(); const [enter, setEnter] = useState(false);
  const mx = useMotionValue(0), my = useMotionValue(0); const sx = useSpring(mx, { stiffness: 40, damping: 20 }), sy = useSpring(my, { stiffness: 40, damping: 20 });
  const bgX = useTransform(sx, [-1, 1], [14, -14]), bgY = useTransform(sy, [-1, 1], [8, -8]), chX = useTransform(sx, [-1, 1], [-16, 16]), chR = useTransform(sx, [-1, 1], [-4, 4]);
  const go = (e: React.MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (lite || matchMedia("(prefers-reduced-motion: reduce)").matches) return router.push("/zhadigerler"); setEnter(true); router.prefetch("/zhadigerler"); setTimeout(() => router.push("/zhadigerler"), 850); };
  const up = (d: number) => ({ initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 0.9, ease: [0.2, 0.7, 0.2, 1] as const } });
  return (
    <section className="relative isolate min-h-[calc(100dvh-65px)] overflow-hidden bg-deep" onPointerMove={(e) => { if (lite || e.pointerType === "touch") return; mx.set((e.clientX / innerWidth) * 2 - 1); my.set((e.clientY / innerHeight) * 2 - 1); }}>
      {/* Сахна: 16:9 тұрақты пропорция, сондықтан сандық әр экранда тұғырдың дәл үстінде тұрады */}
      <motion.div className="absolute inset-0 -z-10 origin-[66%_45%]" animate={enter ? { scale: 2.1, opacity: 0 } : { scale: 1, opacity: 1 }} transition={{ duration: 0.9, ease: [0.6, 0, 0.8, 0.4] }}>
        <div className="absolute top-0 left-[66%] aspect-video -translate-x-[66%] max-lg:w-[max(150vw,calc(50dvh*1.78))] lg:w-[max(104vw,calc((100dvh-65px)*1.86))] max-lg:left-1/2 lg:top-1/2 lg:-translate-y-1/2 lg:left-[64%]">
          <motion.div className="absolute inset-0" style={{ x: bgX, y: bgY }}><Pic src="/img/hall.webp" alt="" eager className="size-full scale-[1.03] object-cover" /></motion.div>
          <div className="absolute inset-0 bg-[radial-gradient(22%_46%_at_60%_30%,#c98a3c5e,transparent)] mix-blend-soft-light" />
          <div className="beam absolute -top-[6%] left-[60.3%] h-[86%] w-[34%] -translate-x-1/2 bg-[conic-gradient(from_180deg_at_50%_0%,#ffdc9c70,transparent_17deg_343deg,#ffdc9c70)] mix-blend-screen blur-md [mask-image:linear-gradient(#000_10%,transparent_92%)]" />
          <motion.div className="absolute bottom-[23.5%] left-[66.2%] w-[27%] -translate-x-1/2" style={{ perspective: 1100 }}>
            <motion.div style={lite ? undefined : { x: chX, rotateY: chR }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 1.4 }}>
              <div className="absolute inset-x-[3%] -bottom-[3%] h-[14%] rounded-[50%] bg-black/85 blur-lg" />
              <Pic src="/img/sandugash.webp" alt="Сандуғаш сандық: екі құс бейнеленген өрнекті сандық, көркем реконструкция" eager className="relative w-full" />
            </motion.div>
          </motion.div>
          <div className="absolute bottom-[14.4%] left-[66.2%] hidden -translate-x-1/2 lg:block"><ReconTag /></div>
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#07131f_4%,#07131fcc_28%,transparent_56%)] max-lg:bg-[linear-gradient(180deg,transparent_30%,#07131f_50%)] md:max-lg:bg-[linear-gradient(180deg,transparent_42%,#07131f_60%)]" />
      </motion.div>
      <motion.div animate={{ opacity: enter ? 0 : 1 }} className="wrap flex min-h-[calc(100dvh-65px)] flex-col justify-center pb-10 max-lg:justify-end max-lg:pt-[43dvh] md:max-lg:pt-[56dvh] lg:max-w-none!">
        <div className="max-w-[600px] max-lg:mx-auto max-lg:text-center">
          <motion.h1 {...up(0.25)} className="text-[clamp(2.6rem,5.2vw,5.2rem)] [text-shadow:0_2px_30px_#07131f]">Төрт жәдігер.<br />Төрт тағдыр.</motion.h1>
          <motion.div {...up(0.45)}><Rule className="mt-6 max-w-md max-lg:mx-auto" /><p className="mt-5 text-2xl">Бір әулеттің тарихы</p><p className="mt-4 max-w-[34ch] font-serif text-xl text-gold max-lg:mx-auto">{project.question}</p></motion.div>
          <motion.div {...up(0.65)} className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 max-lg:justify-center">
            <Link href="/zhadigerler" onClick={go} className="btn btn-gold min-h-15 px-9 text-xl">Мұражайға кіру<ArrowRight size={22} /></Link>
            <Link href="/kabinet" className="border-b border-gold py-2 text-lg transition-colors hover:text-gold">Зерттеуді бастау</Link>
            <Link href="/zhoba" className="border-b border-gold/50 py-2 text-lg text-ivory/85 transition-colors hover:text-gold">Ғылыми жоба туралы</Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
