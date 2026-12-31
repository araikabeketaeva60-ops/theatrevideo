import "server-only";
import path from "node:path";
import { artifacts, diagnostics, stations } from "./content";
import { entriesOf, HttpError, requireTeacher, workspace } from "./auth";
import { getSession, participantsOf } from "./teacher";
import { FIELDS, KIND_LABEL, PAIRS, pairRef, project, SLUGS, skills, stages } from "./shared";
import { analyse, fmt, gain, total } from "./analytics";
import type { Artifact, Entry } from "./types";
type N = any;
const INK = "#1c1a17", GOLD = "#8a6a32", LINE = "#cdb98f";
const root = (...p: string[]) => path.join(/*turbopackIgnore: true*/ process.cwd(), ...p);

async function render(content: N[], title: string, landscape = false): Promise<Buffer> {
  const pdfmake: any = (await import("pdfmake")).default;
  const f = (n: string) => root("assets/fonts", n);
  pdfmake.setFonts({
    Serif: { normal: f("NotoSerif-400.ttf"), bold: f("NotoSerif-700.ttf"), italics: f("NotoSerif-400.ttf"), bolditalics: f("NotoSerif-700.ttf") },
    Sans: { normal: f("NotoSans-400.ttf"), bold: f("NotoSans-700.ttf"), italics: f("NotoSans-400.ttf"), bolditalics: f("NotoSans-700.ttf") },
  });
  pdfmake.setUrlAccessPolicy(() => false);
  pdfmake.setLocalAccessPolicy((p: string) => path.resolve(p).startsWith(root("assets")) || path.resolve(p).startsWith(root("public")));
  return pdfmake.createPdf({
    info: { title, author: "Жады сандығы" }, pageSize: "A4", pageOrientation: landscape ? "landscape" : "portrait", pageMargins: [48, 58, 48, 52],
    header: { margin: [48, 24, 48, 0], columns: [{ text: "ЖАДЫ САНДЫҒЫ", font: "Serif", bold: true, fontSize: 9, color: GOLD }, { text: "«Ай мен Айша» · " + project.primary.pages, alignment: "right", fontSize: 8, color: "#77705f" }] },
    footer: (p: number, n: number) => ({ text: `${p} / ${n}`, alignment: "center", fontSize: 8, color: "#77705f", margin: [0, 14, 0, 0] }),
    defaultStyle: { font: "Sans", fontSize: 10.5, lineHeight: 1.3, color: INK },
    styles: { h1: { font: "Serif", bold: true, fontSize: 20, margin: [0, 0, 0, 6] }, h2: { font: "Serif", bold: true, fontSize: 14, margin: [0, 14, 0, 6] }, sm: { fontSize: 8.5, color: "#6b6455" }, th: { bold: true, fontSize: 9, fillColor: "#f3ead6" } },
    content,
  }).getBuffer();
}
const layout = { hLineColor: () => LINE, vLineColor: () => LINE, hLineWidth: () => 0.6, vLineWidth: () => 0.6, paddingTop: () => 5, paddingBottom: () => 5, paddingLeft: () => 7, paddingRight: () => 7 };
const table = (widths: any[], body: N[][], extra = {}) => ({ table: { widths, body, headerRows: 1, dontBreakRows: true, ...extra }, layout });
const th = (t: string) => ({ text: t, style: "th" });
const lines = (n: number) => ({ stack: Array.from({ length: n }, () => ({ canvas: [{ type: "line", x1: 0, y1: 18, x2: 499, y2: 18, lineWidth: 0.5, lineColor: "#b9b09c" }], margin: [0, 0, 0, 4] })) });
const tick = (w: number) => ({ canvas: [{ type: "rect", x: w / 2 - 6, y: 2, w: 11, h: 11, lineWidth: 0.8, lineColor: "#6b6455" }] });
const or = (v: unknown) => (typeof v === "string" && v.trim() ? v : { text: "Жауап енгізілмеген", color: "#9a937f" });

