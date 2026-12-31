import { z } from "zod";
import { requireTeacher } from "@/lib/auth"; import { api } from "@/lib/http"; import { run } from "@/lib/db";
export const PUT = api(async (req) => {
  await requireTeacher();
  const b = z.object({ ws: z.number().int(), ref: z.string().max(60), score: z.number().int().min(0).max(2).nullable(), comment: z.string().max(2000) }).parse(await req.json());
  run("INSERT INTO reviews VALUES(?,?,?,?,?) ON CONFLICT(workspace_id,ref) DO UPDATE SET score=excluded.score, comment=excluded.comment, updated=excluded.updated", b.ws, b.ref, b.score, b.comment, Date.now());
  return { ok: true };
});
