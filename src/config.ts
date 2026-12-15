// ═════════════════════════════════════════════════════════════════
//  CENTRAL CONFIGURATION — QARSAQBAEV THEATRE trailer
//  Text, colours, scene timing, images and audio all live here
//  (timing numbers are in src/timing.json, shared with the soundtrack).
//  You can edit this file on github.com from an iPhone; the video
//  re-renders automatically after you commit.
// ═════════════════════════════════════════════════════════════════

import timing from "./timing.json";

export const VIDEO = {
  id: "TheatreTrailer",
  coverId: "ReelsCover",
  width: 1080,
  height: 1920,
  fps: timing.fps,
  durationInSeconds: timing.duration,
} as const;

/** Seconds → frame number. */
export const f = (seconds: number) => Math.round(seconds * VIDEO.fps);

export const SCENES = timing.scenes;
export const EVENTS = timing.events;

// ─── Text (Kazakh text is used EXACTLY as written here) ──────────
export const TEXT = {
  scene1: "Әр сахнаның өз сыры бар…",
  scene2: "Әр кейіпкердің өз тағдыры бар…",
  scene3: "Ал кейбір тағдырлар үнсіз қалмауы керек…",
  title: "Тастамашы, ана",
  number: "77",
  phrases: ["77 күн", "Бір команда", "Бір спектакль"],
  theatre: "QARSAQBAEV THEATRE",
  project: "ШЫМЫЛДЫҚ АРТЫНДА",
  comingSoon: "ЖУЫРДА",
} as const;

// ─── Colours ─────────────────────────────────────────────────────
export const COLORS = {
  velvet: "#350A16",
  burgundy: "#180509",
  black: "#080808",
  gold: "#D4AF37",
  champagne: "#F4DEAA",
} as const;

// ─── Fonts (files in public/fonts) ───────────────────────────────
export const FONTS = {
  serif: "Cormorant Garamond",
  sans: "Montserrat",
} as const;

// ─── Images (public/assets/images) ───────────────────────────────
export const IMAGES = {
  scene1: "assets/images/scene1-curtains.jpg",
  scene2: "assets/images/scene2-chair.jpg",
  scene3: "assets/images/scene3-script.jpg",
  scene4: "assets/images/scene4-child.jpg",
  motherChild: "assets/images/mother-child.jpg",
  scene6: "assets/images/scene6-stage.jpg",
  logo: "assets/images/logo.png",
} as const;

// ─── Audio (public/assets/audio, made by scripts/generate-audio.py) ──
const A = (name: string) => `assets/audio/${name}.wav`;
export const AUDIO_FILES = {
  piano: A("music-piano"),
  strings: A("music-strings"),
  pads: A("music-pads"),
  percussion: A("music-percussion"),
  clock: A("clock-ticking"),
  heartbeat: A("heartbeat"),
  boom: A("boom"),
  bassImpact: A("bass-impact"),
  riser2: A("riser-2s"),
  riser14: A("riser-1-4s"),
  reverseRiser: A("reverse-riser"),
  whoosh: A("whoosh"),
  ambience: A("theatre-ambience"),
  spotlight: A("spotlight"),
  paper: A("paper-rustle"),
  pageTurn: A("page-turn"),
  shimmer: A("shimmer"),
  curtain: A("curtain"),
  reverbTail: A("reverb-tail"),
} as const;

/** Overall level going into the mixer (headroom: keeps the raw mix from clipping;
 *  the mastering step then brings it up to −14 LUFS). */
export const MASTER_GAIN = 0.5;

/** Music stem levels (0–1). The final mix is mastered to −14 LUFS. */
export const MUSIC_MIX = {
  piano: 1.0,
  strings: 0.62,
  pads: 0.75,
  percussion: 0.8,
} as const;

export type SfxCue = {
  file: keyof typeof AUDIO_FILES;
  at: number; // seconds
  volume: number;
  /** optional: cut the sound after this many seconds */
  duration?: number;
  fadeIn?: number;
  fadeOut?: number;
};

const E = EVENTS;
const heartbeats: SfxCue[] = [];
for (let t = E.heartbeat.start; t <= E.heartbeat.end + 1e-6; t += E.heartbeat.interval) {
  const inScene4 = t >= SCENES.s4.from;
  heartbeats.push({ file: "heartbeat", at: t, volume: inScene4 ? 0.95 : 0.45 + 0.1 * (t - E.heartbeat.start) });
}

/** Every sound effect, frame-accurately placed. */
export const SFX: SfxCue[] = [
  // Scene 1 — mystery
  { file: "clock", at: 0, volume: 0.34, fadeIn: 0.8 },
  { file: "reverseRiser", at: E.s1Text - 1.2, volume: 0.55 },
  // Scene 2 — empty stage
  { file: "whoosh", at: SCENES.s2.from - 0.55, volume: 0.45 },
  { file: "ambience", at: SCENES.s2.from - 0.2, volume: 0.6, duration: 10.4, fadeOut: 1.2 },
  { file: "spotlight", at: E.spotlightOn, volume: 0.7 },
  // Scene 3 — the script
  { file: "paper", at: SCENES.s3.from, volume: 0.16 },
  ...E.pageTurns.map((t): SfxCue => ({ file: "pageTurn", at: t, volume: 0.7 })),
  ...heartbeats,
  { file: "riser2", at: SCENES.s3.to - 2, volume: 0.4 },
  // Scene 4 — the title
  { file: "reverseRiser", at: E.silenceFrom - 1.2, volume: 0.6 },
  { file: "boom", at: E.titleHit, volume: 0.9 },
  { file: "bassImpact", at: E.titleHit, volume: 0.8 },
  { file: "reverbTail", at: E.titleHit, volume: 0.5 },
  // Scene 5 — 77
  { file: "riser14", at: E.number77 - 1.4, volume: 0.55 },
  { file: "whoosh", at: E.number77 - 0.5, volume: 0.4 },
  { file: "boom", at: E.number77, volume: 0.9 },
  { file: "shimmer", at: E.number77 + 0.15, volume: 0.45 },
  ...E.phrases.map((t): SfxCue => ({ file: "bassImpact", at: t, volume: 0.6 })),
  { file: "riser2", at: SCENES.s5.to - 2, volume: 0.45 },
  // Scene 6 — curtain, logo, climax
  { file: "curtain", at: E.curtainOpen, volume: 0.75 },
  { file: "shimmer", at: E.logo, volume: 0.4 },
  { file: "boom", at: E.theatreName, volume: 0.8 },
  { file: "shimmer", at: E.projectName, volume: 0.35 },
  { file: "boom", at: E.comingSoon, volume: 1.0 },
  { file: "bassImpact", at: E.comingSoon, volume: 0.85 },
  { file: "shimmer", at: E.comingSoon + 0.1, volume: 0.55 },
  { file: "reverbTail", at: E.comingSoon, volume: 0.55 },
];

// ─── Instagram Reels safe zone (keep text inside) ────────────────
export const SAFE = { top: 250, bottom: 420, side: 110 } as const;
