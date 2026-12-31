import {Easing, getStaticFiles, interpolate, staticFile} from 'remotion';

export const color = {
  navy: '#101C30',
  gold: '#D6B57A',
  ivory: '#F8F5EF',
  white: '#FFFFFF',
  graphite: '#262B35',
};

/** Instagram интерфейсі жаппайтын аймақ */
export const safe = {top: 235, bottom: 380, side: 60};

/** Субтитр мен мәтіннің ортақ кіріс анимациясы: 0.98→1, 12px→0, 8 кадр ≈ 267 мс */
export const ease = Easing.out(Easing.cubic);
export const inOut = Easing.bezier(0.65, 0, 0.2, 1);
export const ramp = (f: number, from: number, dur = 8, e = ease) =>
  interpolate(f, [from, from + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const enter = (p: number, y = 12) => ({
  opacity: p,
  transform: `translateY(${(1 - p) * y}px) scale(${0.98 + 0.02 * p})`,
});

/**
 * Outfit Qazaq: файлдарды public/fonts/outfit-qazaq/ ішіне салсаңыз, автоматты қолданылады.
 * Файл жоқ болса, уақытша Montserrat (OFL) жүктеледі және консольге ескерту шығады.
 */
const WEIGHTS: [RegExp, string][] = [
  [/semi-?bold/i, '600'], [/extra-?bold/i, '800'], [/black/i, '900'], [/bold/i, '700'],
  [/medium/i, '500'], [/light/i, '300'], [/regular/i, '400'],
];
const outfit = getStaticFiles().filter((f) => /^fonts\/outfit-qazaq\/.+\.(ttf|otf|woff2?)$/i.test(f.name));
export const usingOutfit = outfit.length > 0;
export const fontFamily = usingOutfit ? 'Outfit Qazaq' : 'Montserrat Fallback';
const KZ = 'ӘәҒғҚқҢңӨөҰұҮүҺһІі';

const faces: FontFace[] = usingOutfit
  ? outfit.map((f) => new FontFace(fontFamily, `url("${f.src}")`, {weight: WEIGHTS.find(([re]) => re.test(f.name))?.[1] ?? '100 900'}))
  : ([
      ['latin', 'U+0000-00FF,U+2000-206F'],
      ['cyrillic', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'],
      ['cyrillic-ext', 'U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F'],
    ] as const).map(([n, unicodeRange]) =>
      new FontFace(fontFamily, `url("${staticFile(`fonts/fallback/montserrat-${n}-wght-normal.woff2`)}") format("woff2")`, {weight: '100 900', unicodeRange}));

export const loadFonts = async () => {
  if (!usingOutfit) console.warn('Outfit Qazaq табылмады: уақытша Montserrat қолданылды. public/fonts/outfit-qazaq/ қараңыз.');
  await Promise.all(faces.map(async (f) => document.fonts.add(await f.load())));
  await document.fonts.ready;
  if (!document.fonts.check(`700 40px "${fontFamily}"`, KZ)) throw new Error('Қазақ әріптері бар шрифт жүктелмеді');
};
