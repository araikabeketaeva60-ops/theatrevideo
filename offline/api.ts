import { all, one, run } from "./db"; import { backup, keyHash, lock, persist, restore, sync, unlock } from "./store"; import { validKey } from "./key"; import { blob } from "./assets";
import { api } from "@/lib/http"; import { ensureWorkspace, entriesOf, HttpError, isReadOnly, me, normCode, requireTeacher, teacherLogin, teacherLogout, workspace } from "@/lib/auth"; import { parseEntry } from "@/lib/entry-schema"; import { factKeys } from "@/lib/content";
import * as rMe from "@/app/api/me/route"; import * as rEntries from "@/app/api/entries/route"; import * as rPart from "@/app/api/auth/participant/route"; import * as rLab from "@/app/api/lab/check/route"; import * as rPdf from "@/app/api/pdf/[...slug]/route";
import * as rExport from "@/app/api/teacher/export/[id]/route"; import * as rReviews from "@/app/api/teacher/reviews/route"; import * as rContent from "@/app/api/teacher/content/[key]/route"; import * as rWs from "@/app/api/teacher/workspace/[id]/route"; import * as rSessions from "@/app/api/teacher/sessions/route"; import * as rSession from "@/app/api/teacher/sessions/[id]/route"; import * as rGrades from "@/app/api/teacher/grades/route";

// ---- тек HTML нұсқасында бар әрекеттер
const rLogin = {
  POST: api(async (req) => { const { password } = await req.json(); await unlock(String(password ?? "")); await teacherLogin(); return { ok: true }; }),
  DELETE: api(async () => { await teacherLogout(); persist(); lock(); return { ok: true }; }),
};
function clean(e: any) {
  if (e.kind === "lab" && e.ref === "III") {
    const keys = factKeys(), a = e.data?.answers ?? {}, ids = Object.keys(keys); if (!ids.every((i) => a[i] === "fact" || a[i] === "interpretation")) throw new Error();
    const result = Object.fromEntries(ids.map((i) => [i, a[i] === keys[i]])); return { answers: Object.fromEntries(ids.map((i) => [i, a[i]])), result, correct: Object.values(result).filter(Boolean).length, total: ids.length };
  }
  return parseEntry(e.kind, e.ref, e.data);
}
/** Файлдағы әр жазба қайта тексеріледі; екі нұсқа болса, кейінгі сақталғаны қалады. */
function merge(ws: number, list: any[]) {
  let n = 0;
  for (const e of list.slice(0, 500)) {
    let d; try { d = clean(e); } catch { continue; } const t = Math.min(Number(e.updated) || 0, Date.now()); const have = one<{ updated: number }>("SELECT updated FROM entries WHERE workspace_id=? AND kind=? AND ref=?", ws, e.kind, e.ref);
    if (have && have.updated >= t) continue; run("INSERT OR REPLACE INTO entries VALUES(?,?,?,?,?)", ws, e.kind, e.ref, JSON.stringify(d), t); n++;
  }
  return n;
}
const isWork = (f: any) => f?.app === "zhady-sandygy" && f.type === "work" && Array.isArray(f.entries);
const rWork = {
  GET: api(async () => { const w = await workspace(); if (!w) throw new HttpError(404, "Сақталған жұмыс жоқ."); const k = w.participant_id ? one<{ key: string }>("SELECT key FROM participants WHERE id=?", w.participant_id)!.key : null; return { app: "zhady-sandygy", type: "work", v: 1, code: w.code, key: k && keyHash(k), saved: Date.now(), entries: entriesOf(w.id) }; }),
  POST: api(async (req) => {
    const f = await req.json(); if (!isWork(f)) throw new HttpError(400, "Бұл зерттеу жұмысының файлы емес."); const w = await ensureWorkspace(); if (isReadOnly(w)) throw new HttpError(403, "Сессия аяқталған. Жауаптарды тек оқуға болады.");
    if (f.code && f.code !== w.code) throw new HttpError(409, `Бұл файл ${f.code} кодына тиесілі. Алдымен сол кодпен кіріңіз.`); return { added: merge(w.id, f.entries) };
  }),
};
const rCollect = { POST: api(async (req) => {
  await requireTeacher(); const f = await req.json(); if (!isWork(f) || !f.key) throw new HttpError(400, isWork(f) ? "қонақ режиміндегі жұмыс, қатысушы коды жоқ" : "зерттеу жұмысының файлы емес");
  const p = all<any>("SELECT id,code,key,grp FROM participants WHERE session_id>0").find((x) => keyHash(x.key) === f.key && x.code === f.code); if (!p || p.grp !== "experiment") throw new HttpError(404, `${f.code}: бұл кілт ашық сессиялардың ешқайсысында жоқ`);
  const ws = one<{ id: number }>("SELECT id FROM workspaces WHERE participant_id=?", p.id)?.id ?? Number(run("INSERT INTO workspaces(participant_id,created) VALUES(?,?)", p.id, Date.now()).lastInsertRowid);
  return { code: p.code, added: merge(ws, f.entries) };
}) };
const rBackup = { GET: api(async () => { await requireTeacher(); persist(); return backup(); }), POST: api(async (req) => { await requireTeacher(); restore(await req.json()); return { ok: true }; }) };
/** Сессия басқа компьютерде ашылған болса, кілттің дұрыстығы бақылау таңбаларымен тексеріледі. */
const rPartHere = { DELETE: rPart.DELETE, POST: async (req: Request, ctx: any) => {
  const b = await req.clone().json().catch(() => ({})); const k = String(b.key ?? "").trim().toUpperCase(), code = normCode(String(b.code ?? ""));
  const row = all<any>("SELECT id,key,code FROM participants").find((p) => keyHash(p.key) === keyHash(k));
  if (row) run("UPDATE participants SET key=? WHERE id=?", k, row.id);
  else if (code && validKey(k)) { const id = Math.min(0, one<{ m: number | null }>("SELECT min(id) m FROM sessions")?.m ?? 0) - 1; run("INSERT INTO sessions(id,name,status,created) VALUES(?,?,?,?)", id, "Басқа құрылғыдағы сессия", "active", Date.now()); run("INSERT INTO participants(session_id,code,grp,key) VALUES(?,?,?,?)", id, code, "experiment", k); }
  return rPart.POST(req, ctx);
} };
const rSessionsHere = { POST: rSessions.POST, GET: async (req: Request, ctx: any) => { const r = await rSessions.GET(req, ctx); return r.ok ? Response.json((await r.json()).filter((s: any) => s.id > 0)) : r; } };

