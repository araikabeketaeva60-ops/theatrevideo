import React from 'react';
import {AbsoluteFill, interpolate, spring} from 'remotion';
import {C, FONT_DISPLAY, FPS, WORDS, clamp, f} from '../theme';
import {pipProgress} from './TalkingHead';
import {CUE} from '../cues';
import {hackZoomIn} from '../scenes/SmartChatScene';

/**
 * Kinetic word-by-word captions, locked to the forced-aligned voice.
 * - 2–5 words on screen at a time
 * - every word pops in exactly when it is spoken; the spoken word is slightly enlarged
 * - key words in gold, the "wrong" ones in red
 * Chunks that are already shown as big motion typography (ҚАТЕ, САҚТАП АЛЫҢЫЗ) are hidden.
 */
type Chunk = {w: number[]; hide?: boolean};

const CHUNKS: Chunk[] = [
  {w: [0, 1, 2]},
  {w: [3, 4]},
  {w: [5], hide: true}, // ҚАТЕ -> giant glitch word
  {w: [6, 7, 8]},
  {w: [9, 10, 11]},
  {w: [12, 13, 14, 15]},
  {w: [16, 17, 18, 19]},
  {w: [20, 21]},
  {w: [22, 23, 24]},
  {w: [25, 26]},
  {w: [27, 28]},
  {w: [29, 30, 31]},
  {w: [32, 33]},
  {w: [34, 35, 36]},
  {w: [37, 38]},
  {w: [39, 40, 41, 42]},
  {w: [43, 44]},
  {w: [45, 46, 47, 48]},
  {w: [49, 50, 51]},
  {w: [52, 53]},
  {w: [54, 55]},
  {w: [56, 57]},
  {w: [58, 59, 60]},
  {w: [61]},
  {w: [62, 63, 64]},
  {w: [65, 66]},
  {w: [67, 68, 69]},
  {w: [70, 71, 72]},
  {w: [73, 74]},
  {w: [75, 76, 77, 78]},
  {w: [79, 80], hide: true}, // САҚТАП АЛЫҢЫЗ -> bookmark CTA
];

/** gold = key idea, red = the wrong way */
const GOLD = new Set([4, 30, 39, 40, 41, 45, 46, 47, 52, 53, 54, 55, 56, 57, 61, 62, 63, 64, 72, 77, 78, 79, 80]);
const RED = new Set([5, 20, 21]);

const upper = (s: string) => s.toLocaleUpperCase('kk-KZ');

export const DynamicCaptions: React.FC<{frame: number}> = ({frame}) => {
  // hide during the full-screen comparison and the final card
  if (frame >= CUE.compare + 6 && frame < CUE.resultOut) return null;
  if (frame >= CUE.final) return null;

  let idx = -1;
  for (let i = 0; i < CHUNKS.length; i++) {
    const c = CHUNKS[i];
    const start = f(WORDS[c.w[0]].s) - 3;
    const next = i + 1 < CHUNKS.length ? f(WORDS[CHUNKS[i + 1].w[0]].s) - 3 : Infinity;
    const end = Math.min(next, f(WORDS[c.w[c.w.length - 1]].e) + 14);
    if (frame >= start && frame < end) idx = i;
  }
  if (idx < 0 || CHUNKS[idx].hide) return null;
  const chunk = CHUNKS[idx];

  const p = pipProgress(frame);
  const top = interpolate(p, [0, 1], [1410, 1318]) + 62 * hackZoomIn(frame);
  const size = interpolate(p, [0, 1], [66, 54]);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 70,
          right: 120,
          top,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          columnGap: size * 0.46,
          rowGap: 4,
        }}
      >
        {chunk.w.map((wi) => {
          const w = WORDS[wi];
          const ws = f(w.s);
          const we = f(w.e);
          const lf = frame - ws;
          const s = spring({frame: lf + 2, fps: FPS, config: {damping: 12, stiffness: 260, mass: 0.5}});
          const visible = frame >= ws - 2;
          const active = frame >= ws - 1 && frame <= we + 2;
          const color = RED.has(wi) ? C.red : GOLD.has(wi) ? C.gold : C.white;
          const activeBoost = active ? interpolate(frame, [ws - 1, ws + 3], [1, 1.08], clamp) : 1;
          return (
            <span
              key={wi}
              style={{
                fontFamily: FONT_DISPLAY,
                fontWeight: 900,
                fontSize: size,
                lineHeight: 1.12,
                color,
                opacity: visible ? Math.min(1, s * 1.6) : 0,
                display: 'inline-block',
                transform: `translateY(${(1 - s) * 26}px) scale(${(0.75 + 0.25 * s) * activeBoost})`,
                textShadow: `0 4px 16px rgba(0,0,0,0.65), 0 0 2px rgba(0,0,0,0.6)${GOLD.has(wi) && active ? ', 0 0 26px rgba(214,181,122,0.65)' : ''}`,
                WebkitTextStroke: '1.5px rgba(10,19,34,0.55)',
                paintOrder: 'stroke fill',
              }}
            >
              {upper(w.w)}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
