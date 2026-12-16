/**
 * MASTER TIMELINE — every cut, title, music edit and sound cue lives here.
 * Times are in SECONDS on the film timeline (30 fps). Edit numbers, re-render.
 *
 * Footage = graded 60 fps proxies built by scripts/prepare_media.sh from the
 * untouched originals. playbackRate 0.5 on a 60 fps source = true slow motion
 * (each output frame is a real captured frame, no interpolation).
 */
import {FILM_PHRASES} from './voiceover';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_S = 38;
export const DURATION_FRAMES = Math.round(DURATION_S * FPS);

export const sec = (s: number) => Math.round(s * FPS);

export type Motion = {
  /** scale at shot start / end (digital push-in > 1 growing, pull-out shrinking) */
  scaleFrom: number;
  scaleTo: number;
  /** transform origin, 0..1 of frame */
  originX?: number;
  originY?: number;
  /** horizontal / vertical drift in % of frame width/height */
  xFrom?: number;
  xTo?: number;
  yFrom?: number;
  yTo?: number;
};

export type Shot = {
  id: string;
  scene: SceneId;
  file: string; // relative to public/
  source: string; // original camera file
  srcIn: number; // seconds into source
  rate: number; // 1 = real time, 0.5 = 60fps slow motion
  start: number; // film seconds (incl. dissolve overlap)
  end: number;
  fadeIn?: number; // cross-dissolve / fade-from-black length in seconds
  fadeFromBlack?: boolean;
  motion: Motion;
  transition: string;
  effects: string[];
  note: string;
};

export type SceneId =
  | 'Hook'
  | 'DifferentPeople'
  | 'DifferentDreams'
  | 'FlagReveal'
  | 'NextGeneration'
  | 'NationalPride'
  | 'MyKazakhstan'
  | 'GrandFinale';

export const SCENES: {id: SceneId; start: number; end: number}[] = [
  {id: 'Hook', start: 0, end: 3.1},
  {id: 'DifferentPeople', start: 3.1, end: 5.2},
  {id: 'DifferentDreams', start: 5.2, end: 10.45},
  {id: 'FlagReveal', start: 10.45, end: 14.05},
  {id: 'NextGeneration', start: 14.05, end: 22.62},
  {id: 'NationalPride', start: 22.62, end: 27.2},
  {id: 'MyKazakhstan', start: 27.2, end: 32.45},
  {id: 'GrandFinale', start: 32.45, end: DURATION_S},
];

const F = (n: string) => `footage/IMG_${n}.mp4`;

