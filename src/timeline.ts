import edit from './edit.json';

export const FPS = edit.fps;
export type Segment = {src: number; out: number; len: number};

let acc = 0;
export const SEGMENTS: Segment[] = edit.segments.map(([a, b]) => {
  const s = {src: a, out: acc, len: b - a};
  acc += b - a;
  return s;
});
export const DURATION = acc;

/** Время исходника (сек) -> кадр готового ролика. */
export const at = (srcSec: number): number => {
  const f = srcSec * FPS;
  for (const s of SEGMENTS) {
    if (f < s.src) return s.out;
    if (f < s.src + s.len) return Math.round(s.out + f - s.src);
  }
  return DURATION;
};

const S = SEGMENTS;
/** Границы планов. Все привязаны к реальным словам исходника. */
export const T = {
  hookFace: at(2.04), // «қол көтерді ме?»
  rest: S[1].out, // «Ал қалғаны ше?»
  silence: S[2].out, // «Бәлкім, олар да біледі»
  fear: S[3].out, // «бірақ қателесуден қорқады»
  fearWord: at(7.84),
  ask: S[4].out, // «Сұрақ қойыңыз да»
  timer: S[5].out, // «он секунд...»
  think: S[6].out, // «Ойлансын»
  then: S[7].out, // «Сосын»
  pair: at(15.0), // «отыз секунд...»
  turn: S[8].out, // «Енді»
  question: at(18.76), // «Жұбың не деді?»
  flip: at(20.1), // «деп сұраңыз»
  forThem: S[9].out + 5, // L-cut: чашка ещё в кадре на первом слоге
  transform: at(24.42), // «жұбының ойын айту...»
  brand: S[10].out, // «Мен Арай»
  method: S[11].out, // «Мен мұнда сабақта...»
  save: S[12].out, // «Жоғалтып алмас үшін»
  point: at(37.98), // жест рукой «парақшаға»
  cta: at(38.95), // «…кетіңіз» — семь чашек
};
/** Моменты касания стола при перевороте чашек (4/7 … 7/7). */
export const FLIP_LEN = 19;
export const LAND4 = T.flip + 21;
export const LANDS = [T.transform + 25, T.transform + 45, T.transform + 65];
export const ALL_UP = LANDS[2] + 6;

/** Дословные субтитры (время исходника). key — фразу заменяет крупная типографика. */
export type Sub = {a: number; b: number; t: string; hl?: string; key?: boolean};
export const SUBS: Sub[] = [
  {a: 0.9, b: 2.04, t: 'Тағы да сол үш оқушы', key: true},
  {a: 2.04, b: 2.8, t: 'қол көтерді ме?', hl: 'қол'},
  {a: 3.24, b: 4.56, t: 'Ал қалғаны ше?', key: true},
  {a: 5.32, b: 6.53, t: 'Бәлкім, олар да біледі,', key: true},
  {a: 6.85, b: 8.52, t: 'бірақ қателесуден қорқады.', key: true},
  {a: 8.98, b: 10.16, t: 'Сұрақ қойыңыз да,', hl: 'Сұрақ'},
  {a: 10.48, b: 11.2, t: 'он секунд', key: true},
  {a: 11.2, b: 12.69, t: 'ешкімнен жауап алмаңыз.', hl: 'алмаңыз.'},
  {a: 13.24, b: 14.02, t: 'Ойлансын.', key: true},
  {a: 14.48, b: 15.0, t: 'Сосын', },
  {a: 15.0, b: 16.24, t: 'отыз секунд', key: true},
  {a: 16.24, b: 17.26, t: 'жұбына айтып берсін.', hl: 'жұбына'},
  {a: 17.98, b: 18.74, t: 'Енді'},
  {a: 18.76, b: 20.08, t: '«Жұбың не деді?»', key: true},
  {a: 20.1, b: 20.89, t: 'деп сұраңыз.'},
  {a: 22.05, b: 23.0, t: 'Олар үшін'},
  {a: 23.0, b: 24.4, t: 'өз жауабын емес,', hl: 'өз'},
  {a: 24.44, b: 25.86, t: 'жұбының ойын айту', key: true},
  {a: 25.86, b: 27.22, t: 'әлдеқайда жеңіл.', key: true},
  {a: 27.81, b: 29.2, t: 'Мен Арай,', key: true},
  {a: 29.3, b: 30.88, t: 'қазақ тілі мен әдебиеті', hl: 'қазақ'},
  {a: 30.88, b: 32.09, t: 'пәнінің мұғалімімін.', hl: 'мұғалімімін.'},
  {a: 32.45, b: 33.92, t: 'Мен мұнда сабақта бірден', key: true},
  {a: 33.92, b: 35.05, t: 'қолдануға болатын', key: true},
  {a: 35.3, b: 36.32, t: 'тәсілдер саламын.', key: true},
  {a: 36.58, b: 37.85, t: 'Жоғалтып алмас үшін', hl: 'Жоғалтып'},
  {a: 37.9, b: 38.58, t: 'парақшаға', key: true},
  {a: 38.62, b: 39.95, t: 'жазылып кетіңіз.', key: true},
];
