import { z } from "zod";
import { HttpError, requireTeacher } from "@/lib/auth"; import { api } from "@/lib/http"; import { artifacts, diagnostics, setContent, sources } from "@/lib/content"; import { SLUGS } from "@/lib/shared";
export const dynamic = "force-dynamic";
type C = { params: Promise<{ key: string }> };
const t = z.string().max(3000);
const task = z.object({ skill: z.number().int().min(0).max(4), text: t.trim().min(1), key: t });
const schemas = {
  sources: z.array(z.object({ citation: t.trim().min(1), url: z.string().max(600).refine((u) => u === "" || /^https?:\/\//.test(u)), topic: z.string().max(80) })).max(18),
  diagnostics: z.object({ a: z.array(task).max(30), b: z.array(task).max(30), instructions: t }),
  passports: z.partialRecord(z.enum(SLUGS), z.object({ locator: t, passport: z.object({ status: t, cause: t, fate: t, narration: t, memory: t, limit: t }) })),
} as const;
const read = (k: string) => {
  if (k === "sources") return sources(); if (k === "diagnostics") return diagnostics();
  if (k === "passports") return Object.fromEntries(artifacts().map((a) => [a.slug, { name: a.name, locator: a.locator, passport: a.passport }]));
  throw new HttpError(404, "Бөлім табылмады.");
};
export const GET = api<C>(async (_, c) => { await requireTeacher(); return read((await c.params).key); });
export const PUT = api<C>(async (req, c) => {
  await requireTeacher(); const k = (await c.params).key as keyof typeof schemas; read(k);
  setContent(k, schemas[k].parse(await req.json())); return read(k);
});