export const SHOTS: Shot[] = [
  // 01 HOOK — angel-eye headlights in the dark, slow motion, opening from black
  {id: 'S01', scene: 'Hook', file: F('0311'), source: 'IMG_0311.MOV', srcIn: 0.0, rate: 0.5, start: 0, end: 3.2, fadeIn: 0.9, fadeFromBlack: true,
    motion: {scaleFrom: 1.06, scaleTo: 1.17, originX: 0.3, originY: 0.45},
    transition: 'cinematic fade-in from black (0.3 s hold)', effects: ['60fps slow motion 50%', 'digital push-in', 'lens glow on headlights', 'film grain', 'vignette'],
    note: 'Silver BMW angel-eye headlights, night yard'},
  // 02 DIFFERENT PEOPLE — wide: cars gathered, flags, smoke
  {id: 'S02', scene: 'DifferentPeople', file: F('0310'), source: 'IMG_0310.MP4', srcIn: 6.1, rate: 1, start: 3.1, end: 5.25, fadeIn: 0.12,
    motion: {scaleFrom: 1.14, scaleTo: 1.18, xFrom: 2.5, xTo: -2.5, originY: 0.45},
    transition: 'soft cut (4-frame dissolve) on voice', effects: ['horizontal digital camera move', 'slow push-in'],
    note: 'Wide: cars lined up with flags, steam, street lights'},
  // 03 DIFFERENT DREAMS
  {id: 'S03', scene: 'DifferentDreams', file: F('0310'), source: 'IMG_0310.MP4', srcIn: 0.3, rate: 1, start: 5.2, end: 6.55,
    motion: {scaleFrom: 1.12, scaleTo: 1.04, originX: 0.3, originY: 0.55},
    transition: 'hard cut + whoosh', effects: ['digital pull-out'], note: 'Headlights and the green car with flag'},
  {id: 'S04', scene: 'DifferentDreams', file: F('0315'), source: 'IMG_0315.MP4', srcIn: 4.4, rate: 1, start: 6.55, end: 7.7,
    motion: {scaleFrom: 1.04, scaleTo: 1.11, originY: 0.55},
    transition: 'hard cut', effects: ['push-in'], note: 'Convoy with flags leaving the station'},
  {id: 'S05', scene: 'DifferentDreams', file: F('0315'), source: 'IMG_0315.MP4', srcIn: 8.15, rate: 1, start: 7.7, end: 9.1,
    motion: {scaleFrom: 1.1, scaleTo: 1.1, xFrom: 2, xTo: -2, originY: 0.6},
    transition: 'hard cut + whoosh', effects: ['horizontal digital move'], note: 'Car driving its own road, tail-light reflections on ice'},
  {id: 'S06', scene: 'DifferentDreams', file: F('0311'), source: 'IMG_0311.MOV', srcIn: 1.5, rate: 0.5, start: 9.1, end: 10.45,
    motion: {scaleFrom: 1.05, scaleTo: 1.1, originY: 0.5},
    transition: 'hard cut', effects: ['60fps slow motion 50%', 'riser builds'], note: 'Camera pan toward the flag — lead-in to reveal'},
  // 04 FLAG REVEAL
  {id: 'S07', scene: 'FlagReveal', file: F('0312'), source: 'IMG_0312.MOV', srcIn: 0.0, rate: 0.5, start: 10.45, end: 12.85,
    motion: {scaleFrom: 1.38, scaleTo: 1.08, originX: 0.3, originY: 0.62},
    transition: 'impact cut on music entry', effects: ['detail → wider digital zoom-out', '60fps slow motion 50%', 'blue/gold emphasis via grade'],
    note: 'State Flag detail: sun & steppe eagle'},
  {id: 'S08', scene: 'FlagReveal', file: F('0311'), source: 'IMG_0311.MOV', srcIn: 5.45, rate: 1, start: 12.6, end: 14.45, fadeIn: 0.25,
    motion: {scaleFrom: 1.14, scaleTo: 1.03, originX: 0.3, originY: 0.5},
    transition: 'cross dissolve 0.25 s', effects: ['digital pull-out'], note: 'Wide: flag, children, cars, steam'},
  // 05 NEXT GENERATION
  {id: 'S09', scene: 'NextGeneration', file: F('0313'), source: 'IMG_0313.MOV', srcIn: 0.0, rate: 1, start: 14.05, end: 16.95, fadeIn: 0.4,
    motion: {scaleFrom: 1.03, scaleTo: 1.1, originX: 0.4, originY: 0.3},
    transition: 'cross dissolve 0.4 s', effects: ['slow push-in toward the child', 'vignette'], note: 'Girl beside the flag, close'},
  {id: 'S10', scene: 'NextGeneration', file: F('0310'), source: 'IMG_0310.MP4', srcIn: 3.0, rate: 0.5, start: 16.5, end: 19.3, fadeIn: 0.45,
    motion: {scaleFrom: 1.1, scaleTo: 1.16, originX: 0.62, originY: 0.5},
    transition: 'cross dissolve 0.45 s', effects: ['60fps slow motion 50%', 'push-in'], note: 'Two girls standing by the flag-draped car'},
  {id: 'S11', scene: 'NextGeneration', file: F('0314'), source: 'IMG_0314.MOV', srcIn: 0.3, rate: 1, start: 18.85, end: 22.62, fadeIn: 0.45,
    motion: {scaleFrom: 1.02, scaleTo: 1.1, originX: 0.35, originY: 0.3},
    transition: 'cross dissolve 0.45 s', effects: ['slow push-in', 'soft light lift'], note: 'Close-up: girl and the golden sun of the flag'},
  // 06 NATIONAL PRIDE — beat-synchronised hard cuts
  {id: 'S12', scene: 'NationalPride', file: F('0315'), source: 'IMG_0315.MP4', srcIn: 2.4, rate: 1, start: 22.62, end: 23.87,
    motion: {scaleFrom: 1.16, scaleTo: 1.08, originY: 0.55},
    transition: 'beat hard cut + impact (music drop)', effects: ['pull-out'], note: 'Convoy with flags — one people moving together'},
  {id: 'S13', scene: 'NationalPride', file: F('0312'), source: 'IMG_0312.MOV', srcIn: 3.75, rate: 1, start: 23.87, end: 25.13,
    motion: {scaleFrom: 1.05, scaleTo: 1.13, originX: 0.3, originY: 0.5},
    transition: 'beat hard cut + impact', effects: ['push-in'], note: 'Flag with children and headlights'},
  {id: 'S14', scene: 'NationalPride', file: F('0311'), source: 'IMG_0311.MOV', srcIn: 3.6, rate: 1, start: 25.13, end: 27.2,
    motion: {scaleFrom: 1.15, scaleTo: 1.0, originX: 0.45, originY: 0.4},
    transition: 'beat hard cut + big impact', effects: ['grand pull-out', 'contrast lift'], note: 'Big flag, children, cars, steam'},
  // 07 MY KAZAKHSTAN
  {id: 'S15', scene: 'MyKazakhstan', file: F('0315'), source: 'IMG_0315.MP4', srcIn: 0.0, rate: 1, start: 27.2, end: 28.75, fadeIn: 0.15,
    motion: {scaleFrom: 1.04, scaleTo: 1.1, originY: 0.55},
    transition: 'short dissolve', effects: ['push-in'], note: 'Real moving convoy — the country moving forward'},
  {id: 'S16', scene: 'MyKazakhstan', file: F('0313'), source: 'IMG_0313.MOV', srcIn: 3.6, rate: 1, start: 28.75, end: 30.5,
    motion: {scaleFrom: 1.12, scaleTo: 1.03, originX: 0.45, originY: 0.35},
    transition: 'hard cut on phrase', effects: ['pull-out'], note: 'The State Flag, full'},
  {id: 'S17', scene: 'MyKazakhstan', file: F('0310'), source: 'IMG_0310.MP4', srcIn: 9.3, rate: 1, start: 30.5, end: 32.75,
    motion: {scaleFrom: 1.2, scaleTo: 1.0, originX: 0.5, originY: 0.55},
    transition: 'hard cut on phrase', effects: ['grand pull-out', 'light leak'], note: 'Widest, most complete image: people, cars, flags'},
  // 08 FINALE
  {id: 'S18', scene: 'GrandFinale', file: F('0312'), source: 'IMG_0312.MOV', srcIn: 5.0, rate: 0.5, start: 32.45, end: DURATION_S, fadeIn: 0.3,
    motion: {scaleFrom: 1.08, scaleTo: 1.0, originX: 0.5, originY: 0.75},
    transition: 'cross dissolve 0.3 s, fade to black at end', effects: ['60fps slow motion 50%', 'top darkening for titles', 'gold typography'],
    note: 'Flag with both children — finale plate'},
];

