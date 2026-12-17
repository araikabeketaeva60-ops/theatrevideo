// ARAI — Creative Education & AI · brand system (strict palette)
export const C = {
  navy: '#101C30', // Midnight Navy
  gold: '#D6B57A', // Premium Gold
  ivory: '#F7F4ED', // Ivory White
  burgundy: '#702B40', // Burgundy Accent
} as const;

export const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export const F = {
  title: "'Montserrat', 'Noto Sans', sans-serif", // Bold 700
  sub: "'Montserrat', 'Noto Sans', sans-serif", // SemiBold 600
  number: "'Montserrat', 'Noto Sans', sans-serif", // ExtraBold 800
  caption: "'Noto Sans', sans-serif", // SemiBold 600
} as const;

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Instagram Reels safe area (top bar, bottom caption/buttons, right action rail)
export const SAFE = {top: 190, bottom: 1540, left: 60, right: 1000} as const;

// Layout rows
export const ROW = {
  progress: 196, // progress indicator (centre line)
  header: 262, // part header top
  subtitleBottom: 1512, // subtitles sit above this line
} as const;

// Media (replace files in /public to update)
export const MEDIA = {
  voiceover: 'audio/voiceover.wav',
  music: 'audio/music_bed.wav', // original synthesized bed — swap for a licensed track (same name)
  screen: 'assets/screen.mp4', // privacy-cropped screen recording (1412×974)
  logo: null as string | null, // e.g. 'assets/arai_logo.png' when the logo file is supplied
  hookB: {voiceover: null as string | null}, // e.g. 'audio/voiceover_hook_B.wav' for the A/B test
};

// Source recording geometry (cropped proxy space)
export const SRC_W = 1412;
export const SRC_H = 974;
export const CHAT_BG = '#F9F9F9';
