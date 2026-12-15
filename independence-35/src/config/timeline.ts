/**
 * TIMELINE — the single editable source of truth for the film.
 * 30 fps · 2700 frames · 1080×1920.
 * All footage selections, source timestamps, crops, grades, transitions, titles,
 * voice-over cues, SFX cues and audio levels live here.
 *
 * Shot fields
 *   clip   – preprocessed file in public/videos (see FOOTAGE in footage.ts)
 *   src    – source in-point in seconds
 *   dur    – shot length in frames
 *   rate   – playback rate (<1 = slow motion). `ramp` overrides it with speed-ramp segments.
 *   focus  – subject position in the source frame (0..1, 0..1) kept centred by SmartVideoCrop
 *   zoom   – [start, end] zoom (1 = full-width cover). Animated = slow push / pull.
 *   grade  – colour preset (components/grades.ts)
 *   vol    – original-audio level 0..1 (auto-ducked under narration)
 *   fx     – entrance transition: cut | flash | whip | zoom | glimpse
 */
import cues from './audio_cues.json';
import voDur from './vo_durations.json';

export const FPS = 30;
export const TOTAL = 2700;
export const sec = (s: number) => Math.round(s * FPS);

export type ClipId =
  | 'IMG_0377' | 'IMG_0379' | 'IMG_0392' | 'IMG_0393' | 'IMG_0398' | 'IMG_0405' | 'IMG_0415'
  | 'IMG_0423' | 'IMG_0426' | 'IMG_0429' | 'IMG_0432' | 'IMG_0434' | 'IMG_0437';
export type Fx = 'cut' | 'flash' | 'whip' | 'zoom' | 'glimpse';
export type Grade = 'noir' | 'ceremony' | 'warm' | 'vivid' | 'emotional' | 'titleBg' | 'flag';

export type Shot = {
  clip: ClipId;
  src: number;
  dur: number;
  rate?: number;
  ramp?: Array<{frames: number; rate: number}>;
  focus: [number, number];
  zoom: [number, number];
  grade: Grade;
  vol?: number;
  fx?: Fx;
  note?: string;
};
export type PlacedShot = Shot & {from: number};

// ───────────────────────── scenes (must sum to 2700) ─────────────────────────
export const SCENES = [
  {id: 'intro', name: 'SCENE 01 — Mysterious opening', from: 0, dur: 210},
  {id: 'flag', name: 'SCENE 02 — National spirit', from: 210, dur: 240},
  {id: 'backstage', name: 'SCENE 03 — The story behind the stage', from: 450, dur: 450},
  {id: 'performance', name: 'SCENE 04 — The energy of Independence', from: 900, dur: 600},
  {id: 'award', name: 'SCENE 05 — The future of Kazakhstan', from: 1500, dur: 450},
  {id: 'climax', name: 'SCENE 06 — Epic climax', from: 1950, dur: 450},
  {id: 'final', name: 'SCENE 07 — Grand finale', from: 2400, dur: 300},
] as const;

// ───────────────────────── titles (exact spelling, do not translate) ─────────────────────────
export const TEXT = {
  intro1: 'Тәуелсіздік…',
  intro2: 'Бұл жай ғана сөз емес…',
  years: '1991 — 2026',
  big35: '35',
  zhyl: 'ЖЫЛ',
  backstage: 'Тәуелсіздік – ұрпаққа аманат.',
  award: 'Бүгінгі ұрпақ – ертеңгі Қазақстан.',
  climax1: '35 жылдық тағылым.',
  climax2: '35 жылдық жасампаздық.',
  climax3: 'Мәңгілік мұрат.',
  finalTitleLine1: 'Тәуелсіздік – 35 жылдық тағылым,',
  finalTitleLine2: 'мәңгілік мұрат!',
  school: 'Абдолла Қарсақбаев атындағы орта мектеп',
  year: '2026',
  concept: '35 жыл. Бір ел. Бір рух.',
  officialTitle: 'Тәуелсіздік – 35 жылдық тағылым, мәңгілік мұрат!',
  cover: ['35 ЖЫЛ.', 'БІР ЕЛ.', 'БІР РУХ.'],
} as const;

