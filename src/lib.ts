import '@fontsource-variable/montserrat';
import '@fontsource-variable/inter';
import {continueRender, delayRender, Easing, interpolate, spring} from 'remotion';
import data from './cuts.json';

export const FPS = data.fps;
export const f = (s: number) => Math.round(s * FPS);
let acc = 0;
/** Сегменты исходника и их место на итоговом таймлайне (секунды). */
export const SEGMENTS = data.cuts.map(([a, b]) => {const s = {a, b, at: acc}; acc += b - a; return s;});
export const TOTAL = f(acc);
/** Время исходника -> время ролика. Весь тайминг графики привязан к реальной речи. */
export const out = (src: number) => {
  const s = [...SEGMENTS].reverse().find((x) => src >= x.a) ?? SEGMENTS[0];
  return s.at + Math.min(Math.max(src, s.a), s.b) - s.a;
};

export const C = {navy: '#101C30', navy2: '#1A2B48', deep: '#0A1220', gold: '#D6B57A', gold2: '#F3DDAE', milk: '#F8F4EA', green: '#43D193', blue: '#5AA2FF', red: '#FF4B4E'};
export const HEAD = "'Montserrat Variable', sans-serif";
export const UI = "'Inter Variable', sans-serif";

/** Ключевые моменты ролика. */
export const T = {
  qate: out(2.12), second: out(4.38), toAll: out(5.16), one: out(5.66),
  student1: out(8.2), student2: out(10.48), question: out(11.55), questionEnd: 9.95,
  chat: 9.8, type: 10.0, send: 11.5, uch: out(16.82), dengey: out(17.28), bol: out(17.95), phrase: out(16.5), phraseEnd: 13.72,
  cards: 14.15, c1: out(19.4), c2: out(21.14), c3: out(23.16), goal: out(26.68), goalEnd: 24.0,
  warn: out(29.58), qateles: out(30.16), part3: out(31.52), cta: out(34.88), press: out(36.45),
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** Прогресс 0..1 между секундами a и b. */
export const prog = (frame: number, a: number, b: number, easing = Easing.bezier(0.22, 1, 0.36, 1)) => interpolate(frame, [f(a), Math.max(f(b), f(a) + 1)], [0, 1], {...clamp, easing});
/** Пружина, стартующая в секунду at. */
export const spr = (frame: number, at: number, damping = 14, stiffness = 150, mass = 0.8) => spring({frame: frame - f(at), fps: FPS, config: {damping, stiffness, mass}});
export const mix = (p: number, a: number, b: number) => a + (b - a) * p;

if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  const s = 'АЯаяӘәҒғҚқҢңӨөҰұҮүҺһІіABCabc0123«»—✓';
  Promise.all([500, 600, 700, 800, 900].flatMap((w) => [document.fonts.load(`${w} 40px 'Montserrat Variable'`, s), document.fonts.load(`${w} 40px 'Inter Variable'`, s)])).then(() => continueRender(h));
}
