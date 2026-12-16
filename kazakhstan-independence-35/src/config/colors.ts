/** Brand palette for all graphics (film colour grade lives in scripts/grade_filters.sh). */
export const COLORS = {
  kzBlue: '#00AFCA',
  navy: '#101C30',
  gold: '#D6B57A',
  goldLight: '#F1DDB0',
  goldDeep: '#A8824A',
  white: '#F5F5F5',
};

export const GOLD_GRADIENT = `linear-gradient(180deg, ${COLORS.goldLight} 0%, ${COLORS.gold} 45%, ${COLORS.goldDeep} 100%)`;

export const FONTS = {
  sans: "'KZ Sans', 'Noto Sans', sans-serif", // Noto Sans 700/800 — full Kazakh Cyrillic
  serif: "'KZ Serif', 'Cormorant Garamond', serif", // Cormorant Garamond 500–700 — full Kazakh Cyrillic
};

/** Typography/animation tuning */
export const ANIM = {
  titleFadeIn: 0.55, // s
  titleFadeOut: 0.4,
  trackingFrom: 0.02, // em
  trackingTo: 0.14,
  riseFromPx: 26,
  letterStagger: 0.028, // s per letter
};
