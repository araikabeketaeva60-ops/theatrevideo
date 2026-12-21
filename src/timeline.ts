/** Frame map (30 fps). The score runs at 100 BPM: 1 beat = 18 f, 1 bar = 72 f,
 * bars start at frame 90 + 72·k, so every section boundary sits on a downbeat. */
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const BEAT = 18;
export const BAR = 72;
export const T = {
  hook: [0, 96],
  story: [90, 234],
  rehearsal: [234, 450],
  character: [450, 666],
  work: [666, 954],
  climax: [954, 1170],
  finale: [1170, 1350],
} as const;
export const TOTAL = 1350;

export const C = {
  bordo: '#350D1C',
  black: '#090709',
  gold: '#D6B57A',
  warm: '#F5EBDD',
  goldLight: '#F3DFAE',
  goldDeep: '#8A6A35',
};
