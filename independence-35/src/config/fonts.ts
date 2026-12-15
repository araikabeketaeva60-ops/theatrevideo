import {continueRender, delayRender, staticFile} from 'remotion';

// Self-hosted Google Fonts (via @fontsource) with full Kazakh Cyrillic coverage.
// Kazakh letters Ә Ғ Қ Ң Ө Ү Һ live in the cyrillic-ext subset, Ұ І in cyrillic — both are loaded.
const RANGES: Record<string, string> = {
  latin:
    'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',
  'cyrillic-ext': 'U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F',
};

const FAMILIES: Array<[string, string, number[]]> = [
  ['Cormorant Garamond', 'cormorant-garamond', [300, 500, 600, 700]],
  ['Montserrat', 'montserrat', [300, 500, 600, 700]],
];

let started = false;

export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading Kazakh-capable fonts');
  const loads: Promise<FontFace>[] = [];
  for (const [family, slug, weights] of FAMILIES) {
    for (const w of weights) {
      for (const sub of Object.keys(RANGES)) {
        const face = new FontFace(family, `url(${staticFile(`fonts/${slug}-${sub}-${w}-normal.woff2`)}) format('woff2')`, {
          weight: String(w),
          style: 'normal',
          unicodeRange: RANGES[sub],
        });
        document.fonts.add(face);
        loads.push(face.load());
      }
    }
  }
  Promise.all(loads)
    .then(() => document.fonts.ready)
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error('Font loading failed', e);
      continueRender(handle);
    });
};