/** Line breaks for layout only — validateTimeline() proves each joins back to the exact original string. */
export const TEXT_LINES = {
  backstage: ['Тәуелсіздік –', 'ұрпаққа аманат.'],
  award: ['Бүгінгі ұрпақ –', 'ертеңгі Қазақстан.'],
  climax1: ['35 жылдық', 'тағылым.'],
  climax2: ['35 жылдық', 'жасампаздық.'],
  climax3: ['Мәңгілік', 'мұрат.'],
  final: ['Тәуелсіздік –', '35 жылдық тағылым,', 'мәңгілік мұрат!'],
  school: ['Абдолла Қарсақбаев атындағы', 'орта мектеп'],
} as const;

// ───────────────────────── SCENE 01 · 0–210 ─────────────────────────
export const INTRO_SHOTS: PlacedShot[] = [
  {from: 24, clip: 'IMG_0392', src: 1.4, dur: 36, focus: [0.5, 0.71], zoom: [2.0, 2.15], grade: 'noir', vol: 0.9, fx: 'glimpse', note: 'marching boots close-up — authentic footsteps'},
  {from: 60, clip: 'IMG_0377', src: 0.6, dur: 36, focus: [0.37, 0.6], zoom: [2.2, 2.35], grade: 'noir', vol: 0.0, fx: 'glimpse', note: 'white-gloved hands holding the flag pole'},
  {from: 96, clip: 'IMG_0393', src: 1.2, dur: 36, focus: [0.5, 0.45], zoom: [1.75, 1.9], grade: 'noir', vol: 0.8, fx: 'glimpse', note: 'honor-guard uniforms, original command audio'},
  {from: 132, clip: 'IMG_0434', src: 0.0, dur: 36, focus: [0.55, 0.42], zoom: [1.6, 1.7], grade: 'noir', vol: 0.0, fx: 'glimpse', note: 'young dancer in costume preparing'},
  {from: 168, clip: 'IMG_0377', src: 2.2, dur: 42, focus: [0.12, 0.55], zoom: [1.9, 2.1], grade: 'noir', vol: 0.0, fx: 'glimpse', note: 'golden sun & eagle on the flag'},
];

// ───────────────────────── SCENE 02 · 210–450 (local frames) ─────────────────────────
export const FLAG_SHOTS: PlacedShot[] = [
  {from: 0, clip: 'IMG_0377', src: 0.0, dur: 96, focus: [0.45, 0.55], zoom: [1.12, 1.3], grade: 'flag', vol: 1.0, fx: 'cut', note: 'honor guard with the flag, hands on hearts — anthem'},
  {from: 96, clip: 'IMG_0379', src: 0.2, dur: 54, focus: [0.48, 0.6], zoom: [1.0, 1.08], grade: 'flag', vol: 1.0, fx: 'cut', note: 'whole hall standing for the anthem'},
  {from: 150, clip: 'IMG_0379', src: 1.9, dur: 90, rate: 0.5, focus: [0.48, 0.6], zoom: [1.08, 1.2], grade: 'titleBg', vol: 0.45, fx: 'cut', note: 'title background, slow motion'},
];
export const FLAG_TITLE = {yearsAt: sec(cues.titleHit1991) - 210, big35At: sec(cues.titleHit35) - 210};

// ───────────────────────── SCENE 03 · 450–900 (TransitionSeries, 12f dissolves) ─────────────────────────
export const BACKSTAGE_DISSOLVE = 12;
export const BACKSTAGE_SHOTS: Shot[] = [
  {clip: 'IMG_0429', src: 0.2, dur: 100, rate: 0.85, focus: [0.5, 0.42], zoom: [1.25, 1.4], grade: 'warm', vol: 0.22, note: 'presenters ready on stage'},
  {clip: 'IMG_0415', src: 0.3, dur: 100, rate: 0.8, focus: [0.55, 0.62], zoom: [1.5, 1.62], grade: 'warm', vol: 0.15, note: 'children in national costume waiting'},
  {clip: 'IMG_0432', src: 0.2, dur: 100, rate: 0.8, focus: [0.3, 0.45], zoom: [1.5, 1.65], grade: 'warm', vol: 0.18, note: 'student reader with microphone'},
  {clip: 'IMG_0405', src: 0.3, dur: 90, rate: 0.85, focus: [0.5, 0.5], zoom: [1.3, 1.45], grade: 'warm', vol: 0.15, note: 'teachers on stage'},
  {clip: 'IMG_0426', src: 0.2, dur: 108, rate: 0.8, focus: [0.5, 0.5], zoom: [1.6, 1.75], grade: 'warm', vol: 0.18, note: 'young singer in ornamented jacket'},
];
export const BACKSTAGE_TEXT = {from: 300, dur: 142};

