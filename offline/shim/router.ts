import { useSyncExternalStore } from "react";
/** Бір файлдық нұсқаның маршруты: мекенжай # белгісінен кейін тұрады. */
const subs = new Set<() => void>(); const pos = new Map<string, number>();
const read = () => { const h = decodeURI(location.hash.slice(1)); return h.startsWith("/") ? h : null; };
let cur = read() ?? "/", tick = 0, keep = false;
export const flags = { back: false };
const emit = () => subs.forEach((f) => f());
const pathOf = (p: string) => p.split("?")[0];
function set(p: string, mode: "push" | "replace" | "pop") {
  if (p === cur) { if (mode !== "pop") emit(); return; }
  pos.set(cur, scrollY); const changed = pathOf(p) !== pathOf(cur); cur = p; tick++;
  flags.back = mode === "pop"; if (changed && !keep) scrollNext = mode === "pop" ? pos.get(p) ?? 0 : 0; keep = false; emit();
}
let scrollNext: number | null = null;
export const takeScroll = () => { const s = scrollNext; scrollNext = null; return s; };
let own: string | null = null;
export function go(p: string, replace = false, noScroll = false) {
  keep = noScroll; const url = "#" + p;
  try { if (replace) rawReplace(null, "", url); else history.pushState(null, "", url); } catch { try { own = p; location.hash = p; } catch { /* sandbox */ } }
  set(p, replace ? "replace" : "push");
}
const rawReplace = history.replaceState.bind(history);
history.replaceState = (s, t, u) => { const url = typeof u === "string" && u.startsWith("/") ? "#" + u : u; try { rawReplace(s, t, url); } catch { /* sandbox */ } if (typeof u === "string" && u.startsWith("/")) cur = u; };
const onUrl = () => { const p = read(); if (own && p === own) { own = null; return; } if (p) set(p, "pop"); else if (!location.hash) set("/", "pop"); };
addEventListener("popstate", onUrl); addEventListener("hashchange", onUrl);
const sub = (f: () => void) => { subs.add(f); return () => void subs.delete(f); };
export const useUrl = () => useSyncExternalStore(sub, () => cur);
export const useTick = () => useSyncExternalStore(sub, () => tick);
export const usePathname = () => useSyncExternalStore(sub, () => pathOf(cur));
const router = { push: (p: string) => go(p), replace: (p: string) => go(p, true), back: () => history.back(), refresh: () => { tick++; emit(); }, prefetch: () => {} };
export const useRouter = () => router;
export class Redirect { constructor(public to: string) {} }
export class NotFound {}
export const redirect = (to: string): never => { throw new Redirect(to); };
export const notFound = (): never => { throw new NotFound(); };
