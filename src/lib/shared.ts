// Клиент те, сервер де қолданатын ашық контент. Жауап кілттері мұнда импортталмайды.
import project from "@content/project.json";
import model from "@content/model.json";
import skills from "@content/skills.json";
import type { Entry, FieldKey, Kind, Stage } from "./types";
export { project, skills };
export const stages = model as Stage[];
export const SLUGS = ["kiiz-uy", "kebezhe", "tigin-mashinasy", "sandugash-sandyq"] as const;
export const FIELDS: { key: FieldKey; title: string; kind: Kind | "limit" }[] = [
  ...stages.map((s) => ({ key: s.key as FieldKey, title: s.title, kind: s.kind })),
  { key: "limit", title: "Дерек шегі", kind: "limit" },
];
export const KIND_LABEL = { fact: "Мәтіндік факт", interpretation: "Ғылыми интерпретация", limit: "Дерек шегі" } as const;
export const STATIONS = ["I", "II", "III", "IV", "V"] as const;
export type StationId = (typeof STATIONS)[number];
export const SECTIONS = [
  { href: "/", title: "Виртуалды кіреберіс", short: "Басты бет" },
  { href: "/zhadigerler", title: "Жәдігерлер залы", short: "Жәдігерлер" },
  { href: "/tarikhi-zhady", title: "Тарихи жады", short: "Тарихи жады" },
  { href: "/pasport", title: "Ғылыми паспорт", short: "Паспорт" },
  { href: "/dialog", title: "Заттар диалогі", short: "Диалог" },
  { href: "/zertkhana", title: "Әдеби зертхана", short: "Зертхана" },
  { href: "/kabinet", title: "Зерттеуші кабинеті", short: "Кабинет" },
  { href: "/derekqor", title: "Ғылыми дерекқор", short: "Дерекқор" },
] as const;
export const pairRef = (a: string, b: string) => [a, b].sort((x, y) => SLUGS.indexOf(x as any) - SLUGS.indexOf(y as any)).join("|");
export const PAIRS = SLUGS.flatMap((a, i) => SLUGS.slice(i + 1).map((b) => [a, b] as const));

const has = (v: unknown) => typeof v === "string" && v.trim().length > 0;
/** Прогресс тек сақталған нақты жазбалардан есептеледі. */
export function progress(entries: Entry[]) {
  const get = (k: string, r: string) => entries.find((e) => e.kind === k && e.ref === r)?.data;
  const visited = SLUGS.filter((s) => get("visit", s));
  const stageCount = Object.fromEntries(SLUGS.map((s) => [s, stages.filter((st) => has(get("stage", `${s}:${st.n}`)?.text)).length])) as Record<string, number>;
  const studied = SLUGS.filter((s) => stageCount[s] === stages.length);
  const dialogs = PAIRS.filter(([a, b]) => has(get("dialog", pairRef(a, b))?.conclusion));
  const stations = STATIONS.filter((id) => (id === "V" ? studied.length > 0 : !!get("lab", id)));
  const done = visited.length + Object.values(stageCount).reduce((a, b) => a + b, 0) + dialogs.length + stations.length;
  const total = SLUGS.length + SLUGS.length * stages.length + PAIRS.length + STATIONS.length;
  return { visited, stageCount, studied, dialogs, stations, done, total, percent: Math.round((done / total) * 100) };
}
