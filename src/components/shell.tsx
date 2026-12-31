"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { ArrowLeft, ArrowRight, Bookmark, Menu, Search, X } from "lucide-react";
import { ChestLogo } from "./ui";
import { useWorkspace, WorkspaceProvider } from "./workspace";
import { SECTIONS } from "@/lib/shared";
import { createContext, useContext } from "react";

const Lite = createContext({ lite: false, setLite: (_: boolean) => {} });
export const useLite = () => useContext(Lite);
export type Hit = { title: string; sub: string; href: string };

export function Shell({ children, index }: { children: ReactNode; index: Hit[] }) {
  const [lite, set] = useState(false);
  useEffect(() => { set(localStorage.getItem("lite") === "1"); }, []);
  useEffect(() => { document.documentElement.dataset.lite = lite ? "1" : "0"; }, [lite]);
  const setLite = (v: boolean) => { set(v); localStorage.setItem("lite", v ? "1" : "0"); };
  return (
    <Lite value={{ lite, setLite }}>
      <MotionConfig reducedMotion={lite ? "always" : "user"}>
        <WorkspaceProvider>
          <a href="#main" className="btn btn-gold fixed top-2 left-2 z-[90] -translate-y-24 focus:translate-y-0">Мазмұнға өту</a>
          <Header index={index} />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
        </WorkspaceProvider>
      </MotionConfig>
    </Lite>
  );
}