// ───────────────────────── SCENE 04 · 900–1500 (local) — beat grid 18f from the drop ─────────────────────────
export const DROP_LOCAL = sec(cues.dropTime) - 900; // 78
export const PERFORMANCE_SHOTS: PlacedShot[] = [
  {from: 0, clip: 'IMG_0377', src: 3.0, dur: 78, rate: 0.5, focus: [0.3, 0.55], zoom: [1.35, 1.55], grade: 'noir', vol: 0, fx: 'cut', note: '“Отыз бес жыл…” breath before the drop'},
  {from: 78, clip: 'IMG_0392', src: 1.2, dur: 54, focus: [0.5, 0.55], zoom: [1.2, 1.32], grade: 'vivid', vol: 0.35, fx: 'flash', note: 'DROP — military march'},
  {from: 132, clip: 'IMG_0423', src: 0.4, dur: 36, focus: [0.45, 0.55], zoom: [1.4, 1.48], grade: 'vivid', vol: 0.08, fx: 'whip', note: 'national dance'},
  {from: 168, clip: 'IMG_0434', src: 3.4, dur: 36, focus: [0.55, 0.42], zoom: [1.65, 1.55], grade: 'vivid', vol: 0.08, fx: 'zoom', note: 'young dancer'},
  {from: 204, clip: 'IMG_0393', src: 1.0, dur: 36, focus: [0.5, 0.5], zoom: [1.5, 1.6], grade: 'vivid', vol: 0.15, fx: 'flash', note: 'military skills'},
  {from: 240, clip: 'IMG_0423', src: 4.4, dur: 54, ramp: [{frames: 24, rate: 1.4}, {frames: 30, rate: 0.55}], focus: [0.45, 0.55], zoom: [1.55, 1.8], grade: 'vivid', vol: 0.08, fx: 'whip', note: 'dance — speed ramp'},
  {from: 294, clip: 'IMG_0426', src: 0.6, dur: 36, focus: [0.55, 0.45], zoom: [1.9, 2.0], grade: 'vivid', vol: 0.1, fx: 'zoom', note: 'singer close-up'},
  {from: 330, clip: 'IMG_0415', src: 1.2, dur: 36, focus: [0.33, 0.5], zoom: [1.6, 1.7], grade: 'vivid', vol: 0.1, fx: 'flash', note: 'children ensemble with bells'},
  {from: 366, clip: 'IMG_0392', src: 3.0, dur: 36, focus: [0.5, 0.68], zoom: [1.8, 1.9], grade: 'vivid', vol: 0.3, fx: 'whip', note: 'marching feet'},
  {from: 402, clip: 'IMG_0434', src: 5.4, dur: 54, ramp: [{frames: 18, rate: 1.5}, {frames: 36, rate: 0.6}], focus: [0.55, 0.42], zoom: [1.45, 1.6], grade: 'vivid', vol: 0.08, fx: 'cut', note: 'dancer arms raised — speed ramp'},
  {from: 456, clip: 'IMG_0437', src: 1.0, dur: 36, focus: [0.45, 0.5], zoom: [1.6, 1.7], grade: 'vivid', vol: 0.08, fx: 'zoom', note: 'girls vocal ensemble'},
  {from: 492, clip: 'IMG_0423', src: 2.4, dur: 36, focus: [0.45, 0.55], zoom: [1.5, 1.6], grade: 'vivid', vol: 0.08, fx: 'whip', note: 'dance turn'},
  {from: 528, clip: 'IMG_0393', src: 3.4, dur: 36, focus: [0.5, 0.45], zoom: [1.55, 1.65], grade: 'vivid', vol: 0.12, fx: 'flash', note: 'cadet'},
  {from: 564, clip: 'IMG_0379', src: 0.5, dur: 36, focus: [0.48, 0.6], zoom: [1.0, 1.06], grade: 'flag', vol: 0.15, fx: 'zoom', note: 'the whole hall'},
];

