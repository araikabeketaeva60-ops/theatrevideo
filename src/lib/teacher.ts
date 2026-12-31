import "server-only";
import { all, one, run, tx } from "./db"; import { entriesOf, HttpError, newKey } from "./auth"; import { progress } from "./shared";
import type { Group, Participant, Phase, SessionRow } from "./types";
const Q = `SELECT s.*, (SELECT count(*) FROM participants p WHERE p.session_id=s.id AND grp='control') control, (SELECT count(*) FROM participants p WHERE p.session_id=s.id AND grp='experiment') experiment FROM sessions s`;
export const listSessions = () => all<SessionRow>(`${Q} ORDER BY s.created DESC, s.id DESC`).map((r) => ({ ...r }));
export function getSession(id: number) {
  const s = one<SessionRow>(`${Q} WHERE s.id=?`, id); if (!s) throw new HttpError(404, "Сессия табылмады.");
  return { ...s };
}
export function participantsOf(id: number): Participant[] {
  const ps = all<any>("SELECT p.id,p.code,p.grp,p.key,w.id ws FROM participants p LEFT JOIN workspaces w ON w.participant_id=p.id WHERE p.session_id=? ORDER BY p.id", id);
  const gs = all<any>("SELECT g.* FROM grades g JOIN participants p ON p.id=g.participant_id WHERE p.session_id=?", id);
  return ps.map((p) => {
    const row = (ph: Phase) => [0, 1, 2, 3, 4].map((i) => gs.find((g) => g.participant_id === p.id && g.phase === ph && g.skill === i)?.score ?? null);
    return { id: p.id, code: p.code, grp: p.grp, key: p.key, pre: row("pre"), post: row("post"), workspaceId: p.ws, done: p.ws ? progress(entriesOf(p.ws)).percent : 0 };
  });
}
function add(sessionId: number, n: number, grp: Group) {
  let last = one<{ m: number }>("SELECT count(*) m FROM participants WHERE session_id=?", sessionId)!.m;
  for (let i = 0; i < n; i++) {
    let key = newKey(); while (one("SELECT 1 FROM participants WHERE key=?", key)) key = newKey();
    run("INSERT INTO participants(session_id,code,grp,key) VALUES(?,?,?,?)", sessionId, "К" + String(++last).padStart(2, "0"), grp, key);
  }
}
export function createSession(name: string, control: number, experiment: number, demo = false) {
  return tx(() => {
    const id = Number(run("INSERT INTO sessions(name,is_demo,created) VALUES(?,?,?)", name, demo ? 1 : 0, Date.now()).lastInsertRowid);
    // Кодтар екі топқа кездейсоқ бөлінеді: кодқа қарап топты болжауға болмайды
    const order: Group[] = [...Array(control).fill("control"), ...Array(experiment).fill("experiment")];
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    order.forEach((g) => add(id, 1, g));
    return id;
  });
}
export const addParticipants = (id: number, n: number, grp: Group) => tx(() => add(id, n, grp));
/** Үлгілік сессия: is_demo=1, нақты сессиялармен ешқашан қосылып есептелмейді. */
export function createDemo() {
  const id = createSession("Үлгілік сессия", 12, 12, true);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  tx(() => participantsOf(id).forEach((p, k) => {
    if (k === 3 || k === 15) return;
    for (let i = 0; i < 5; i++) {
      const pre = rnd() < 0.45 ? 0 : rnd() < 0.8 ? 1 : 2; const up = rnd() < (p.grp === "experiment" ? 0.6 : 0.4) ? 1 : 0;
      run("INSERT INTO grades VALUES(?,?,?,?)", p.id, "pre", i, pre); run("INSERT INTO grades VALUES(?,?,?,?)", p.id, "post", i, Math.min(2, pre + up));
    }
  }));
  run("UPDATE sessions SET status='finished', started=?, finished=? WHERE id=?", Date.now(), Date.now(), id);
  return id;
}
