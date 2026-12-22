import {continueRender, delayRender, staticFile} from 'remotion';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const EXT = 'U+0460-048F,U+0492-04AF,U+04B2-052F';
const LAT = 'U+0000-00FF,U+2000-206F,U+2212';
const list: [string, string, string, string][] = [
  ['Mont', 'montserrat-cyrillic-wght-normal', CYR, 'normal'],
  ['Mont', 'montserrat-cyrillic-ext-wght-normal', EXT, 'normal'],
  ['Mont', 'montserrat-latin-wght-normal', LAT, 'normal'],
  ['LoraI', 'lora-cyrillic-wght-italic', CYR, 'normal'],
  ['LoraI', 'lora-cyrillic-ext-wght-italic', EXT, 'normal'],
  ['LoraI', 'lora-latin-wght-italic', LAT, 'normal'],
  ['Unb', 'unbounded-latin-wght-normal', LAT, 'normal'],
];
const h = delayRender('fonts');
Promise.all(
  list.map(async ([fam, file, range]) => {
    const f = new FontFace(fam, `url(${staticFile(`fonts/${file}.woff2`)})`, {weight: '100 900', unicodeRange: range});
    await f.load();
    document.fonts.add(f);
  }),
).then(() => continueRender(h));