function Header({ index }: { index: Hit[] }) {
  const path = usePathname(); const [open, setOpen] = useState<null | "menu" | "search" | "marks">(null);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => setOpen(null), [path]);
  useEffect(() => { const d = dlg.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  const icon = "grid size-11 max-[359px]:size-9 place-items-center rounded-lg text-gold transition-colors hover:bg-gold/15";
  return (
    <header className="sticky top-0 z-40 border-b border-gold/70 bg-deep/92 backdrop-blur-md">
      <div className="wrap max-w-none! flex h-16 items-center gap-2 sm:gap-4">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 text-gold sm:gap-4" aria-label="Жады сандығы, басты бет">
          <ChestLogo className="w-9 shrink-0 sm:w-11" /><span className="hidden h-8 w-px bg-gold/60 sm:block" /><span className="font-serif text-[1.02rem] font-semibold tracking-[.04em] whitespace-nowrap text-ivory sm:text-xl">ЖАДЫ САНДЫҒЫ</span>
        </Link>
        <nav aria-label="Негізгі бөлімдер" className="ml-auto hidden items-center gap-0.5 min-[1180px]:flex">
          {SECTIONS.slice(1).map((s) => { const on = path.startsWith(s.href); return <Link key={s.href} href={s.href} aria-current={on ? "page" : undefined} className={`relative px-2.5 py-2 text-[.95rem] transition-colors hover:text-gold ${on ? "text-gold after:absolute after:inset-x-2.5 after:-bottom-[11px] after:h-[3px] after:bg-gold" : "text-ivory/85"}`}>{s.short}</Link>; })}
        </nav>
        <div className="ml-auto flex shrink-0 max-sm:-mr-2.5 min-[1180px]:ml-2">
          <button className={icon} aria-label="Іздеу" onClick={() => setOpen("search")}><Search size={23} /></button>
          <button className={icon} aria-label="Бетбелгілер" onClick={() => setOpen("marks")}><Bookmark size={23} /></button>
          <button className={icon} aria-label="Мәзір" onClick={() => setOpen("menu")}><Menu size={26} /></button>
        </div>
      </div>
      <dialog ref={dlg} onClose={() => setOpen(null)} onClick={(e) => { if (e.target === dlg.current) setOpen(null); }} aria-label={open === "search" ? "Іздеу" : open === "marks" ? "Бетбелгілер" : "Мәзір"} className="m-0 ml-auto h-dvh max-h-none w-full max-w-md overflow-y-auto border-l border-gold/60 bg-navy text-ivory">
        <div className="flex min-h-full flex-col p-5 sm:p-7">
          <button className={`${icon} self-end`} aria-label="Жабу" onClick={() => setOpen(null)}><X /></button>
          {open === "menu" && <MenuPanel path={path} />}
          {open === "search" && <SearchPanel index={index} close={() => setOpen(null)} />}
          {open === "marks" && <MarksPanel path={path} close={() => setOpen(null)} />}
        </div>
      </dialog>
    </header>
  );
}
function MenuPanel({ path }: { path: string }) {
  const { lite, setLite } = useLite();
  return (
    <nav className="mt-2 flex flex-1 flex-col">
      {[...SECTIONS, { href: "/zhoba", title: "Ғылыми жоба туралы" }].map((s) => (
        <Link key={s.href} href={s.href} aria-current={path === s.href ? "page" : undefined} className="border-b border-gold/20 py-3 font-serif text-xl transition-colors hover:text-gold aria-[current]:text-gold">{s.title}</Link>
      ))}
      <Link href="/mugalim" className="mt-6 py-2 text-gold underline underline-offset-4">Мұғалімнің басқару кабинеті</Link>
      <label className="mt-auto flex cursor-pointer items-center justify-between gap-4 pt-8"><span>Жеңіл режим<span className="block text-sm text-ivory/70">Анимация мен 3D тереңдікті өшіреді</span></span><input type="checkbox" role="switch" checked={lite} onChange={(e) => setLite(e.target.checked)} className="size-6 accent-[#d6b57a]" /></label>
    </nav>
  );
}
export const fold = (s: string) => s.toLocaleLowerCase("kk");
function SearchPanel({ index, close }: { index: Hit[]; close: () => void }) {
  const [q, setQ] = useState(""); const w = fold(q).split(/\s+/).filter(Boolean);
  const hits = w.length ? index.filter((h) => w.every((x) => fold(h.title + " " + h.sub).includes(x))).slice(0, 20) : [];
  return (
    <div>
      <label><span className="mb-2 block font-serif text-2xl">Мұражайдан іздеу</span><input autoFocus type="search" className="field" placeholder="Мысалы: кебеже" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <p className="mt-3 text-sm text-ivory/70" role="status">{w.length ? (hits.length ? `${hits.length} нәтиже` : "Ештеңе табылмады. Басқа сөзбен іздеп көріңіз.") : "Жәдігер, паспорт, тапсырма не дереккөз атауын жазыңыз."}</p>
      <ul className="mt-2">{hits.map((h) => <li key={h.href + h.title}><Link href={h.href} onClick={close} className="block border-b border-gold/20 py-3 hover:text-gold"><span className="font-serif text-lg">{h.title}</span><span className="line-clamp-2 block text-sm text-ivory/70">{h.sub}</span></Link></li>)}</ul>
    </div>
  );
}
function MarksPanel({ path, close }: { path: string; close: () => void }) {
  const { me, save, remove } = useWorkspace(); const [err, setErr] = useState("");
  const marks = me.entries.filter((e) => e.kind === "bookmark"); const on = marks.some((m) => m.ref === path);
  const act = async (f: () => Promise<void>) => { setErr(""); try { await f(); } catch (e) { setErr((e as Error).message); } };
  return (
    <div>
      <p className="font-serif text-2xl">Бетбелгілер</p>
      <button className="btn btn-line mt-4 w-full" disabled={me.readOnly} onClick={() => act(() => (on ? remove("bookmark", path) : save("bookmark", path, { title: document.title.split(" · ")[0] })))}>{on ? "Осы бетті алып тастау" : "Осы бетті сақтау"}</button>
      <p role="status" className="mt-2 text-[#ffb4a1]">{err}</p>
      {marks.length ? <ul>{marks.map((m) => <li key={m.ref} className="flex items-center border-b border-gold/20"><Link href={m.ref} onClick={close} className="flex-1 py-3 hover:text-gold">{m.data.title}</Link><button aria-label={`${m.data.title}: алып тастау`} className="grid size-11 place-items-center" onClick={() => act(() => remove("bookmark", m.ref))}><X size={18} /></button></li>)}</ul> : <p className="text-ivory/70">Әзірге бетбелгі жоқ. Қайта оралғыңыз келген бетті сақтап қойыңыз.</p>}
    </div>
  );
}
function Footer() {
  const path = usePathname(); const router = useRouter();
  if (path === "/" || path.startsWith("/mugalim")) return null;
  const i = SECTIONS.findIndex((s) => s.href !== "/" && path.startsWith(s.href)); const prev = SECTIONS[i - 1], next = SECTIONS[i + 1];
  return (
    <footer className="mt-20 border-t border-gold/40 bg-deep">
      <div className="wrap flex flex-wrap items-center justify-between gap-3 py-6">
        {prev ? <Link className="btn btn-line" href={prev.href}><ArrowLeft size={18} />{prev.title}</Link> : <button className="btn btn-line" onClick={() => router.back()}><ArrowLeft size={18} />Артқа</button>}
        <Link href="/" className="order-last w-full py-2 text-center text-gold underline-offset-4 hover:underline md:order-none md:w-auto">Басты бет</Link>
        {next ? <Link className="btn btn-line" href={next.href}>{next.title}<ArrowRight size={18} /></Link> : <Link className="btn btn-line" href="/zhadigerler">Жәдігерлер залы<ArrowRight size={18} /></Link>}
      </div>
    </footer>
  );
}