const passport = (a: Artifact): N[] => [
  { text: "Ғылыми паспорт", style: "sm" }, { text: a.name, style: "h1" },
  { image: root("public/img/pdf", a.slug + ".jpg"), fit: [300, 190], alignment: "center", margin: [0, 4, 0, 2] },
  { text: "Көркем реконструкция", style: "sm", alignment: "center", margin: [0, 0, 0, 10] },
  table([112, "*", 96], [[th("Өлшем"), th("Мазмұны"), th("Дәлел түрі")], ["Мәтіндік локатор", a.locator, ""], ...FIELDS.map((f) => [{ text: f.title, bold: true }, a.passport[f.key], { text: KIND_LABEL[f.kind], fontSize: 8.5, color: f.kind === "interpretation" ? "#8a3b1e" : f.kind === "fact" ? "#234d6e" : "#6b6455" }])]),
  { text: "Мәтіндік факт – шығармада баяндалған оқиға. Ғылыми интерпретация – зерттеушінің сол оқиға туралы дәлелді әдеби тұжырымы.", style: "sm", margin: [0, 8, 0, 0] },
];
const get = (es: Entry[], k: string, r: string) => es.find((e) => e.kind === k && e.ref === r)?.data;
const report = (a: Artifact, es: Entry[]): N[] =>
  stages.flatMap((s) => {
    const d = get(es, "stage", `${a.slug}:${s.n}`);
    return [{ unbreakable: true, stack: [{ text: `${s.n}. ${s.title}`, style: "h2" }, { text: s.question, style: "sm", margin: [0, 0, 0, 4] }, { text: or(d?.text) }, ...(d?.evidence ? [{ text: `Мәтіндік дәлел: ${d.evidence}${d.page ? ` (${d.page}-бет)` : ""}`, color: "#234d6e", margin: [0, 4, 0, 0] }] : [])] }];
  });
const who = (code: string | null) => ({ text: `${code ? `Қатысушы коды: ${code}` : "Қонақ зерттеуші"} · ${new Date().toLocaleDateString("ru-RU", { timeZone: "Asia/Almaty" })}`, style: "sm", margin: [0, 0, 0, 8] });
const brk = (c: N[]): N[] => [{ ...c[0], pageBreak: "before" }, ...c.slice(1)];

