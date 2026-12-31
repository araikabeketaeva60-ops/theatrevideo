import { z } from "zod";
import { PAIRS, SLUGS, pairRef, stages } from "./shared";
const text = z.string().max(6000), slug = z.enum(SLUGS), page = z.string().max(20).default("");
const answer = z.object({ text, evidence: text.default(""), page });
const pairs = PAIRS.map(([a, b]) => pairRef(a, b));
const need = (s: string) => s.trim().length > 0;
const lab: Record<string, z.ZodType> = {
  I: z.object({ common: text.refine(need), items: z.record(slug, z.object({ change: text.refine(need), evidence: text, page })) }),
  II: z.object({ a: slug, b: slug, common: text.refine(need), diff: text.refine(need), evidence: text }).refine((v) => v.a !== v.b),
  IV: z.object({ text: text.refine(need), evidence: text, page }),
};
/** Тексерілген жазбаны қайтарады; белгісіз түр не сілтеме болса қате лақтырады. */
export function parseEntry(kind: string, ref: string, data: unknown): Record<string, unknown> {
  const bad = () => { throw new SyntaxError("entry"); };
  switch (kind) {
    case "visit": slug.parse(ref); return { v: 1 };
    case "stage": { const [s, n] = ref.split(":"); slug.parse(s); if (!stages.some((x) => String(x.n) === n)) bad(); return answer.parse(data); }
    case "dialog": if (!pairs.includes(ref)) bad(); return z.object({ common: text.default(""), diff: text.default(""), evidence: text.default(""), conclusion: text }).parse(data);
    case "note": z.string().regex(/^[\w-]{4,40}$/).parse(ref); return z.object({ title: z.string().max(200), text }).parse(data);
    case "bookmark": z.string().regex(/^\/(?!\/)[\w\-/?=&]{0,120}$/).parse(ref); return z.object({ title: z.string().max(200) }).parse(data);
    case "lab": if (!lab[ref]) bad(); return lab[ref].parse(data) as Record<string, unknown>;
  }
  return bad() as never;
}
