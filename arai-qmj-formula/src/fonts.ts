import {continueRender, delayRender} from 'remotion';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/noto-sans/600.css';

const KZ = 'ӘәҒғҚқҢңӨөҰұҮүІіҺһ ABC 0123456789 «»—';
let started = false;
export const ensureFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const h = delayRender('Loading Montserrat + Noto Sans (Kazakh glyphs)');
  Promise.all(
    ['600 40px Montserrat', '700 40px Montserrat', '800 40px Montserrat', '600 40px "Noto Sans"'].map((f) =>
      document.fonts.load(f, KZ),
    ),
  )
    .then(() => document.fonts.ready)
    .then(() => continueRender(h))
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
};