export async function buildPdf(slug: string[]): Promise<{ buf: Buffer; name: string }> {
  const [kind, id] = slug; const arts = artifacts();
  const find = () => { const a = arts.find((x) => x.slug === id); if (!a) throw new HttpError(404, "Жәдігер табылмады."); return a; };
  const mine = async () => { const w = await workspace(); if (!w) throw new HttpError(404, "Сақталған жауап жоқ."); return { w, es: entriesOf(w.id) }; };
  if (kind === "passport") { const a = find(); return { buf: await render(passport(a), a.name), name: `pasport-${a.slug}` }; }
  if (kind === "report") {
    const a = find(); const { w, es } = await mine();
    if (!stages.every((s) => get(es, "stage", `${a.slug}:${s.n}`)?.text?.trim())) throw new HttpError(409, "Есеп бес кезең толық аяқталғанда қалыптасады.");
    return { buf: await render([{ text: "Шағын зерттеу есебі", style: "sm" }, { text: `${a.name}: заттың көркемдік өмірбаяны`, style: "h1" }, who(w.code), ...report(a, es), { text: "Есепке зерттеушінің өзі енгізген жауаптары ғана орналастырылды.", style: "sm", margin: [0, 16, 0, 0] }], a.name), name: `esep-${a.slug}` };
  }
  if (kind === "conclusion") {
    const { w, es } = await mine(); const c: N[] = [{ text: "Ғылыми қорытынды", style: "h1" }, who(w.code)];
    for (const a of arts) if (stages.some((s) => get(es, "stage", `${a.slug}:${s.n}`)?.text)) c.push({ text: a.name, style: "h2", fontSize: 16 }, ...report(a, es));
    const nm = (s: string) => arts.find((a) => a.slug === s)!.name;
    const ds = PAIRS.map(([a, b]) => ({ a, b, d: get(es, "dialog", pairRef(a, b)) })).filter((x) => x.d?.conclusion);
    if (ds.length) c.push({ text: "Заттар диалогі", style: "h2", fontSize: 16 }, ...ds.map((x) => ({ stack: [{ text: `${nm(x.a)} – ${nm(x.b)}`, bold: true }, { text: x.d!.conclusion }], margin: [0, 0, 0, 8] })));
    const iv = get(es, "lab", "IV"); if (iv) c.push({ text: "Көркемдік құпия", style: "h2" }, { text: iv.text });
    const notes = es.filter((e) => e.kind === "note"); if (notes.length) c.push({ text: "Зерттеу дәптері", style: "h2" }, ...notes.map((n) => ({ stack: [{ text: n.data.title || "Жазба", bold: true }, { text: n.data.text }], margin: [0, 0, 0, 8] })));
    if (c.length === 2) throw new HttpError(409, "Қорытынды жасау үшін алдымен зерттеу жауаптарын сақтаңыз.");
    return { buf: await render(c, "Ғылыми қорытынды"), name: "qorytyndy" };
  }
  // ---- төмендегілер тек мұғалімге
  await requireTeacher();
  if (kind === "package") {
    const st = stations();
    const cmp = (x: Artifact, y: Artifact): N => ({ unbreakable: true, stack: [{ text: `${x.name} – ${y.name}`, bold: true, margin: [0, 10, 0, 4] }, table([92, "*", "*"], [[th("Өлшем"), th(x.name), th(y.name)], ...stages.map((s) => [s.title, x.passport[s.key], y.passport[s.key]])])] });
    const c: N[] = [
      { text: "Статикалық оқу пакеті", style: "h1" }, { text: "Бақылау тобына арналған баспа нұсқа", style: "sm" },
      { text: project.topic, margin: [0, 10, 0, 6] }, { text: project.question, font: "Serif", bold: true, fontSize: 13, margin: [0, 6, 0, 10] },
      { ol: ["Төрт ғылыми паспорт", "Бес кезеңдік талдау үлгісі", "Алты жұптық салыстыру кестесі", "Бес әдеби зертхана тапсырмасы"] },
      { text: "Мазмұны интерактивті мұражаймен бірдей. Диагностика бұл пакетке кірмейді: ол бөлек, мұражай мен пакет жабық кезде өткізіледі.", style: "sm", margin: [0, 10, 0, 0] },
      ...arts.flatMap((a) => brk(passport(a))),
      ...brk([{ text: "«Заттың көркемдік өмірбаяны»: бес кезеңдік модель", style: "h1" }, { text: "Таңдаған жәдігерім: ______________________________", margin: [0, 4, 0, 4] }, ...stages.map((s) => ({ unbreakable: true, stack: [{ text: `${s.n}. ${s.action}`, style: "h2" }, { text: s.question }, lines(4), { text: "Мәтіндік дәлел, бет: ", style: "sm", margin: [0, 6, 0, 0] }] }))]),
      ...brk([{ text: "Салыстыру кестелері", style: "h1" }, ...PAIRS.map(([a, b]) => cmp(arts.find((x) => x.slug === a)!, arts.find((x) => x.slug === b)!))]),
      ...brk([{ text: "Әдеби зертхана", style: "h1" }, { text: "Жаттығу тапсырмалары. Диагностика балына қосылмайды.", style: "sm" }]),
      ...st.map((s) => ({ stack: [{ text: `${s.id}. ${s.title}`, style: "h2" }, { text: s.task, margin: [0, 0, 0, 6] },
        s.id === "I" ? table([110, "*", "*", 36], [[th("Жәдігер"), th("Кейінгі өзгерісі"), th("Мәтіндік дәлел"), th("Бет")], ...arts.map((a) => [a.name, "\n\n\n", "", ""])])
        : s.id === "II" ? table(["*", "*"], [[th("Ортақ белгілері"), th("Айырмашылығы")], ["\n\n\n\n\n", ""]])
        : s.cards ? table(["*", 46, 90], [[th("Тұжырым"), th("Факт"), th("Интерпретация")], ...s.cards.map((k) => [k.text, tick(46), tick(90)])])
        : s.id === "V" ? { text: "Жауабыңды «Бес кезеңдік модель» парағына жаз." } : lines(7)] })),
    ];
    return { buf: await render(c, "Статикалық оқу пакеті"), name: "oqu-paketi" };
  }
  if (kind === "diagnostic" || kind === "keys") {
    const v = id === "a" || id === "b" ? id : null; if (!v) throw new HttpError(404, "Нұсқа табылмады.");
    const d = diagnostics(), t = d[v]; if (!t.length) throw new HttpError(409, "Бұл нұсқаның тапсырмалары әлі енгізілмеген. Қосымша Б мәтінін «Диагностика» бөліміне енгізіңіз.");
    const L = v === "a" ? "А" : "Б";
    const c: N[] = kind === "keys"
      ? [{ text: `Жауап кілттері: ${L} нұсқасы`, style: "h1" }, { text: "Тек мұғалімге арналған", style: "sm", margin: [0, 0, 0, 8] }, table([20, "*", "*", 90], [[th("№"), th("Тапсырма"), th("Кілт / критерий"), th("Дағды")], ...t.map((x, i) => [String(i + 1), x.text, x.key || "—", skills[x.skill]])])]
      : [{ text: `Диагностикалық жұмыс: ${L} нұсқасы`, style: "h1" }, { text: "Қатысушы коды: __________     Өлшеу: [   ] бастапқы   [   ] қорытынды     Күні: ______________", margin: [0, 4, 0, 10] }, ...(d.instructions ? [{ text: d.instructions, margin: [0, 0, 0, 8] }] : []), ...t.map((x, i) => ({ unbreakable: true, stack: [{ text: `${i + 1}. ${x.text}`, margin: [0, 8, 0, 0] }, { text: `${skills[x.skill]} · 0–2 балл`, style: "sm" }, lines(5)] }))];
    return { buf: await render(c, `Диагностика ${L}`), name: `${kind === "keys" ? "kilt" : "diagnostika"}-${v}` };
  }
  if (kind === "cards" || kind === "protocols") {
    const s = getSession(Number(id)), ps = participantsOf(s.id); const demo = s.is_demo ? [{ text: "ҮЛГІЛІК ДЕРЕКТЕР", bold: true, color: "#a3271b", margin: [0, 0, 0, 6] }] : [];
    if (kind === "cards") {
      const cell = (p?: (typeof ps)[number]) => p ? { stack: [{ text: s.name, style: "sm" }, { text: p.code, font: "Serif", bold: true, fontSize: 24 }, { text: ["Кіру кілті: ", { text: p.key, bold: true, fontSize: 13 }] }, { text: "Сайтта: «Зерттеуші кабинеті» бөлімі, «Кодпен кіру»", style: "sm", margin: [0, 4, 0, 0] }], margin: [6, 6, 6, 6] } : "";
      const e = ps.filter((p) => p.grp === "experiment"); const rows: N[][] = []; for (let i = 0; i < e.length; i += 2) rows.push([cell(e[i]), cell(e[i + 1])]);
      if (!rows.length) throw new HttpError(409, "Эксперименттік топта қатысушы жоқ.");
      return { buf: await render([...demo, { text: "Кіру карточкалары", style: "h1" }, { text: "Эксперименттік топқа. Қиып алып, әр оқушыға өз карточкасын беріңіз.", style: "sm", margin: [0, 0, 0, 8] }, { table: { widths: ["*", "*"], body: rows, dontBreakRows: true }, layout }], "Карточкалар"), name: `kartochka-${s.id}` };
    }
    const r = analyse(ps); const g = (x: number | null) => (x === null ? "Дерек жоқ" : String(x));
    const c: N[] = [...demo, { text: `Тәжірибе хаттамасы: ${s.name}`, style: "h1" },
      table(["*", 90, 90], [[th("Көрсеткіш"), th("Бақылау"), th("Эксперимент")], ["Тізімдегі қатысушы", r.control.planned, r.experiment.planned], ["Балы енгізілген қатысушы", r.control.actual, r.experiment.actual], ["Екі өлшеуді де аяқтаған", r.control.completed, r.experiment.completed], ["Бастапқы орташа балл", fmt(r.control.pre), fmt(r.experiment.pre)], ["Қорытынды орташа балл", fmt(r.control.post), fmt(r.experiment.post)], ["Орташа жеке өсім", fmt(r.control.gain, true), fmt(r.experiment.gain, true)]]),
      { text: `Өсімдер айырмасы (эксперимент − бақылау): ${fmt(r.difference, true)}`, bold: true, margin: [0, 8, 0, 2] }, { text: "Орташа мәндер екі өлшеуі де толық қатысушылар бойынша есептелді.", style: "sm" },
      { text: "Жеке хаттамалар", style: "h2" },
      table([32, 66, ...Array(12).fill("*"), 40], [[th("Код"), th("Топ"), ...["Б", "Қ"].flatMap((l) => [...[1, 2, 3, 4, 5].map((i) => th(l + i)), th(l + "Ж")]), th("Өсім")], ...ps.map((p) => [p.code, p.grp === "control" ? "Бақылау" : "Эксперимент", ...p.pre.map((x) => (x === null ? "–" : x)), { text: g(total(p.pre)).replace("Дерек жоқ", "д/ж"), bold: true }, ...p.post.map((x) => (x === null ? "–" : x)), { text: g(total(p.post)).replace("Дерек жоқ", "д/ж"), bold: true }, gain(p) === null ? "д/ж" : fmt(gain(p), true)].map((x: N) => (typeof x === "object" ? { ...x, fontSize: 8.5 } : { text: String(x), fontSize: 8.5 })))]),
      { text: `Б – бастапқы, Қ – қорытынды өлшеу, Ж – жалпы балл; д/ж – дерек жоқ. Дағдылар: ${skills.map((k, i) => `${i + 1} – ${k}`).join("; ")}.`, style: "sm", margin: [0, 6, 0, 0] }];
    return { buf: await render(c, "Хаттама", true), name: `hattama-${s.id}` };
  }
  throw new HttpError(404, "Құжат табылмады.");
}
