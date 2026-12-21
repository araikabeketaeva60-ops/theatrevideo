import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import {continueRender, delayRender} from 'remotion';

export const C = {
  navy: '#101C30',
  navyDeep: '#08101E',
  gold: '#D6B57A',
  goldLight: '#F1DDAE',
  goldDark: '#8E6E3A',
  snow: '#FFFFFF',
  ice: '#DCECF8',
  beige: '#F5F0E8',
};

export const GOLD_GRADIENT =
  'linear-gradient(170deg, #FFF3D1 0%, #F1DDAE 22%, #D6B57A 48%, #A9844A 70%, #E9CF97 88%, #FFF1CC 100%)';

export const F = {
  sans: "'Montserrat', 'Noto Color Emoji', sans-serif",
  serif: "'Cormorant Garamond', serif",
  mono: "'JetBrains Mono', monospace",
};

// Make sure every Kazakh glyph subset is loaded before any frame is captured.
const KZ = 'ӘәҒғҚқҢңӨөҰұҮүҺһІі«»—…АБВабв Veo';
const handle = delayRender('fonts');
Promise.all(
  [
    '500 40px Montserrat', '700 40px Montserrat', '800 40px Montserrat', '900 40px Montserrat',
    '500 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', '700 40px "Cormorant Garamond"',
    'italic 500 40px "Cormorant Garamond"', 'italic 600 40px "Cormorant Garamond"',
    '400 40px "JetBrains Mono"', '700 40px "JetBrains Mono"',
  ].map((f) => document.fonts.load(f, KZ)),
)
  .then(() => document.fonts.ready)
  .then(() => continueRender(handle))
  .catch(() => continueRender(handle));