const R: [RegExp, any, string?][] = [
  [/^me$/, rMe], [/^entries$/, rEntries], [/^auth\/participant$/, rPartHere], [/^lab\/check$/, rLab], [/^pdf\/(.+)$/, rPdf, "slug"], [/^offline\/work$/, rWork], [/^offline\/collect$/, rCollect], [/^offline\/backup$/, rBackup],
  [/^teacher\/login$/, rLogin], [/^teacher\/export\/(.+)$/, rExport, "id"], [/^teacher\/reviews$/, rReviews], [/^teacher\/content\/(.+)$/, rContent, "key"], [/^teacher\/workspace\/(.+)$/, rWs, "id"], [/^teacher\/sessions$/, rSessionsHere], [/^teacher\/sessions\/(.+)$/, rSession, "id"], [/^teacher\/grades$/, rGrades],
];
export async function local(url: string, init?: RequestInit): Promise<Response> {
  const req = new Request("https://app.invalid" + url, init); const p = new URL(req.url).pathname.replace("/api/", ""); sync();
  for (const [re, mod, name] of R) {
    const m = p.match(re); if (!m || !mod[req.method]) continue; const v = m[1];
    const r: Response = await mod[req.method](req, { params: Promise.resolve(name ? { [name]: name === "slug" ? v.split("/") : v } : {}) });
    if (req.method !== "GET" && !/login|backup/.test(p) && r.ok) try { persist(); } catch (e) { return Response.json({ error: (e as Error).message }, { status: 507 }); }
    return r;
  }
  return Response.json({ error: "Мұндай әрекет жоқ." }, { status: 404 });
}
export function install() {
  const net = window.fetch.bind(window);
  window.fetch = async (i, init) => { const u = typeof i === "string" ? i : i instanceof URL ? i.href : i.url; if (u.startsWith("/api/")) return local(u, init); const m = u.match(/\/(?:models|img)\/[\w./-]+$/); const b = m && !u.startsWith("blob:") && blob(m[0]); return b ? new Response(b) : net(i, init); };
  // data-api батырмалары: құжатты осы жерде жасап, жаңа қойындыда ашады не жүктейді
  document.addEventListener("click", async (e) => {
    const t = e.target as Element;
    if (t.closest?.('a[href="#main"]')) { e.preventDefault(); document.getElementById("main")?.focus(); return; }
    const a = t.closest?.<HTMLElement>("[data-api]"), h = a?.dataset.api; if (!a || !h || a.dataset.busy) return; a.dataset.busy = "1";
    const w = a.dataset.open ? window.open("", "_blank") : null; try { if (w) w.document.body.textContent = "Құжат дайындалып жатыр…"; } catch { /* кей браузер бос бетке жазғызбайды */ } toast("Құжат дайындалып жатыр…");
    try {
      const r = await local(h); if (!r.ok) throw new Error((await r.json()).error);
      const name = r.headers.get("content-disposition")?.match(/filename="(.+?)"/)?.[1] ?? "file"; const url = URL.createObjectURL(await r.blob());
      if (w) { w.location.href = url; toast(""); } else { save(url, name); toast("Файл жүктелді"); }
    } catch (x) { w?.close(); toast((x as Error).message, true); } finally { delete a.dataset.busy; }
  }, true);
}
export function save(url: string, name: string) { const l = document.createElement("a"); l.href = url; l.download = name; document.body.append(l); l.click(); l.remove(); }
let timer: any;
export function toast(t: string, bad = false) { let d = document.getElementById("toast"); if (!d) { d = document.createElement("div"); d.id = "toast"; d.setAttribute("role", "status"); document.body.append(d); } d.textContent = t; d.dataset.on = t ? "1" : "0"; d.dataset.bad = bad ? "1" : "0"; clearTimeout(timer); timer = setTimeout(() => (d!.dataset.on = "0"), bad ? 7000 : 4000); }
