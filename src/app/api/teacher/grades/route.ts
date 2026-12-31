import { z } from "zod";
import { HttpError, requireTeacher } from "@/lib/auth"; import { api } from "@/lib/http"; import { one, run, tx } from "@/lib/db";
export const PUT = api(async (req) => {
  await requireTeacher();
  const b = z.object({ pid: z.number().int(), phase: z.enum(["pre", "post"]), scores: z.array(z.number().int().min(0).max(2).nullable()).length(5) }).parse(await req.json());
  if (!one("SELECT 1 FROM participants WHERE id=?", b.pid)) throw new HttpError(404, "Қатысушы табылмады.");
  tx(() => {
    run("DELETE FROM grades WHERE participant_id=? AND phase=?", b.pid, b.phase);
    b.scores.forEach((s, i) => { if (s !== null) run("INSERT INTO grades VALUES(?,?,?,?)", b.pid, b.phase, i, s); });
  });
  return { ok: true };
});
