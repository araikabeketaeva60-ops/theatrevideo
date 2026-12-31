"use client";
import dynamic from "next/dynamic";
import { Component, useCallback, useState, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, Box, Image as Img, Minus, Plus, RotateCcw } from "lucide-react";
import { Pic, ReconTag } from "./ui";
import { useLite } from "./shell";
import type { Cmd } from "./model-canvas";
const ModelCanvas = dynamic(() => import("./model-canvas"), { ssr: false });
class Guard extends Component<{ onFail: () => void; children: ReactNode }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } componentDidCatch() { this.props.onFail(); } render() { return this.state.bad ? null : this.props.children; } }

/** Мәрмәр тұғыр: CSS-пен салынған. */
export function Plinth({ children, className = "", tag = true }: { children?: ReactNode; className?: string; tag?: boolean }) {
  return (
    <div className={`relative ${className}`}>
      <div className="relative z-[1]">{children}</div>
      <div className="relative z-0 -mt-[10%]" aria-hidden>
        <div className="absolute inset-x-0 top-[24%] aspect-[100/17] rounded-[50%] border border-gold/60 bg-[#0c0d11] shadow-[0_0_44px_2px_#d6b57a55]" />
        <div className="relative aspect-[100/17] rounded-[50%] border border-gold/80 bg-[radial-gradient(50%_70%_at_50%_35%,#5b4630,#17181d_78%)]" />
      </div>
      {tag && <div className="relative z-[2] mt-[4%] text-center"><ReconTag /></div>}
    </div>
  );
}
/** Меңзерге ілесіп қозғалатын 2.5D тереңдік. */
export function Tilt({ children, className = "", k = 1 }: { children: ReactNode; className?: string; k?: number }) {
  const { lite } = useLite(); const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 60, damping: 18 }), sy = useSpring(y, { stiffness: 60, damping: 18 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-7 * k, 7 * k]), rotateX = useTransform(sy, [-0.5, 0.5], [4 * k, -4 * k]), tx = useTransform(sx, [-0.5, 0.5], [-12 * k, 12 * k]);
  return (
    <div className={className} style={{ perspective: 1200 }} onPointerMove={(e) => { if (lite || e.pointerType === "touch") return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width - 0.5); y.set((e.clientY - r.top) / r.height - 0.5); }} onPointerLeave={() => { x.set(0); y.set(0); }}>
      <motion.div style={lite ? undefined : { rotateX, rotateY, x: tx }}>{children}</motion.div>
    </div>
  );
}
export function Viewer({ name, image, model, ratio }: { name: string; image: string; model: string; ratio: number }) {
  const [mode, setMode] = useState<"image" | "3d">("image"); const [zoom, setZoom] = useState(1); const [cmd, setCmd] = useState<Cmd>(null);
  const [st, setSt] = useState<"loading" | "ready" | "fail">("loading");
  const ready = useCallback(() => setSt("ready"), []); const fail = useCallback(() => { setSt("fail"); setMode("image"); }, []);
  const go = (type: NonNullable<Cmd>["type"]) => {
    if (mode === "3d") setCmd({ type, id: Date.now() });
    else setZoom((z) => (type === "in" ? Math.min(2.6, z + 0.3) : type === "out" ? Math.max(1, z - 0.3) : 1));
  };
  const open3d = () => {
    const c = document.createElement("canvas"); if (!(c.getContext("webgl2") ?? c.getContext("webgl"))) { setSt("fail"); return; }
    setSt("loading"); setZoom(1); setMode("3d");
  };
  const b = "grid size-12 place-items-center rounded-lg text-gold transition-colors hover:bg-gold/15 disabled:opacity-35 disabled:hover:bg-transparent";
  return (
    <section aria-label={`${name}: көрініс`}>
      <div className="relative aspect-[5/4] overflow-hidden rounded-2xl max-sm:aspect-square">
        <div className="absolute inset-0 bg-[radial-gradient(45%_60%_at_50%_0%,#d6b57a38,transparent),radial-gradient(70%_30%_at_50%_88%,#d6b57a26,transparent)]" aria-hidden />
        {mode === "image" ? (
          <motion.div drag={zoom > 1} dragConstraints={{ left: -260 * (zoom - 1), right: 260 * (zoom - 1), top: -200 * (zoom - 1), bottom: 200 * (zoom - 1) }} animate={{ scale: zoom, ...(zoom === 1 ? { x: 0, y: 0 } : {}) }} className={`grid h-full place-items-center ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}>
            <Tilt className="w-[86%]"><Plinth tag={false}><Pic src={image} alt={`${name}, көркем реконструкция`} eager className={`mx-auto drop-shadow-[0_24px_22px_rgba(0,0,0,.65)] ${ratio < 1.2 ? "w-[66%]" : "w-[90%]"}`} /></Plinth></Tilt>
          </motion.div>
        ) : (
          <div className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing" role="img" aria-label={`${name}, айналатын 3D модель`}>
            <Guard onFail={fail}><ModelCanvas url={model} cmd={cmd} onReady={ready} onFail={fail} /></Guard>
            {st === "loading" && <p className="absolute inset-0 grid place-items-center text-gold" role="status">3D модель жүктелуде…</p>}
          </div>
        )}
      </div>
      <div className="mt-2 text-center"><ReconTag>{mode === "3d" ? "3D модель · көркем реконструкция" : "Көркем реконструкция"}</ReconTag></div>
      <div className="mx-auto mt-4 flex w-fit max-w-full flex-wrap items-center justify-center rounded-2xl border border-gold/60 bg-deep/80 px-2">
        <button className="flex min-h-12 items-center gap-2 rounded-lg px-4 text-ivory transition-colors hover:bg-gold/15" onClick={() => (mode === "3d" ? setMode("image") : open3d())}>{mode === "3d" ? <><Img size={20} className="text-gold" />Суретке оралу</> : <><Box size={20} className="text-gold" />3D айналдыру</>}</button>
        <span className="mx-1 h-6 w-px bg-gold/50" />
        {mode === "3d" && <><button className={b} aria-label="Солға айналдыру" onClick={() => go("left")}><ArrowLeft size={20} /></button><button className={b} aria-label="Оңға айналдыру" onClick={() => go("right")}><ArrowRight size={20} /></button></>}
        <button className={b} aria-label="Кішірейту" disabled={mode === "image" && zoom <= 1} onClick={() => go("out")}><Minus size={20} /></button>
        <button className={b} aria-label="Үлкейту" disabled={mode === "image" && zoom >= 2.6} onClick={() => go("in")}><Plus size={20} /></button>
        <button className={b} aria-label="Бастапқы қалпы" onClick={() => go("reset")}><RotateCcw size={18} /></button>
      </div>
      {st === "fail" && <p className="mt-3 text-center text-ivory/80" role="status">Бұл құрылғыда 3D көрініс ашылмады. Суретті үлкейтіп қарауға болады.</p>}
    </section>
  );
}
