import { entriesOf, requireTeacher, reviewsOf } from "@/lib/auth"; import { api } from "@/lib/http";
export const dynamic = "force-dynamic";
export const GET = api<{ params: Promise<{ id: string }> }>(async (_, c) => { await requireTeacher(); const id = Number((await c.params).id); return { entries: entriesOf(id), reviews: reviewsOf(id) }; });
