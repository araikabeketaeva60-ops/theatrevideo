import { Component, createElement, useEffect, useLayoutEffect, useState, type ReactElement, type ReactNode } from "react"; import { createRoot } from "react-dom/client";
import { bytes } from "./assets"; import { openDb } from "./db"; import { boot, unlocked } from "./store"; import { install } from "./api"; import { teacherLogin } from "@/lib/auth";
import { go, NotFound, Redirect, takeScroll, useTick, useUrl } from "./shim/router";
import Root from "@/app/layout"; import Template from "@/app/template"; import ErrorPage from "@/app/error"; import NF from "@/app/not-found";
import * as home from "@/app/page"; import * as hall from "@/app/zhadigerler/page"; import * as item from "@/app/zhadigerler/[slug]/page"; import * as memory from "@/app/tarikhi-zhady/page"; import * as passports from "@/app/pasport/page"; import * as passport from "@/app/pasport/[slug]/page"; import * as dialog from "@/app/dialog/page"; import * as lab from "@/app/zertkhana/page"; import * as station from "@/app/zertkhana/[station]/page"; import * as engine from "@/app/zertteu/[slug]/page"; import * as cabinet from "@/app/kabinet/page"; import * as base from "@/app/derekqor/page"; import * as about from "@/app/zhoba/page"; import * as teacher from "@/app/mugalim/page"; import * as panel from "@/app/mugalim/[bolim]/page";
const R: [string, any][] = [["/", home], ["/zhadigerler", hall], ["/zhadigerler/:slug", item], ["/tarikhi-zhady", memory], ["/pasport", passports], ["/pasport/:slug", passport], ["/dialog", dialog], ["/zertkhana", lab], ["/zertkhana/:station", station], ["/zertteu/:slug", engine], ["/kabinet", cabinet], ["/derekqor", base], ["/zhoba", about], ["/mugalim", teacher], ["/mugalim/:bolim", panel]];
const HOME = "Жады сандығы · интерактивті әдеби мұражай";
async function resolve(url: string): Promise<{ el: ReactElement; title: string }> {
  const [path, qs] = url.split("?"); const a = path.replace(/\/$/, "").split("/");
  for (const [pat, mod] of R) {
    const b = pat.replace(/\/$/, "").split("/"); if (a.length !== b.length || !b.every((s, i) => s.startsWith(":") || s === a[i])) continue;
    const props = { params: Promise.resolve(Object.fromEntries(b.flatMap((s, i) => (s.startsWith(":") ? [[s.slice(1), a[i]]] : [])))), searchParams: Promise.resolve(Object.fromEntries(new URLSearchParams(qs))) };
    try {
      const el = mod.default.constructor.name === "AsyncFunction" ? await mod.default(props) : createElement(mod.default, props);
      const t = (mod.generateMetadata ? await mod.generateMetadata(props) : mod.metadata)?.title; return { el, title: t ? `${t} · Жады сандығы` : HOME };
    } catch (e) { if (e instanceof NotFound) break; throw e; }
  }
  return { el: <NF />, title: "Бет табылмады · Жады сандығы" };
}
class Guard extends Component<{ children: ReactNode }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? <ErrorPage reset={() => this.setState({ bad: false })} /> : this.props.children; } }
function App() {
  const url = useUrl(), tick = useTick(); const [page, setPage] = useState<{ el: ReactElement; path: string } | null>(null);
  useEffect(() => { let on = true; resolve(url).then((r) => { if (!on) return; document.title = r.title; setPage({ el: r.el, path: url.split("?")[0] }); }, (e) => { if (on) { if (e instanceof Redirect) go(e.to, true); else { console.error(e); setPage({ el: <ErrorPage reset={() => location.reload()} />, path: url }); } } }); return () => { on = false; }; }, [url, tick]);
  useLayoutEffect(() => { if (!page) return; const s = takeScroll(); if (s !== null) scrollTo({ top: s, behavior: "instant" as ScrollBehavior }); const sp = document.getElementById("splash"); if (sp) { sp.dataset.off = "1"; setTimeout(() => sp.remove(), 700); } }, [page]);
  // Қабық (мәзір, іздеу индексі) серверлік нұсқадағы layout.tsx файлынан алынады
  const shell = ((Root({ children: page && <Template key={page.path}><Guard>{page.el}</Guard></Template> }) as any).props.children.props.children) as ReactElement;
  return shell;
}
(async () => { await openDb(bytes("/lib/sql.wasm")!); boot(); if (unlocked()) await teacherLogin(); install(); createRoot(document.getElementById("root")!).render(<App />); })().catch((e) => { console.error(e); document.getElementById("splash")!.textContent = "Мұражай ашылмады. Браузерді жаңартып (Chrome, Edge, Safari 16.4, Firefox 113 не одан жаңа), файлды қайта ашыңыз."; });
