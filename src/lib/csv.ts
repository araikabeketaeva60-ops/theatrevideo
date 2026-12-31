import { gain, total } from "./analytics"; import { skills } from "./shared"; import type { Participant, SessionRow } from "./types";
const esc = (v: string | number | null) => { let s = v === null ? "Дерек жоқ" : String(v); if (/^[=+\-@]/.test(s) && typeof v === "string") s = "'" + s; return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
/** Excel қазақ/орыс локалінде бірден ашылуы үшін: UTF-8 BOM және «;» бөлгіші. */
export function toCsv(s: Pick<SessionRow, "name" | "is_demo">, ps: Participant[]) {
  const head = ["Дерек түрі", "Сессия", "Код", "Топ", ...skills.map((k) => `Бастапқы: ${k}`), "Бастапқы жалпы", ...skills.map((k) => `Қорытынды: ${k}`), "Қорытынды жалпы", "Жеке өсім"];
  const rows = ps.map((p) => [s.is_demo ? "ҮЛГІЛІК ДЕРЕК" : "Нақты дерек", s.name, p.code, p.grp === "control" ? "Бақылау" : "Эксперимент", ...p.pre, total(p.pre), ...p.post, total(p.post), gain(p)]);
  return "\ufeff" + [head, ...rows].map((r) => r.map(esc).join(";")).join("\r\n") + "\r\n";
}
