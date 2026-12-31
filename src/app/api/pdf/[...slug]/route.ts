import { api } from "@/lib/http"; import { buildPdf } from "@/lib/pdf";
export const dynamic = "force-dynamic";
/** Әдепкіде браузерде ашылады (басып шығару үшін); ?download=1 – файл болып жүктеледі. */
export const GET = api<{ params: Promise<{ slug: string[] }> }>(async (req, c) => {
  const { buf, name } = await buildPdf((await c.params).slug);
  const dl = new URL(req.url).searchParams.has("download");
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `${dl ? "attachment" : "inline"}; filename="${name}.pdf"`, "Cache-Control": "no-store" } });
});