export type TitleStyle = 'cinematic' | 'gold' | 'split' | 'stack';
export type Title = {
  id: string;
  lines: {text: string; color?: 'white' | 'gold'; size: number; font?: 'sans' | 'serif'}[];
  start: number;
  end: number;
  /** vertical centre of the block, 0..1 of frame height */
  y: number;
  /** horizontal centre, 0..1 (default 0.5) */
  x?: number;
  align?: 'center' | 'left';
  style: TitleStyle;
  /** emphasis grows with each climax title */
  intensity?: number;
};

export const TITLES: Title[] = [
  {id: 'T01', lines: [{text: 'БІЗДІ НЕ', size: 84}, {text: 'БІРІКТІРЕДІ?', size: 96}], start: 0.55, end: 2.95, y: 0.67, style: 'cinematic'},
  {id: 'T02', lines: [{text: 'ӘРТҮРЛІ АДАМДАР', size: 70}], start: 3.2, end: 5.05, y: 0.25, style: 'cinematic'},
  {id: 'T03', lines: [{text: 'ӘРТҮРЛІ АРМАН', size: 76}], start: 5.35, end: 7.5, y: 0.72, style: 'cinematic'},
  {id: 'T04', lines: [{text: 'ӘРТҮРЛІ ЖОЛ', size: 76}], start: 7.78, end: 9.95, y: 0.3, style: 'cinematic'},
  {id: 'T05', lines: [{text: 'БІР ', size: 104, color: 'white'}, {text: 'ТУ', size: 104, color: 'gold'}], start: 12.55, end: 14.3, y: 0.24, x: 0.6, style: 'split'},
  {id: 'T06', lines: [{text: 'БАБАЛАР АМАНАТЫ', size: 66}], start: 17.0, end: 19.05, y: 0.77, style: 'gold'},
  {id: 'T07', lines: [{text: 'ҰРПАҚ', size: 72}, {text: 'БОЛАШАҒЫ', size: 72}], start: 19.3, end: 22.3, y: 0.73, x: 0.07, align: 'left', style: 'gold'},
  {id: 'T08', lines: [{text: 'БІР ХАЛЫҚ', size: 84}], start: 22.62, end: 23.82, y: 0.3, style: 'cinematic', intensity: 1},
  {id: 'T09', lines: [{text: 'БІР ОТАН', size: 96}], start: 23.87, end: 25.08, y: 0.24, x: 0.62, style: 'cinematic', intensity: 2},
  {id: 'T10', lines: [{text: 'БІР', size: 76, color: 'white'}, {text: 'ТӘУЕЛСІЗДІК', size: 100, color: 'gold'}], start: 25.13, end: 27.1, y: 0.74, style: 'stack', intensity: 3},
  {id: 'T11', lines: [{text: 'МЕНІҢ', size: 64, color: 'white'}, {text: 'ҚАЗАҚСТАНЫМ!', size: 88, color: 'gold'}], start: 30.6, end: 32.55, y: 0.21, style: 'stack', intensity: 3},
];

