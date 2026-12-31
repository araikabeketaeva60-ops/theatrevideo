import { z } from "zod";
import { requireTeacher } from "@/lib/auth"; import { api } from "@/lib/http"; import { createDemo, createSession, listSessions } from "@/lib/teacher";
export const dynamic = "force-dynamic";
export const GET = api(async () => { await requireTeacher(); return listSessions(); });
export const POST = api(async (req) => {
  await requireTeacher();
  const b = z.union([z.object({ demo: z.literal(true) }), z.object({ name: z.string().trim().min(1).max(120), control: z.number().int().min(0).max(60), experiment: z.number().int().min(0).max(60) }).refine((v) => v.control + v.experiment > 0)]).parse(await req.json());
  return { id: "demo" in b ? createDemo() : createSession(b.name, b.control, b.experiment) };
});
