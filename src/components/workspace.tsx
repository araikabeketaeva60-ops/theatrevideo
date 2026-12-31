"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { progress } from "@/lib/shared";
import type { Me } from "@/lib/types";

export async function call<T = any>(url: string, method = "GET", body?: unknown): Promise<T> {
  let r: Response;
  try { r = await fetch(url, { method, headers: body === undefined ? undefined : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) }); }
  catch { throw new Error("Желі байланысы үзілді. Жауабыңыз осы бетте тұр, қайта сақтап көріңіз."); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? "Қате шықты.");
  return j;
}
const EMPTY: Me = { mode: "guest", code: null, readOnly: false, entries: [], feedback: {}, reviews: [] };
type Ctx = { me: Me; ready: boolean; get: (k: string, r: string) => Record<string, any> | undefined; save: (k: string, r: string, d: unknown) => Promise<void>; remove: (k: string, r: string) => Promise<void>; refresh: () => Promise<void>; prog: ReturnType<typeof progress> };
const C = createContext<Ctx>(null!);
export const useWorkspace = () => useContext(C);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me>(EMPTY); const [ready, setReady] = useState(false);
  const refresh = useCallback(async () => { try { setMe(await call<Me>("/api/me")); } finally { setReady(true); } }, []);
  useEffect(() => { refresh().catch(() => {}); }, [refresh]);
  const save = useCallback(async (kind: string, ref: string, data: unknown) => setMe(await call<Me>("/api/entries", "PUT", { kind, ref, data })), []);
  const remove = useCallback(async (kind: string, ref: string) => setMe(await call<Me>("/api/entries", "DELETE", { kind, ref })), []);
  const v = useMemo<Ctx>(() => ({ me, ready, refresh, save, remove, prog: progress(me.entries), get: (k, r) => me.entries.find((e) => e.kind === k && e.ref === r)?.data }), [me, ready, refresh, save, remove]);
  return <C value={v}>{children}</C>;
}

/** Сақталған жауапты форма күйіне жүктейді, өзгерісті сақтайды, күйін хабарлайды. */
export function useAnswer<T extends object>(kind: string, ref: string, empty: T) {
  const { ready, get, save, me } = useWorkspace();
  const saved = get(kind, ref) as T | undefined;
  const [draft, setDraft] = useState<T | null>(null);
  const [state, setState] = useState<{ s: "idle" | "saving" | "saved" | "error"; msg?: string }>({ s: "idle" });
  useEffect(() => { setDraft(null); setState({ s: "idle" }); }, [kind, ref]);
  const value = draft ?? saved ?? empty;
  useEffect(() => {
    if (!draft) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", h); return () => removeEventListener("beforeunload", h);
  }, [draft]);
  return {
    value, saved, ready, dirty: !!draft, locked: !ready || me.readOnly, state,
    set: (p: Partial<T>) => { setDraft({ ...value, ...p }); setState({ s: "idle" }); },
    submit: async () => {
      setState({ s: "saving" });
      try { await save(kind, ref, value); setDraft(null); setState({ s: "saved" }); return true; }
      catch (e) { setState({ s: "error", msg: (e as Error).message }); return false; }
    },
  };
}
export function SaveState({ state }: { state: { s: string; msg?: string } }) {
  return <span role="status" className={state.s === "error" ? "text-[#ffb4a1]" : "text-gold"}>{state.s === "saving" ? "Сақталып жатыр…" : state.s === "saved" ? "Сақталды" : state.s === "error" ? state.msg : ""}</span>;
}
