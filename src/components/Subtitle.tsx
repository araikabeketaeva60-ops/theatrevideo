import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import timeline from '../timeline.json';
import {SANS, color, enter, exit, safe} from '../theme';
import {Accent} from './Typography';

const Cue: React.FC<{lines: string[]; duration: number}> = ({lines, duration}) => {
  const frame = useCurrentFrame();
  const p = enter(frame, 0, 8);
  return (
    <div
      style={{
        position: 'absolute', left: safe.left, bottom: safe.bottom,
        fontFamily: SANS, fontWeight: 500, fontSize: 58, lineHeight: 1.3, letterSpacing: '-0.01em',
        color: color.white, whiteSpace: 'nowrap', textShadow: '0 2px 22px rgba(12,16,26,.7)',
        opacity: p * exit(frame, duration, 5), transform: `translateY(${(1 - p) * 10}px)`,
      }}
    >
      {lines.map((l) => (
        <div key={l}><Accent>{l}</Accent></div>
      ))}
    </div>
  );
};

/** Cues are stored in source-recording time, so they follow the voice wherever it is placed. */
export const Subtitles: React.FC = () => (
  <>
    {timeline.subtitles.map((s) => {
      const v = timeline.voice[s.voice];
      const at = (t: number) => Math.round(v.at + (t - v.src) * timeline.fps);
      const from = at(s.in);
      const duration = at(s.out) - from;
      return (
        <Sequence key={s.in} from={from} durationInFrames={duration} name={`Subtitle: ${s.lines[0]}`}>
          <Cue lines={s.lines} duration={duration} />
        </Sequence>
      );
    })}
  </>
);
