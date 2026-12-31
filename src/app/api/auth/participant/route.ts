import { z } from "zod";
import { HttpError, limiter, me, participantLogin, visitorLogout } from "@/lib/auth"; import { api } from "@/lib/http";
export const POST = api(async (req) => {
  const b = z.object({ code: z.string().max(10), key: z.string().max(20) }).parse(await req.json());
  const l = await limiter("participant", 60);
  try { await participantLogin(b.code, b.key); } catch (e) { if (e instanceof HttpError && e.status === 401) l.fail(); throw e; }
  return { ok: true };
});
export const DELETE = api(async () => { await visitorLogout(); return { ok: true }; });
