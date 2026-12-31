import "server-only";
import { ZodError } from "zod";
import { HttpError } from "./auth";
/** Барлық API үшін ортақ қабат: CSRF (Origin) тексеру және қатені қазақша қайтару. */
export function api<C>(fn: (req: Request, ctx: C) => Promise<unknown>) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      if (req.method !== "GET") {
        const o = req.headers.get("origin"), h = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
        if (o && new URL(o).host !== h) throw new HttpError(403, "Рұқсат жоқ.");
      }
      const r = await fn(req, ctx);
      return r instanceof Response ? r : Response.json(r ?? { ok: true }, { headers: { "Cache-Control": "no-store" } });
    } catch (e) {
      if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
      if (e instanceof ZodError || e instanceof SyntaxError) return Response.json({ error: "Енгізілген дерек қате немесе толық емес." }, { status: 400 });
      console.error(e); return Response.json({ error: "Серверде қате шықты. Қайталап көріңіз." }, { status: 500 });
    }
  };
}
