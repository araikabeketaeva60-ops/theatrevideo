import React, { useLayoutEffect, useRef, useState } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { color, font, safe, size } from "./tokens";

const ease = Easing.bezier(0.22, 0.61, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useFade = (start: number, end?: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = fps * 0.25;
  const a = interpolate(f, [start, start + d], [0, 1], { ...clamp, easing: ease });
  const b = end === undefined ? 1 : interpolate(f, [end - fps * 0.18, end], [1, 0], clamp);
  return { opacity: a * b, y: (1 - a) * 12 };
};

const base: React.CSSProperties = {
  fontFamily: font,
  fontWeight: 600,
  lineHeight: 1.2,
  letterSpacing: "-0.02em",
  color: color.white,
  textShadow: "0 1px 14px rgba(16,28,48,0.45)",
  whiteSpace: "nowrap",
};

export const Block: React.FC<{ children: React.ReactNode; lift?: number }> = ({ children, lift = 0 }) => (
  <div style={{ position: "absolute", left: safe.left, right: safe.right, bottom: safe.bottom + lift, ...base }}>{children}</div>
);

/** One phrase (a line or several), faded in on its spoken cue. Frames are absolute. */
export const Phrase: React.FC<{
  from: number; to?: number; fontSize?: number; gold?: boolean; weight?: number; children: React.ReactNode;
}> = ({ from, to, fontSize = size.caption, gold, weight, children }) => {
  const { opacity, y } = useFade(from, to);
  return (
    <div style={{ opacity, transform: `translateY(${y}px)`, fontSize, color: gold ? color.gold : undefined, fontWeight: weight }}>{children}</div>
  );
};

/** Менің қолымнан келмейді. -> Менің қолымнан ӘЗІРГЕ келмейді. */
export const YetTransform: React.FC<{ from: number; insert: number; to: number }> = ({ from, insert, to }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { opacity, y } = useFade(from, to);
  const ref = useRef<HTMLSpanElement>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => { if (ref.current) setW(ref.current.offsetWidth); }, []);
  const space = interpolate(f, [insert - 0.12 * fps, insert + 0.38 * fps], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1) });
  const word = interpolate(f, [insert + 0.06 * fps, insert + 0.5 * fps], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ opacity, transform: `translateY(${y}px)`, fontSize: size.accent - 6 }}>
      <div>Менің қолымнан</div>
      <div style={{ display: "flex", alignItems: "baseline", height: size.yet * 1.25 }}>
        <span style={{ width: w * space, flex: "none" }}>
          <span ref={ref} style={{
            display: "inline-block", paddingRight: 20, fontSize: size.yet, fontWeight: 700, color: color.gold,
            letterSpacing: "0.005em", textShadow: "none", opacity: word, transform: `translateY(${(1 - word) * 16}px)`,
          }}>ӘЗІРГЕ</span>
        </span>
        <span>келмейді.</span>
      </div>
    </div>
  );
};

export const Brand: React.FC<{ from: number }> = ({ from }) => {
  const { opacity } = useFade(from);
  return (
    <div style={{ position: "absolute", left: safe.left + 2, bottom: safe.bottom, opacity, fontFamily: font, fontWeight: 500, fontSize: size.brand, letterSpacing: "0.3em", color: color.ivory }}>
      ARAI MANASQYZY
    </div>
  );
};