// ───────────────────────── SCENE 05 · 1500–1950 (TransitionSeries, 15f dissolves) ─────────────────────────
export const AWARD_DISSOLVE = 15;
export const AWARD_SHOTS: Shot[] = [
  {clip: 'IMG_0398', src: 1.9, dur: 100, focus: [0.55, 0.55], zoom: [1.2, 1.38], grade: 'emotional', vol: 1.0, note: 'congratulatory speech (original audio); certificates in the frame'},
  {clip: 'IMG_0405', src: 0.4, dur: 100, rate: 0.8, focus: [0.5, 0.5], zoom: [1.35, 1.5], grade: 'emotional', vol: 0.0, note: 'proud teachers'},
  {clip: 'IMG_0432', src: 1.2, dur: 100, rate: 0.75, focus: [0.55, 0.45], zoom: [1.55, 1.7], grade: 'emotional', vol: 0.0, note: 'students on stage'},
  {clip: 'IMG_0429', src: 2.4, dur: 100, rate: 0.75, focus: [0.5, 0.4], zoom: [1.55, 1.68], grade: 'emotional', vol: 0.0, note: 'young presenters'},
  {clip: 'IMG_0415', src: 2.0, dur: 110, rate: 0.75, focus: [0.45, 0.55], zoom: [1.45, 1.6], grade: 'emotional', vol: 0.0, note: 'the youngest generation'},
];
export const AWARD_TEXT = {from: 268, dur: 172};
export const SPEECH_WINDOW = {from: 1500, to: 1596};

// ───────────────────────── SCENE 06 · 1950–2400 (local) ─────────────────────────
const H = cues.climaxHits.map((t) => sec(t) - 1950); // [36, 162, 288]
export const CLIMAX_HITS = H;
export const CLIMAX_SHOTS: PlacedShot[] = [
  {from: 0, clip: 'IMG_0377', src: 1.0, dur: 18, focus: [0.3, 0.55], zoom: [1.5, 1.6], grade: 'vivid', vol: 0, fx: 'flash'},
  {from: 18, clip: 'IMG_0423', src: 3.0, dur: 18, focus: [0.45, 0.55], zoom: [1.5, 1.6], grade: 'vivid', vol: 0, fx: 'whip'},
  {from: H[0] + 90, clip: 'IMG_0434', src: 4.8, dur: 18, focus: [0.55, 0.42], zoom: [1.6, 1.7], grade: 'vivid', vol: 0, fx: 'zoom'},
  {from: H[0] + 108, clip: 'IMG_0392', src: 2.0, dur: 18, focus: [0.5, 0.55], zoom: [1.3, 1.4], grade: 'vivid', vol: 0.2, fx: 'whip'},
  {from: H[1] + 90, clip: 'IMG_0426', src: 1.5, dur: 18, focus: [0.55, 0.45], zoom: [1.8, 1.9], grade: 'vivid', vol: 0, fx: 'flash'},
  {from: H[1] + 108, clip: 'IMG_0393', src: 5.0, dur: 18, focus: [0.5, 0.5], zoom: [1.5, 1.6], grade: 'vivid', vol: 0, fx: 'whip'},
  {from: H[2] + 102, clip: 'IMG_0437', src: 2.5, dur: 18, focus: [0.45, 0.5], zoom: [1.6, 1.7], grade: 'vivid', vol: 0, fx: 'zoom'},
  {from: H[2] + 120, clip: 'IMG_0423', src: 6.0, dur: 18, focus: [0.45, 0.55], zoom: [1.5, 1.6], grade: 'vivid', vol: 0, fx: 'whip'},
  {from: H[2] + 138, clip: 'IMG_0379', src: 2.5, dur: 24, focus: [0.48, 0.6], zoom: [1.0, 1.08], grade: 'flag', vol: 0, fx: 'flash'},
];
/** Title compositions with double exposure: base + overlay footage, both slow motion. */
export const CLIMAX_TITLES = [
  {from: H[0], dur: 90, text: TEXT.climax1,
    base: {clip: 'IMG_0379', src: 0.3, dur: 90, rate: 0.5, focus: [0.48, 0.6], zoom: [1.05, 1.2], grade: 'titleBg'} as Shot,
    overlay: {clip: 'IMG_0377', src: 0.5, dur: 90, rate: 0.5, focus: [0.2, 0.55], zoom: [1.5, 1.7], grade: 'flag'} as Shot},
  {from: H[1], dur: 90, text: TEXT.climax2,
    base: {clip: 'IMG_0423', src: 5.0, dur: 90, rate: 0.5, focus: [0.45, 0.55], zoom: [1.3, 1.5], grade: 'titleBg'} as Shot,
    overlay: {clip: 'IMG_0415', src: 1.5, dur: 90, rate: 0.5, focus: [0.4, 0.55], zoom: [1.4, 1.55], grade: 'vivid'} as Shot},
  {from: H[2], dur: 102, text: TEXT.climax3,
    base: {clip: 'IMG_0377', src: 1.5, dur: 102, rate: 0.5, focus: [0.25, 0.55], zoom: [1.2, 1.4], grade: 'titleBg'} as Shot,
    overlay: {clip: 'IMG_0434', src: 6.0, dur: 102, rate: 0.5, focus: [0.55, 0.42], zoom: [1.5, 1.65], grade: 'vivid'} as Shot},
];

