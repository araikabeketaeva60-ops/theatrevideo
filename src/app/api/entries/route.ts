import { z } from "zod";
import { ensureWorkspace, HttpError, isReadOnly, me, workspace } from "@/lib/auth"; import { api } from "@/lib/http";
import { one, run } from "@/lib/db"; import { parseEntry } from "@/lib/entry-schema";
const Body = z.object({ kind: z.string().max(20), ref: z.string().max(130), data: z.unknown() });
const locked = () => { throw new HttpError(403, "Сессия аяқталған. Жауаптарды тек оқуға болады."); };
export const PUT = api(async (req) => {
  const b = Body.parse(await req.json()); const data = parseEntry(b.kind, b.ref, b.data);
  const w = await ensureWorkspace(); if (isReadOnly(w)) locked();
  const n = one<{ n: number }>("SELECT count(*) n FROM entries WHERE workspace_id=?", w.id)!.n;
  if (n >= 500) throw new HttpError(409, "Жазба саны шегіне жетті.");
  run("INSERT INTO entries VALUES(?,?,?,?,?) ON CONFLICT(workspace_id,kind,ref) DO UPDATE SET data=excluded.data, updated=excluded.updated", w.id, b.kind, b.ref, JSON.stringify(data), Date.now());
  return me();
});
export const DELETE = api(async (req) => {
  const b = z.object({ kind: z.enum(["note", "bookmark"]), ref: z.string().max(130) }).parse(await req.json());
  const w = await workspace(); if (isReadOnly(w)) locked();
  if (w) run("DELETE FROM entries WHERE workspace_id=? AND kind=? AND ref=?", w.id, b.kind, b.ref);
  return me();
});
