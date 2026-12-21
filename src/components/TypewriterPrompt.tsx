import React from 'react';
import {C, F} from '../theme';
import {clamp} from '../util';

export const PROMPT_TEXT =
  'Create a cinematic 3D animated winter scene inspired by Abai Kunanbayev’s poem “Winter”. A powerful elderly man with a long white beard, dressed in thick white winter clothes, walks through the snowy Kazakh steppe. He personifies winter itself. Strong blizzard, swirling snowflakes, icy wind, frosty atmosphere, expressive cartoon character, high-quality 3D animation, cinematic lighting, magical winter environment, vertical 9:16 composition.';

export const KEYWORDS = ['white beard', 'winter clothes', 'Kazakh steppe', 'blizzard', '3D animation'];
export const KEYWORD_LABELS = ['White beard', 'Winter clothes', 'Kazakh steppe', 'Blizzard', '3D animation'];

/** [start, end) char ranges of the highlighted keywords (first match after "beard" context) */
export const KEY_RANGES: [number, number][] = KEYWORDS.map((k) => {
  // "3D animation" appears once as "3D animation" (the first "3D animated" is different)
  const i = PROMPT_TEXT.indexOf(k);
  return [i, i + k.length];
});

/** frame (relative to typing start) at which each keyword is completely typed */
export const keywordDoneAt = (charsPerFrame: number) => KEY_RANGES.map(([, e]) => Math.ceil(e / charsPerFrame));

/**
 * Typewriter text with blinking cursor and animated golden highlights on keywords.
 * `t` = frames since typing started.
 */
export const TypewriterPrompt: React.FC<{t: number; cps: number; fontSize?: number; lineHeight?: number; done?: boolean}> = ({
  t,
  cps,
  fontSize = 17,
  lineHeight = 1.62,
}) => {
  const n = clamp(Math.floor(t * cps), 0, PROMPT_TEXT.length);
  const typing = n < PROMPT_TEXT.length && t >= 0;
  const cursorOn = typing || Math.floor(t / 14) % 2 === 0;

  const parts: React.ReactNode[] = [];
  let i = 0;
  const ranges = [...KEY_RANGES].sort((a, b) => a[0] - b[0]);
  for (const [s, e] of ranges) {
    if (s > i) parts.push(<span key={`p${i}`}>{PROMPT_TEXT.slice(i, Math.min(s, n))}</span>);
    if (n > s) {
      const doneFrame = e / cps;
      const h = clamp((t - doneFrame) / 8);
      parts.push(
        <span
          key={`k${s}`}
          style={{
            position: 'relative',
            color: h > 0 ? C.goldLight : '#E9EEF6',
            fontWeight: h > 0 ? 700 : 500,
            textShadow: h > 0 ? `0 0 ${12 * h}px rgba(214,181,122,${0.9 * h})` : undefined,
            background: `linear-gradient(90deg, rgba(214,181,122,${0.28 * h}), rgba(214,181,122,${0.12 * h}))`,
            borderRadius: 5,
            boxShadow: h > 0 ? `inset 0 -2px 0 rgba(214,181,122,${h})` : undefined,
            padding: '0 2px',
          }}
        >
          {PROMPT_TEXT.slice(s, Math.min(e, n))}
        </span>,
      );
    }
    i = e;
    if (n <= e) break;
  }
  if (n > i) parts.push(<span key="tail">{PROMPT_TEXT.slice(i, n)}</span>);

  return (
    <div style={{fontFamily: F.sans, fontWeight: 500, fontSize, lineHeight, color: '#E9EEF6', letterSpacing: 0.1}}>
      {parts}
      <span
        style={{
          display: 'inline-block',
          width: 2.5,
          height: fontSize * 1.25,
          marginLeft: 2,
          verticalAlign: 'text-bottom',
          background: C.gold,
          boxShadow: `0 0 8px ${C.gold}`,
          opacity: cursorOn ? 1 : 0,
        }}
      />
    </div>
  );
};
