import { CSSProperties, ReactNode } from "react";
import { interpolateColors, useCurrentFrame } from "remotion";
import { at, GOLD, life, ramp, SANS, SERIF, WHITE } from "./lib";
const SHADOW = "0 2px 5px rgba(8,14,26,.6), 0 4px 30px rgba(8,14,26,.65)";
const base: CSSProperties = { position: "absolute", left: 90, right: 90, textAlign: "center", color: WHITE, textShadow: SHADOW };

type W = string | [text: string, spokenAt: number]; // [сөз, айтылған сәті] — алтын акцент
export const Caption = ({ from, to, lines }: { from: number; to: number; lines: W[][] }) => {
  const f = useCurrentFrame(), a = at(from), b = at(to);
  if (f < a - 1 || f > b) return null;
  return (
    <div style={{ ...base, top: 1400, height: 160, display: "flex", flexDirection: "column", justifyContent: "center", opacity: life(f, a - 1, b, 4, 4), fontFamily: SANS, fontWeight: 600, fontSize: 60, lineHeight: 1.28, letterSpacing: "-0.01em" }}>
      {lines.map((l, i) => (
        <div key={i}>
          {l.map((w, j) => {
            if (typeof w === "string") return <span key={j}>{w} </span>;
            const p = ramp(f, at(w[1]) - 1, 9);
            return <span key={j} style={{ display: "inline-block", whiteSpace: "pre", color: interpolateColors(p, [0, 1], [WHITE, GOLD]), fontWeight: 700, transform: `scale(${1 + 0.05 * Math.sin(p * Math.PI)})` }}>{w[0] + " "}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

/** Экран жоғарысындағы бос аймаққа арналған тақырып */
export const Title = ({ from, to, top, children, out = 9 }: { from: number; to: number; top: number; children: ReactNode; out?: number }) => {
  const f = useCurrentFrame(), a = at(from), b = at(to);
  if (f < a || f > b) return null;
  return <div style={{ ...base, top, opacity: ramp(f, b - out, out, 1, 0) }}>{children}</div>;
};
export const Line = ({ t, dur = 12, size, gold, serif, italic, weight, upper, blur = 6, style, children }: { t: number; dur?: number; size: number; gold?: boolean; serif?: boolean; italic?: boolean; weight?: number; upper?: boolean; blur?: number; style?: CSSProperties; children: ReactNode }) => {
  const p = ramp(useCurrentFrame(), t < 0 ? t : at(t), dur);
  return (
    <div style={{ fontFamily: serif ? SERIF : SANS, fontStyle: italic ? "italic" : "normal", fontWeight: weight ?? (serif ? 500 : 700), fontSize: size, lineHeight: 1.16, whiteSpace: "nowrap", letterSpacing: upper ? "0.01em" : "-0.01em", color: gold ? GOLD : WHITE, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, filter: p < 1 ? `blur(${(1 - p) * blur}px)` : undefined, ...style }}>{children}</div>
  );
};
