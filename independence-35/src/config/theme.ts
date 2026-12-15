export const COLORS = {
  deepBlack: '#080C14',
  royalBlue: '#073B70',
  turquoise: '#00A9C7',
  gold: '#D4AF37',
  warmGold: '#F4D78B',
  ivory: '#F5F3EB',
} as const;

export const FONTS = {
  serif: "'Cormorant Garamond', 'DejaVu Serif', serif",
  sans: "'Montserrat', 'DejaVu Sans', sans-serif",
} as const;

export const GOLD_GRADIENT =
  'linear-gradient(180deg, #FFF8DE 0%, #F4D78B 20%, #E2BF58 38%, #D4AF37 48%, #8F6A1C 60%, #C99B33 72%, #F4D78B 86%, #FFF3C9 100%)';

export const VIDEO = {width: 1080, height: 1920, fps: 30, durationInFrames: 2700} as const;
// Preprocessed source frame size (tools/preprocess.sh): 1080 x 1974
export const SOURCE = {width: 1080, height: 1974} as const;