/** Grand finale typographic composition (see scenes/GrandFinale.tsx) */
export const FINALE = {
  start: 32.45,
  line1: 'ҚАЗАҚСТАН ТӘУЕЛСІЗДІГІНЕ',
  number: '35',
  unit: 'ЖЫЛ',
  slogan: 'Тәуелсіздігіміз тұғырлы болсын!',
  line1At: 32.85,
  numberAt: 34.07, // lands on the music's final orchestral hit
  unitAt: 34.6,
  sloganAt: 34.85,
  fadeOutFrom: 36.9,
};

/* ------------------------------- MUSIC EDIT ------------------------------- */
/**
 * User-supplied track (public/audio/music.mp3, 3:13). Edit:
 *  M1  intro 0.0 s → film 0.30 s. Its melody enters at 10.3 s = film 10.6 s,
 *      exactly on the flag reveal. Filtered (low-pass) copy fades into full range there.
 *  M2  breakdown 166.9 s → film 14.0 s (beat-aligned crossfade under the children),
 *      its downbeat into the final section (175.52 s) lands at film 22.62 s = "Бір халық",
 *      and the track's natural final hit (≈186.97 s) lands at film 34.07 s = "35".
 */
export const MUSIC = {
  file: 'audio/music.wav',
  lowpassFile: 'audio/music_lowpass.wav',
  m1: {srcIn: 0, filmAt: 0.3, filmOut: 14.55, xfade: 0.5},
  m2: {srcIn: 166.9, filmAt: 14.0, filmOut: DURATION_S},
  filterOpen: {from: 8.6, to: 10.6},
};

