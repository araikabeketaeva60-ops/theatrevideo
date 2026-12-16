import {continueRender, delayRender, staticFile} from 'remotion';

/** Noto Sans + Cormorant Garamond, all three subsets (latin / cyrillic / cyrillic-ext → Ә Ғ Қ Ң Ө Ұ Ү Һ І). */
const RANGES: Record<string, string> = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',
  'cyrillic-ext': 'U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F',
};

const faces: {family: string; file: string; weight: string}[] = [];
for (const subset of Object.keys(RANGES)) {
  for (const w of ['700', '800']) faces.push({family: 'KZ Sans', file: `noto-sans-${subset}-${w}-normal.woff2`, weight: w});
  for (const w of ['500', '600', '700']) faces.push({family: 'KZ Serif', file: `cormorant-garamond-${subset}-${w}-normal.woff2`, weight: w});
}

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('Loading Kazakh fonts');
  Promise.all(
    faces.map((f) => {
      const subset = Object.keys(RANGES).find((s) => f.file.includes(`-${s}-`) && !(s === 'cyrillic' && f.file.includes('cyrillic-ext')))!;
      const face = new FontFace(f.family, `url(${staticFile(`fonts/${f.file}`)}) format('woff2')`, {weight: f.weight, unicodeRange: RANGES[subset]});
      document.fonts.add(face);
      return face.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
