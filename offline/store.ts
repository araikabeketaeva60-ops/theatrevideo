import { scryptAsync } from "@noble/hashes/scrypt.js"; import { sha256 } from "@noble/hashes/sha2.js"; import { bytesToHex, hexToBytes, utf8ToBytes } from "@noble/hashes/utils.js"; import { gcm } from "@noble/ciphers/aes.js";
import { all, one, run, tx } from "./db"; import { asset } from "./assets"; import { HttpError } from "@/lib/auth";
/*
 Деректер екі бөлікке бөлініп сақталады:
  - ашық бөлік: оқушы жазбалары, сессиялар, паспорт мәтіндері (кіру кілттерінің тек хеші);
  - құпия бөлік: балдар, кіру кілттері, диагностика мен оның кілттері. AES-GCM арқылы шифрланады,
    шифр кілті мұғалім паролінен туындайды. Пароль файлда да, браузерде де сақталмайды.
*/
const PUB = "zhs:data", SEC = "zhs:vault", REV = "zhs:rev", K = "zhs:k";
const TABLES = ["sessions", "participants", "workspaces", "visitor_tokens", "entries", "reviews", "content"];
export const keyHash = (k: string) => (k.startsWith("h:") ? k : "h:" + bytesToHex(sha256(utf8ToBytes("zhs-key" + k))).slice(0, 24));
const seal = (o: unknown) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return bytesToHex(iv) + bytesToHex(gcm(key!, iv).encrypt(utf8ToBytes(JSON.stringify(o)))); };
const openWith = (k: Uint8Array, s: string) => JSON.parse(new TextDecoder().decode(gcm(k, hexToBytes(s.slice(0, 24))).decrypt(hexToBytes(s.slice(24)))));
let key: Uint8Array | null = null, rev = "";
export const unlocked = () => !!key;
const pack = () => JSON.parse(asset("vault")!) as { salt: string; box: string };

function clearSecret() {
  run("DELETE FROM grades"); run("DELETE FROM content WHERE key='diagnostics'"); run("DELETE FROM teacher_tokens");
  for (const p of all<{ id: number; key: string }>("SELECT id,key FROM participants")) run("UPDATE participants SET key=? WHERE id=?", keyHash(p.key), p.id);
}
function applySecret() {
  if (!key) return; const raw = localStorage.getItem(SEC); const s = raw ? openWith(key, raw) : { keys: {}, grades: [], diagnostics: null };
  const d = s.diagnostics ?? JSON.stringify(openWith(key, pack().box));
  tx(() => {
    run("DELETE FROM grades"); run("DELETE FROM content WHERE key='diagnostics'"); run("INSERT INTO content VALUES('diagnostics',?,0)", d);
    for (const [id, k] of Object.entries<string>(s.keys)) run("UPDATE participants SET key=? WHERE id=?", k, +id);
    for (const g of s.grades) if (one("SELECT 1 FROM participants WHERE id=?", g[0])) run("INSERT INTO grades VALUES(?,?,?,?)", ...(g as [number, string, number, number]));
  });
}
function load() {
  const raw = localStorage.getItem(PUB); rev = localStorage.getItem(REV) ?? "";
  tx(() => {
    for (const t of ["grades", ...[...TABLES].reverse()]) run(`DELETE FROM ${t}`);
    if (raw) { const o = JSON.parse(raw); for (const t of TABLES) for (const r of o[t] ?? []) { const c = Object.keys(r); run(`INSERT INTO ${t}(${c.join(",")}) VALUES(${c.map(() => "?").join(",")})`, ...(Object.values(r) as any[])); } }
  });
  applySecret();
}
/** Басқа қойындыда өзгеріс болса, соны алады. */
export const sync = () => { if ((localStorage.getItem(REV) ?? "") !== rev) load(); };
export function persist() {
  const o: Record<string, any[]> = {}; for (const t of TABLES) o[t] = all(`SELECT * FROM ${t}`);
  o.participants = o.participants.map((p) => ({ ...p, key: keyHash(p.key) })); o.content = o.content.filter((c) => c.key !== "diagnostics");
  const old = [localStorage.getItem(PUB), localStorage.getItem(SEC)];
  try {
    localStorage.setItem(PUB, JSON.stringify(o));
    if (key) localStorage.setItem(SEC, seal({ keys: Object.fromEntries(all<any>("SELECT id,key FROM participants").map((p) => [p.id, p.key])), grades: all<any>("SELECT * FROM grades").map((g) => [g.participant_id, g.phase, g.skill, g.score]), diagnostics: one<any>("SELECT value FROM content WHERE key='diagnostics'")?.value ?? null }));
    rev = Math.random().toString(36).slice(2); localStorage.setItem(REV, rev);
  } catch { [PUB, SEC].forEach((k, i) => (old[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, old[i]!))); load(); throw new HttpError(507, "Браузер жады толды. Жұмысыңызды файлға сақтап, ескі сессияларды жойыңыз."); }
}
export async function unlock(password: string) {
  const p = pack(); const k = await scryptAsync(utf8ToBytes(password.trim().normalize("NFC")), hexToBytes(p.salt), { N: 2 ** 15, r: 8, p: 1, dkLen: 32 });
  try { openWith(k, p.box); } catch { throw new HttpError(401, "Пароль қате."); }
  key = k; sessionStorage.setItem(K, bytesToHex(k)); load();
}
export function lock() { key = null; sessionStorage.removeItem(K); clearSecret(); }
export function boot() {
  const h = sessionStorage.getItem(K); if (h) try { const k = hexToBytes(h); openWith(k, pack().box); key = k; } catch { sessionStorage.removeItem(K); }
  run("INSERT OR REPLACE INTO settings VALUES('teacher_hash','vault')"); // пароль нақты unlock() ішінде тексеріледі
  load();
}
export const backup = () => ({ app: "zhady-sandygy", type: "backup", v: 1, data: localStorage.getItem(PUB), vault: localStorage.getItem(SEC) });
export function restore(b: any) {
  if (b?.app !== "zhady-sandygy" || b.type !== "backup" || typeof b.data !== "string") throw new HttpError(400, "Бұл сақтық көшірме файлы емес.");
  if (b.vault) try { openWith(key!, b.vault); } catch { throw new HttpError(400, "Көшірме басқа парольмен шифрланған, ашылмады."); }
  const old = [localStorage.getItem(PUB), localStorage.getItem(SEC)];
  const put = (d: string | null, v: string | null) => { d ? localStorage.setItem(PUB, d) : localStorage.removeItem(PUB); v ? localStorage.setItem(SEC, v) : localStorage.removeItem(SEC); };
  try { put(b.data, b.vault); load(); } catch { put(old[0], old[1]); load(); throw new HttpError(400, "Көшірме файлы бүлінген. Бұрынғы деректер сақталды."); }
  rev = Math.random().toString(36).slice(2); localStorage.setItem(REV, rev);
}
