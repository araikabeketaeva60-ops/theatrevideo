import { requireTeacher } from "@/lib/auth"; import { api } from "@/lib/http"; import { getSession, participantsOf } from "@/lib/teacher"; import { toCsv } from "@/lib/csv";
export const dynamic = "force-dynamic";
export const GET = api<{ params: Promise<{ id: string }> }>(async (_, c) => {
  await requireTeacher(); const id = Number((await c.params).id); const s = getSession(id);
  return new Response(toCsv(s, participantsOf(id)), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${s.is_demo ? "ulgilik" : "natizhe"}-${id}.csv"`, "Cache-Control": "no-store" } });
});
