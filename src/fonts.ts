import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
import faces from './fontfaces.json';

// Fonts are bundled locally (public/fonts, see scripts/fetch_fonts.js) and
// include the Cyrillic-ext subset needed for Kazakh letters (ә ғ қ ң ө ұ ү һ і).
for (const f of faces) {
  loadFont({
    family: f.family,
    url: staticFile(`fonts/${f.file}`),
    weight: f.weight,
    style: f.style,
    unicodeRange: f.unicodeRange,
  });
}

export const serif = "'Cormorant Garamond', serif";
export const serifItalic = "'Cormorant Garamond', serif";
export const sans = "'Montserrat', sans-serif";
