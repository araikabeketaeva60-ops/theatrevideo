import { z } from "zod";
import { checkPassword, HttpError, limiter, teacherConfigured, teacherLogin, teacherLogout } from "@/lib/auth"; import { api } from "@/lib/http";
export const POST = api(async (req) => {
  const { password } = z.object({ password: z.string().max(200) }).parse(await req.json());
  if (!teacherConfigured()) throw new HttpError(503, "Мұғалім паролі әлі орнатылмаған.");
  const l = await limiter("teacher", 8);
  if (!checkPassword(password)) { l.fail(); throw new HttpError(401, "Пароль қате."); }
  l.ok(); await teacherLogin(); return { ok: true };
});
export const DELETE = api(async () => { await teacherLogout(); return { ok: true }; });
