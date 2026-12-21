// Montserrat (display / captions) and Inter (ChatGPT UI). Both cover the full Kazakh
// alphabet (Ә Ғ Қ Ң Ө Ұ Ү І Һ) through their cyrillic + cyrillic-ext subsets.
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import {continueRender, delayRender} from 'remotion';

const SAMPLE = 'ӘәҒғҚқҢңӨөҰұҮүІіҺһ Aa 7';
const handle = delayRender('Loading fonts');
Promise.all(
  [
    '700 40px Montserrat',
    '800 40px Montserrat',
    '900 40px Montserrat',
    '400 40px Inter',
    '500 40px Inter',
    '600 40px Inter',
    '700 40px Inter',
  ].map((font) => document.fonts.load(font, SAMPLE)),
)
  .then(() => document.fonts.ready)
  .then(() => continueRender(handle))
  .catch((e) => {
    console.error(e);
    continueRender(handle);
  });
