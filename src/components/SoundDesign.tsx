import React from 'react';
import {Audio, Sequence, interpolate, staticFile} from 'remotion';
import {BOOK, PROMPT, T} from '../timeline';
import {KEY_RANGES, PROMPT_TEXT} from './TypewriterPrompt';
import {CTA} from './BookmarkCTA';

type Cue = {at: number; file: string; vol: number; dur?: number};

const B = T.book.from;
const PR = T.prompt.from;
const CL = T.classroom.from;
const CT = T.cta.from;
const CPS = PROMPT_TEXT.length / PROMPT.typeDur;

/** Every sound effect, frame-accurate against the visual timeline */
export const CUES: Cue[] = [
  // 0–2 s hook
  {at: 0, file: 'impact_big', vol: 1},
  {at: 0, file: 'bass_drop', vol: 0.75},
  {at: 0, file: 'blizzard', vol: 0.55},
  {at: 20, file: 'reverse_whoosh', vol: 0.65},
  // 2–6 s book
  {at: B, file: 'whoosh_fast', vol: 0.5},
  {at: B + BOOK.coverOpen[0], file: 'book_open', vol: 0.9},
  {at: B + BOOK.flips[0] - 2, file: 'page_rustle', vol: 0.3},
  ...BOOK.flips.map((f) => ({at: B + f, file: 'page_flip', vol: 0.7})),
  {at: B + BOOK.write[0], file: 'pen_write', vol: 0.6, dur: BOOK.write[1] - BOOK.write[0] + 6},
  {at: B + BOOK.highlight, file: 'magic_chime', vol: 0.5},
  {at: B + BOOK.dissolve[0], file: 'portal_shimmer', vol: 0.4},
  {at: B + BOOK.dissolve[1] - 10, file: 'whoosh_soft', vol: 0.6},
  // 6–12 s prompt
  {at: PR + PROMPT.uiIn, file: 'digital_pop', vol: 0.5},
  {at: PR + PROMPT.typeStart, file: 'keyboard_typing', vol: 0.75},
  ...KEY_RANGES.map(([, e]) => ({at: PR + PROMPT.typeStart + Math.ceil(e / CPS), file: 'digital_pop', vol: 0.35})),
  {at: T.veo.from - 78, file: 'riser', vol: 0.65},
  {at: PR + PROMPT.click, file: 'mouse_click', vol: 0.9},
  {at: PR + PROMPT.click, file: 'generate_hit', vol: 0.95},
  {at: PR + PROMPT.click + 4, file: 'ai_processing', vol: 0.55},
  // 12–20 s Veo
  {at: T.veo.from - 4, file: 'portal_shimmer', vol: 0.5},
  {at: T.veo.from, file: 'reveal_impact', vol: 0.95},
  {at: T.veo.from, file: 'winter_wind', vol: 0.3, dur: 240},
  {at: T.veo.from + 32, file: 'snow_crunch', vol: 0.4},
  // 20–27 s classroom
  {at: CL, file: 'whoosh_soft', vol: 0.7},
  {at: CL + 26, file: 'notification_pop', vol: 0.6},
  {at: CL + 92, file: 'magic_chime', vol: 0.5},
  {at: CL + 92, file: 'whoosh_fast', vol: 0.35},
  ...[90, 120, 150, 180].map((f) => ({at: CL + f, file: 'clock_tick', vol: 0.55})),
  // 27–32 s CTA
  {at: CT, file: 'whoosh_soft', vol: 0.55},
  {at: CT + CTA.text1, file: 'digital_pop', vol: 0.5},
  {at: CT + CTA.mark, file: 'whoosh_fast', vol: 0.4},
  {at: CT + CTA.text2, file: 'notification_pop', vol: 0.5},
  {at: CT + CTA.press, file: 'bookmark_click', vol: 1},
  {at: CT + CTA.press + 1, file: 'sparkle_chime', vol: 0.6},
  {at: CT + CTA.press + 6, file: 'premium_notification', vol: 0.55},
  {at: CT + 92, file: 'outro', vol: 0.65},
];

export const SoundDesign: React.FC = () => (
  <>
    {/* continuous score, ducked under the Veo clip's own audio */}
    <Audio
      src={staticFile('audio/music.wav')}
      volume={(f) =>
        interpolate(f, [0, T.veo.from - 6, T.veo.from + 6, T.veo.from + T.veo.dur - 10, T.veo.from + T.veo.dur + 6], [0.6, 0.6, 0.45, 0.45, 0.6], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      }
    />
    {CUES.map((c, i) => (
      <Sequence key={i} from={c.at} durationInFrames={c.dur ?? Math.max(1, T.total - c.at)} layout="none">
        <Audio src={staticFile(`audio/sfx/${c.file}.wav`)} volume={c.vol} />
      </Sequence>
    ))}
  </>
);