// ───────────────────────── SCENE 07 · 2400–2700 (local) ─────────────────────────
export const FINAL_SHOT: Shot = {clip: 'IMG_0377', src: 0.2, dur: 120, rate: 0.6, focus: [0.25, 0.5], zoom: [1.3, 1.48], grade: 'flag', vol: 0.0};
export const FINAL_TITLE_AT = sec(cues.finalTitleHit) - 2400; // 111
export const FINAL_FADE = {from: 268, to: 300};

// ───────────────────────── VOICE-OVER (speech onset in seconds) ─────────────────────────
type VoId = keyof typeof voDur;
const VO_SPEECH_AT: Record<VoId, number> = {
  vo01: 1.2, vo02: 3.6, vo03: 15.8, vo04: 20.3, vo05: 30.4,
  vo06: 43.8, vo07: 53.6, vo08: 60.5, vo09: 74.9, vo10: 80.6,
};
export const VOICEOVER = (Object.keys(VO_SPEECH_AT) as VoId[]).map((id) => {
  const d = voDur[id];
  const fileStart = sec(VO_SPEECH_AT[id] - d.speech_start);
  return {
    id,
    file: `audio/vo/${id}.wav`,
    from: fileStart,
    speechFrom: sec(VO_SPEECH_AT[id]),
    speechTo: sec(VO_SPEECH_AT[id] - d.speech_start + d.speech_end),
    dur: Math.ceil(d.file * FPS),
  };
});
export const VO_VOLUME = 1.0;

// ───────────────────────── MUSIC & DUCKING ─────────────────────────
export const MUSIC = {file: 'audio/music_score.wav', volume: 0.9, duckUnderVo: 0.38, duckUnderSpeech: 0.22, rampFrames: 9};
/** Original-footage audio is pulled down to this factor while narration speaks. */
export const CLIP_DUCK_UNDER_VO = 0.25;

// ───────────────────────── SFX cues (absolute frames) ─────────────────────────
export type Sfx = {file: string; at: number; vol: number; fadeOut?: [number, number]};
const S = (file: string, at: number, vol: number, fadeOut?: [number, number]): Sfx => ({file: `audio/sfx/${file}.wav`, at, vol, fadeOut});
const whipCues = (scene: number, shots: PlacedShot[]) =>
  shots.filter((s) => s.fx === 'whip').map((s) => S('whoosh_fast', scene + s.from - 6, 0.32));
const flashCues = (scene: number, shots: PlacedShot[]) =>
  shots.filter((s) => s.fx === 'flash' && s.from > 0).map((s) => S('flash_hit', scene + s.from, 0.32));

