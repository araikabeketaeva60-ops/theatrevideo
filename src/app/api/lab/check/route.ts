import { z } from "zod";
import { ensureWorkspace, HttpError, isReadOnly } from "@/lib/auth"; import { api } from "@/lib/http";
import { factKeys } from "@/lib/content"; import { run } from "@/lib/db";
export const POST = api(async (req) => {
  const { answers } = z.object({ answers: z.record(z.string().max(8), z.enum(["fact", "interpretation"])) }).parse(await req.json());
  const keys = factKeys(), ids = Object.keys(keys);
  if (!ids.every((i) => answers[i])) throw new HttpError(400, "Барлық карточканы орналастырыңыз.");
  const w = await ensureWorkspace(); if (isReadOnly(w)) throw new HttpError(403, "Сессия аяқталған. Жауаптарды тек оқуға болады.");
  const result = Object.fromEntries(ids.map((i) => [i, answers[i] === keys[i]]));
  const data = { answers: Object.fromEntries(ids.map((i) => [i, answers[i]])), result, correct: Object.values(result).filter(Boolean).length, total: ids.length };
  run("INSERT INTO entries VALUES(?,?,?,?,?) ON CONFLICT(workspace_id,kind,ref) DO UPDATE SET data=excluded.data, updated=excluded.updated", w.id, "lab", "III", JSON.stringify(data), Date.now());
  return data;
});