/** Music level (dB) — "open" between phrases, "duck" under the voice. */
export const MUSIC_LEVELS: {from: number; open: number; duck: number}[] = [
  {from: 0, open: -21, duck: -26},
  {from: 10.45, open: -13, duck: -22},
  {from: 14.05, open: -17, duck: -24}, // children: music softer so the words land
  {from: 22.62, open: -11, duck: -20}, // climax
  {from: 27.2, open: -11, duck: -20},
  {from: 32.3, open: -7, duck: -7}, // finale — music carries alone
];

/** Voice-activity windows used for ducking (film seconds). */
export const SPEECH = FILM_PHRASES.map((p) => ({start: p.start, end: p.end}));

/* ----------------------------- SOUND DESIGN ------------------------------- */
export type SfxCue = {file: string; at: number; gainDb: number; fadeOut?: number; length?: number; label: string};
const SFX = (n: string) => `audio/sfx_${n}.wav`;
export const SFX_CUES: SfxCue[] = [
  {file: SFX('wind'), at: 0.0, gainDb: -16, length: 8, fadeOut: 3, label: 'winter wind ambience'},
  {file: SFX('rumble'), at: 0.0, gainDb: -14, length: 5, label: 'low-frequency rumble'},
  {file: SFX('impact'), at: 0.32, gainDb: -10, label: 'opening low impact'},
  {file: SFX('whoosh'), at: 4.95, gainDb: -22, label: 'soft whoosh'},
  {file: SFX('whoosh'), at: 7.45, gainDb: -22, label: 'soft whoosh'},
  {file: SFX('riser'), at: 8.05, gainDb: -15, label: 'riser into flag reveal'},
  {file: SFX('impact'), at: 10.45, gainDb: -11, label: 'flag reveal impact'},
  {file: SFX('shimmer'), at: 12.55, gainDb: -24, label: 'gold shimmer (БІР ТУ)'},
  {file: SFX('rumble'), at: 14.0, gainDb: -20, length: 6, label: 'soft bed under children'},
  {file: SFX('riser'), at: 20.22, gainDb: -16, label: 'riser into climax'},
  {file: SFX('impact'), at: 22.62, gainDb: -11, label: 'БІР ХАЛЫҚ impact'},
  {file: SFX('impact'), at: 23.87, gainDb: -11, label: 'БІР ОТАН impact'},
  {file: SFX('boom'), at: 25.13, gainDb: -11, length: 2.6, fadeOut: 0.8, label: 'БІР ТӘУЕЛСІЗДІК boom'},
  {file: SFX('whoosh'), at: 27.0, gainDb: -20, label: 'transition whoosh'},
  {file: SFX('shimmer'), at: 30.6, gainDb: -24, label: 'gold shimmer (ҚАЗАҚСТАНЫМ)'},
  {file: SFX('wind'), at: 32.4, gainDb: -22, length: 5.6, fadeOut: 2, label: 'wind under finale'},
  {file: SFX('boom'), at: 34.07, gainDb: -7, label: 'final cinematic boom (35)'},
  {file: SFX('shimmer'), at: 34.15, gainDb: -22, label: 'gold shimmer (35)'},
];

/** Location sound from the original clips, kept very low for authenticity. */
export const AMBIENCE: {file: string; srcIn: number; at: number; length: number; gainDb: number}[] = [
  {file: 'audio/src_IMG_0311.wav', srcIn: 0.0, at: 0.0, length: 3.2, gainDb: -26},
  {file: 'audio/src_IMG_0315.wav', srcIn: 0.0, at: 27.2, length: 1.6, gainDb: -24},
];
