import edit from "./edit.json";
import words from "./words.json";

export const FPS = edit.fps;

export type Clip = {
  id: string; in: number; out: number; zoom: number[]; tense: number;
  pic?: number; punch?: number; start: number; dur: number;
};

let cursor = 0;
export const CLIPS: Clip[] = edit.clips.map((c) => {
  const clip = { ...c, start: cursor, dur: c.out - c.in } as Clip;
  cursor += clip.dur;
  return clip;
});
export const DURATION = cursor;
export const clip = (id: string) => CLIPS.find((c) => c.id === id)!;

/** source seconds -> timeline frame */
const toFrame = (sec: number) => {
  const f = sec * FPS;
  const c = CLIPS.find((k) => f >= k.in - 1 && f <= k.out + 1);
  if (!c) throw new Error(`Speech at ${sec}s was cut out`);
  return c.start + f - c.in;
};

export type Word = { text: string; from: number; to: number };
export const WORDS: Word[] = (words as [string, number, number][]).map(([text, a, b]) => ({
  text, from: toFrame(a), to: toFrame(b),
}));

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}]/gu, "");

export type Page = {
  kind: "caption" | "hero" | "thought" | "strike" | "main" | "comment";
  lines: string[]; gold?: string[]; size?: number;
  words: Word[][]; from: number; to: number;
};
type Def = Omit<Page, "words" | "from" | "to">;

/** Every spoken word appears exactly once and in order: the text is checked against the transcript. */
const DEFS: Def[] = [
  { kind: "hero", lines: ["Оқушы сұрақ қойды…"], size: 84 },
  { kind: "hero", lines: ["Ал сіз жауабын", "білмейсіз."], gold: ["білмейсіз."], size: 88 },
  { kind: "hero", lines: ["Не істейсіз?"], size: 112 },
  { kind: "caption", lines: ["Бүкіл сынып", "сізге қарап отыр"], gold: ["қарап", "отыр"] },
  { kind: "caption", lines: ["Алдымен ішіңізден"] },
  { kind: "thought", lines: ["«Білмеймін…", "ұят болып қалды!»"] },
  { kind: "thought", lines: ["«Балалар сезіп", "қалатын болды!»"] },
  { kind: "caption", lines: ["деп, ұялып,", "қызара бастайсыз"], gold: ["қызара"] },
  { kind: "caption", lines: ["Одан кейін сыныпқа"] },
  { kind: "hero", lines: ["«Бұл тақырыпты", "келесі сабақта", "өтеміз»"], gold: ["келесі", "сабақта"], size: 92 },
  { kind: "caption", lines: ["деп ақтала бастайсыз"], gold: ["ақтала"] },
  { kind: "hero", lines: ["Таныс па?"], size: 132 },
  { kind: "caption", lines: ["Ал оның орнына"] },
  { kind: "hero", lines: ["«Керемет сұрақ!"], gold: ["«Керемет", "сұрақ!"], size: 108 },
  { kind: "hero", lines: ["Бірақ нақты жауабын", "мен де білмей тұрмын."], gold: ["мен", "де"], size: 78 },
  { kind: "hero", lines: ["Келесі сабаққа", "екеуміз де"], gold: ["екеуміз", "де"], size: 92 },
  { kind: "hero", lines: ["осы сұрақтың жауабын", "іздеп тауып келейік»"], gold: ["іздеп", "тауып"], size: 78 },
  { kind: "caption", lines: ["– десеңізші."] },
  { kind: "caption", lines: ["Оқушының алдында"] },
  { kind: "strike", lines: ["ақталудың да,", "ұялып қызарудың да", "қажеті болмайды."], gold: ["қажеті", "болмайды."], size: 78 },
  { kind: "caption", lines: ["Оқушы да"] },
  { kind: "main", lines: ["«Білмеймін»", "деген сөздің", "ұят емес", "екенін"], gold: ["ұят", "емес"] },
  { kind: "caption", lines: ["түсінетін болады."], gold: ["түсінетін"] },
  { kind: "hero", lines: ["Ал сіз мұндай жағдайда", "не істейсіз?"], gold: ["не", "істейсіз?"], size: 78 },
  { kind: "caption", lines: ["Парақшаға тіркеліп,"] },
  { kind: "comment", lines: ["пікірге өз ойыңызды", "жазып кетіңіз"] },
];

let w = 0;
const built = DEFS.map((d) => {
  const ws = d.lines.map((l) =>
    l.split(" ").filter((t) => norm(t)).map(() => WORDS[w++])
  );
  const shown = d.lines.join(" ").split(" ").map(norm).filter(Boolean);
  ws.flat().forEach((x, i) => {
    if (x?.text !== shown[i]) throw new Error(`Caption "${shown[i]}" != speech "${x?.text}"`);
  });
  return { ...d, words: ws, from: Math.max(0, Math.round(ws[0][0].from) - 3) };
});
if (w !== WORDS.length) throw new Error("Some spoken words have no caption");

export const PAGES: Page[] = built.map((p, i) => {
  const last = p.words.flat().at(-1)!.to;
  const next = built[i + 1]?.from ?? DURATION;
  // hold through short gaps, clear the screen in real pauses so the face carries them
  const hold = ["hero", "main", "comment"].includes(p.kind) ? 30 : 14;
  return { ...p, to: i === built.length - 1 ? DURATION : Math.min(next, Math.round(last) + hold) };
});

/** Start frame of the n-th occurrence of a spoken word */
export const wordAt = (text: string, nth = 0) => {
  const hit = WORDS.filter((x) => x.text === text)[nth];
  if (!hit) throw new Error(`No word ${text}`);
  return Math.round(hit.from);
};
