import "server-only";
import { createHash, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { all, one, run } from "./db";
import { feedbackFor, stations } from "./content";
import { progress } from "./shared";
import type { Entry, Me, Review } from "./types";

const T = "zhs_teacher", V = "zhs_visitor";
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

async function cookieOpts(maxAge: number) {
  // Сыныптағы жергілікті желіде (http) де жұмыс істеуі үшін Secure тек https кезінде қойылады
  const secure = (await headers()).get("x-forwarded-proto")?.split(",")[0] === "https";
  return { httpOnly: true, sameSite: "lax" as const, path: "/", secure, maxAge };
}

// ---- қате әрекет шектегіш
const fails = new Map<string, number[]>();
export async function limiter(name: string, max: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  const k = `${name}:${ip}`, now = Date.now();
  const list = (fails.get(k) ?? []).filter((t) => now - t < 10 * 60e3);
  if (list.length >= max) throw new HttpError(429, "Қате әрекет тым көп. 10 минуттан кейін қайталап көріңіз.");
  return { fail: () => { list.push(now); if (fails.size > 5000) fails.clear(); fails.set(k, list); }, ok: () => fails.delete(k) };
}

// ---- мұғалім
export function verifyHash(password: string, stored: string) {
  const [salt, hash] = stored.split(":"); const a = Buffer.from(hash, "hex");
  return timingSafeEqual(a, scryptSync(password, salt, a.length));
}
const storedHash = () => one<{ value: string }>("SELECT value FROM settings WHERE key='teacher_hash'")?.value;
export const teacherConfigured = () => !!storedHash() || (process.env.TEACHER_PASSWORD?.length ?? 0) >= 10;
export function checkPassword(p: string) {
  const h = storedHash(); if (h) return verifyHash(p, h);
  const e = process.env.TEACHER_PASSWORD; if (!e || e.length < 10) return false;
  return timingSafeEqual(Buffer.from(sha(p)), Buffer.from(sha(e)));
}
export async function teacherLogin() {
  const token = randomBytes(32).toString("base64url"); const age = 12 * 3600;
  run("DELETE FROM teacher_tokens WHERE expires < ?", Date.now());
  run("INSERT INTO teacher_tokens VALUES(?,?)", sha(token), Date.now() + age * 1000);
  (await cookies()).set(T, token, await cookieOpts(age));
}
export async function teacherLogout() {
  const c = await cookies(); const t = c.get(T)?.value; if (t) run("DELETE FROM teacher_tokens WHERE hash=?", sha(t)); c.delete(T);
}
export async function isTeacher() {
  const t = (await cookies()).get(T)?.value;
  return !!t && !!one("SELECT 1 FROM teacher_tokens WHERE hash=? AND expires>?", sha(t), Date.now());
}
export async function requireTeacher() { if (!(await isTeacher())) throw new HttpError(401, "Мұғалім ретінде кіру қажет."); }

// ---- зерттеуші (қатысушы не қонақ)
type Ws = { id: number; participant_id: number | null; code: string | null; status: string | null };
export async function workspace(): Promise<Ws | null> {
  const t = (await cookies()).get(V)?.value; if (!t) return null;
  return one<Ws>(`SELECT w.id, w.participant_id, p.code, s.status FROM visitor_tokens v JOIN workspaces w ON w.id=v.workspace_id
    LEFT JOIN participants p ON p.id=w.participant_id LEFT JOIN sessions s ON s.id=p.session_id WHERE v.hash=?`, sha(t)) ?? null;
}
async function attach(workspaceId: number) {
  const token = randomBytes(32).toString("base64url");
  run("INSERT INTO visitor_tokens VALUES(?,?,?)", sha(token), workspaceId, Date.now());
  (await cookies()).set(V, token, await cookieOpts(120 * 86400));
}
export async function ensureWorkspace(): Promise<Ws> {
  const w = await workspace(); if (w) return w;
  const id = Number(run("INSERT INTO workspaces(created) VALUES(?)", Date.now()).lastInsertRowid);
  await attach(id); return { id, participant_id: null, code: null, status: null };
}
/** Латын K мен кириллица К бірдей қабылданады; «к1» → «К01». */
export function normCode(s: string) {
  const m = s.trim().toUpperCase().replace(/^K/, "К").match(/^К\s*0*(\d{1,3})$/);
  return m ? "К" + m[1].padStart(2, "0") : null;
}
export async function participantLogin(code: string, key: string) {
  const p = one<{ id: number; code: string; grp: string; status: string }>("SELECT p.id,p.code,p.grp,s.status FROM participants p JOIN sessions s ON s.id=p.session_id WHERE p.key=?", key.trim().toUpperCase());
  if (!p || p.code !== normCode(code)) throw new HttpError(401, "Код немесе кілт сәйкес келмейді. Карточкадағы жазуды тексеріңіз.");
  if (p.grp === "control") throw new HttpError(403, "Бұл код баспа материалымен жұмыс істейтін топқа тиесілі. Мұғалімнен оқу пакетін алыңыз.");
  if (p.status === "draft") throw new HttpError(403, "Сессия әлі басталған жоқ. Мұғалім ашқан соң кіріңіз.");
  let w = one<{ id: number }>("SELECT id FROM workspaces WHERE participant_id=?", p.id)?.id;
  w ??= Number(run("INSERT INTO workspaces(participant_id,created) VALUES(?,?)", p.id, Date.now()).lastInsertRowid);
  await visitorLogout(); await attach(w);
}
export async function visitorLogout() {
  const c = await cookies(); const t = c.get(V)?.value; if (t) run("DELETE FROM visitor_tokens WHERE hash=?", sha(t)); c.delete(V);
}
export const isReadOnly = (w: Ws | null) => !!w?.participant_id && w.status !== "active";
export const entriesOf = (id: number): Entry[] =>
  all<any>("SELECT kind,ref,data,updated FROM entries WHERE workspace_id=? ORDER BY updated", id).map((e) => ({ ...e, data: JSON.parse(e.data) }));
export const reviewsOf = (id: number) => all<Review>("SELECT ref,score,comment FROM reviews WHERE workspace_id=?", id).map((r) => ({ ...r }));
export async function me(): Promise<Me> {
  const w = await workspace();
  const entries = w ? entriesOf(w.id) : [];
  // Бағыттаушы түсіндірме тек жауап сақталған станцияға беріледі
  const done = progress(entries).stations;
  const feedback = Object.fromEntries(stations().filter((s) => done.includes(s.id)).map((s) => [s.id, feedbackFor(s.id)]));
  return { mode: w?.participant_id ? "participant" : "guest", code: w?.code ?? null, readOnly: isReadOnly(w), entries, feedback, reviews: w ? reviewsOf(w.id) : [] };
}

const ALPHA = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const newKey = () => Array.from({ length: 6 }, () => ALPHA[randomInt(ALPHA.length)]).join("");
