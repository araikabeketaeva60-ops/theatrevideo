// Global frame map (30 fps, 960 frames = 32 s)
export const T = {
  hook: {from: 0, dur: 62},
  book: {from: 58, dur: 128},
  prompt: {from: 180, dur: 192},
  veo: {from: 360, dur: 240},
  classroom: {from: 600, dur: 212},
  cta: {from: 808, dur: 152},
  total: 960,
};

// Book scene (local frames)
export const BOOK = {
  coverOpen: [14, 40] as const,
  flips: [40, 49, 58] as const,
  flipDur: 16,
  write: [70, 96] as const,
  highlight: 92,
  zoom: [78, 116] as const,
  dissolve: [112, 128] as const,
};

// Prompt scene (local frames)
export const PROMPT = {
  uiIn: 8,
  typeStart: 16,
  typeDur: 108, // 3.6 s – matches keyboard_typing.wav
  click: 132,
  genEnd: 166,
  portal: 168,
};