export const SFX: Sfx[] = [
  // 01 — silence → clock → heartbeat → footsteps → rumble
  S('rumble', 0, 0.55),
  S('clock_ticks', 6, 0.42, [150, 200]),
  S('heartbeat', 40, 0.7),
  S('footsteps', 24, 0.28),
  ...INTRO_SHOTS.slice(1).map((s) => S('whoosh_fast', s.from - 5, 0.16)),
  S('reverse_whoosh', 210 - 70, 0.4),
  S('sub_drop', 210, 0.45),
  // 02 — title reveal
  S('riser_2s', sec(cues.titleHit1991) - 60, 0.18),
  S('boom', sec(cues.titleHit1991), 0.55),
  S('shimmer', sec(cues.titleHit1991), 0.35),
  S('boom', sec(cues.titleHit35), 0.85),
  S('sub_drop', sec(cues.titleHit35), 0.55),
  S('shimmer', sec(cues.titleHit35) + 4, 0.5),
  // 03
  S('whoosh', 450 - 12, 0.18),
  S('shimmer', 450 + BACKSTAGE_TEXT.from, 0.3),
  // 04 — the drop
  S('reverse_whoosh', sec(cues.dropTime) - 70, 0.6),
  S('boom', sec(cues.dropTime), 0.85),
  S('sub_drop', sec(cues.dropTime), 0.6),
  ...whipCues(900, PERFORMANCE_SHOTS),
  ...flashCues(900, PERFORMANCE_SHOTS),
  // 05
  S('shimmer', 1500 + AWARD_TEXT.from, 0.28),
  // 06 — climax titles
  ...CLIMAX_HITS.flatMap((h) => [S('boom', 1950 + h, 0.75), S('sub_drop', 1950 + h, 0.5), S('shimmer', 1950 + h + 3, 0.45)]),
  ...whipCues(1950, CLIMAX_SHOTS),
  ...flashCues(1950, CLIMAX_SHOTS),
  // 07 — finale
  S('reverse_whoosh', 2400 + FINAL_TITLE_AT - 70, 0.35),
  S('boom', 2400 + FINAL_TITLE_AT, 0.3),
  S('shimmer', 2400 + FINAL_TITLE_AT, 0.5),
  S('kobyz_sustain', 2445, 0.3, [2620, 2698]),
  S('hall_ambience', 2480, 0.12, [2640, 2698]),
  S('applause', 2500, 0.42, [2630, 2698]),
];

// ───────────────────────── integrity checks ─────────────────────────
export const validateTimeline = () => {
  const errors: string[] = [];
  let cursor = 0;
  for (const s of SCENES) {
    if (s.from !== cursor) errors.push(`${s.id} starts at ${s.from}, expected ${cursor}`);
    cursor += s.dur;
  }
  if (cursor !== TOTAL) errors.push(`Scenes sum to ${cursor}, expected ${TOTAL}`);
  const seriesLen = (shots: Shot[], t: number) => shots.reduce((a, s) => a + s.dur, 0) - t * (shots.length - 1);
  if (seriesLen(BACKSTAGE_SHOTS, BACKSTAGE_DISSOLVE) !== 450) errors.push(`backstage series = ${seriesLen(BACKSTAGE_SHOTS, BACKSTAGE_DISSOLVE)}`);
  if (seriesLen(AWARD_SHOTS, AWARD_DISSOLVE) !== 450) errors.push(`award series = ${seriesLen(AWARD_SHOTS, AWARD_DISSOLVE)}`);
  const contiguous = (name: string, shots: {from: number; dur: number}[], end: number, gaps: Array<[number, number]> = []) => {
    const all = [...shots.map((s) => [s.from, s.from + s.dur] as [number, number]), ...gaps].sort((a, b) => a[0] - b[0]);
    let c = all[0][0];
    for (const [a, b] of all) {
      if (a !== c) errors.push(`${name}: gap/overlap at ${c}..${a}`);
      c = b;
    }
    if (c !== end) errors.push(`${name}: ends at ${c}, expected ${end}`);
  };
  const joins: Array<[readonly string[], string]> = [
    [TEXT_LINES.backstage, TEXT.backstage], [TEXT_LINES.award, TEXT.award], [TEXT_LINES.climax1, TEXT.climax1],
    [TEXT_LINES.climax2, TEXT.climax2], [TEXT_LINES.climax3, TEXT.climax3], [TEXT_LINES.final, TEXT.officialTitle],
    [TEXT_LINES.school, TEXT.school],
  ];
  for (const [lines, original] of joins) if (lines.join(' ') !== original) errors.push(`Spelling/line split mismatch: “${lines.join(' ')}” ≠ “${original}”`);
  if (!TEXT.officialTitle.startsWith('Т')) errors.push('Official title must start with Cyrillic Т');
  contiguous('intro', INTRO_SHOTS, 210);
  contiguous('flag', FLAG_SHOTS, 240);
  contiguous('performance', PERFORMANCE_SHOTS, 600);
  contiguous('climax', CLIMAX_SHOTS, 450, CLIMAX_TITLES.map((t) => [t.from, t.from + t.dur] as [number, number]));
  return errors;
};
