import React from 'react';
import {Caret} from './ChatGPTInterface';

/** Number of characters visible at `frame` when typing `text` from `start` at `cps` chars/second.
 *  A tiny deterministic jitter makes the rhythm feel human. */
export const typedCount = (text: string, frame: number, start: number, cps: number, fps = 30) => {
  if (frame < start) return 0;
  const t = (frame - start) / fps;
  // human rhythm: small slow-downs after spaces
  let acc = 0;
  for (let i = 0; i < text.length; i++) {
    acc += 1 / cps + (text[i] === ' ' ? 0.035 : 0) + ((i * 37) % 7 === 0 ? 0.02 : 0);
    if (acc > t) return i;
  }
  return text.length;
};

export const typingDuration = (text: string, cps: number) => {
  let acc = 0;
  for (let i = 0; i < text.length; i++) acc += 1 / cps + (text[i] === ' ' ? 0.035 : 0) + ((i * 37) % 7 === 0 ? 0.02 : 0);
  return acc;
};

export const TypewriterAnimation: React.FC<{
  text: string;
  frame: number;
  start: number;
  cps?: number;
  caret?: boolean;
  caretColor?: string;
  style?: React.CSSProperties;
}> = ({text, frame, start, cps = 17, caret = true, caretColor, style}) => {
  const n = typedCount(text, frame, start, cps);
  const typing = n > 0 && n < text.length;
  return (
    <span style={style}>
      {text.slice(0, n)}
      {caret && <Caret frame={frame} solid={typing} color={caretColor} />}
    </span>
  );
};
