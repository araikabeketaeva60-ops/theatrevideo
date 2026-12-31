import { z } from "zod";
import { HttpError, requireTeacher } from "@/lib/auth"; import { api } from "@/lib/http"; import { one, run } from "@/lib/db"; import { addParticipants, getSession, participantsOf } from "@/lib/teacher";
export const dynamic = "force-dynamic";
type C = { params: Promise<{ id: string }> };
const view = (id: number) => ({ session: getSession(id), participants: participantsOf(id) });
export const GET = api<C>(async (_, c) => { await requireTeacher(); return view(Number((await c.params).id)); });
export const PATCH = api<C>(async (req, c) => {
  await requireTeacher(); const id = Number((await c.params).id); const s = getSession(id);
  const b = z.discriminatedUnion("action", [
    z.object({ action: z.literal("rename"), name: z.string().trim().min(1).max(120) }),
    z.object({ action: z.literal("start") }), z.object({ action: z.literal("finish") }),
    z.object({ action: z.literal("add"), n: z.number().int().min(1).max(30), grp: z.enum(["control", "experiment"]) }),
    z.object({ action: z.literal("move"), pid: z.number().int(), grp: z.enum(["control", "experiment"]) }),
    z.object({ action: z.literal("remove"), pid: z.number().int() }),
  ]).parse(await req.json());
  if (b.action === "rename") run("UPDATE sessions SET name=? WHERE id=?", b.name, id);
  else if (b.action === "start") { if (s.status !== "draft") throw new HttpError(409, "Сессия басталып қойған."); run("UPDATE sessions SET status='active', started=? WHERE id=?", Date.now(), id); }
  else if (b.action === "finish") { if (s.status !== "active") throw new HttpError(409, "Тек жүріп жатқан сессияны аяқтауға болады."); run("UPDATE sessions SET status='finished', finished=? WHERE id=?", Date.now(), id); }
  else {
    if (s.status !== "draft") throw new HttpError(409, "Топ құрамын тек сессия басталғанға дейін өзгертуге болады.");
    if (b.action === "add") { if (s.control + s.experiment + b.n > 120) throw new HttpError(400, "Бір сессияға 120 қатысушыдан артық қосылмайды."); addParticipants(id, b.n, b.grp); }
    else if (b.action === "move") run("UPDATE participants SET grp=? WHERE id=? AND session_id=?", b.grp, b.pid, id);
    else {
      // код реті бұзылмауы үшін тек соңғы қатысушы алынады
      const last = one<{ id: number }>("SELECT max(id) id FROM participants WHERE session_id=?", id)?.id;
      if (last !== b.pid) throw new HttpError(409, "Кодтар реті сақталуы үшін тек соңғы қатысушыны алып тастауға болады.");
      if (one("SELECT 1 FROM grades WHERE participant_id=?", b.pid)) throw new HttpError(409, "Бұл қатысушының балдары бар.");
      run("DELETE FROM participants WHERE id=?", b.pid);
    }
  }
  return view(id);
});
export const DELETE = api<C>(async (_, c) => { await requireTeacher(); const id = Number((await c.params).id); getSession(id); run("DELETE FROM sessions WHERE id=?", id); return { ok: true }; });
