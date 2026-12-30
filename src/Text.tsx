import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { PAGES, type Page, type Word } from "./timeline";

const GOLD = "#D6B57A";
const IVORY = "#F7F4EE";
const WHITE = "#FFFFFF";
const NAVY = "16,28,48";
const SERIF = "NotoSerifDisplay";
const SANS = "Onest";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);

/** Instagram-safe text box: clear of the bottom caption area and of the right-hand buttons */
const Box: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 1305 }) => (
  <div
    style={{
      position: "absolute", left: 90, width: 860, top, height: 1585 - top,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center",
    }}
  >
    {children}
  </div>
);

type Mode = "fade" | "mask";
const Line: React.FC<{ p: Page; i: number; mode: Mode; color: string; style?: React.CSSProperties }> = ({ p, i, mode, color, style }) => {
  const f = useCurrentFrame() + p.from;
  let k = 0;
  return (
    <div style={{ whiteSpace: "nowrap", ...style }}>
      {p.lines[i].split(" ").map((t, n) => {
        const isWord = /\p{L}/u.test(t);
        const w: Word = p.words[i][Math.min(k, p.words[i].length - 1)];
        if (isWord) k++;
        const r = interpolate(f, [w.from - 3, w.from + (mode === "mask" ? 9 : 4)], [0, 1], { ...clamp, easing: out });
        const c = p.gold?.includes(t) ? GOLD : color;
        return (
          <React.Fragment key={n}>
            {n ? " " : null}
            <span
              style={{
                display: "inline-block", color: c, opacity: mode === "mask" ? Math.min(1, r * 3) : r,
                // clip box is padded so Қ, Ң, Ұ descenders and Ө, Й tops are never cut
                clipPath: mode === "mask" && r < 1 ? "inset(-0.15em -0.2em -0.02em -0.2em)" : undefined,
              }}
            >
              <span style={{ display: "inline-block", transform: `translateY(${(1 - r) * (mode === "mask" ? 0.75 : 0.14)}em)` }}>{t}</span>
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const shadow = `0 2px 22px rgba(${NAVY},.75), 0 1px 3px rgba(${NAVY},.6)`;
const serif = (size: number): React.CSSProperties => ({
  fontFamily: SERIF, fontWeight: 650, fontSize: size, lineHeight: 1.17, letterSpacing: "-0.005em", textShadow: shadow,
});

const Caption: React.FC<{ p: Page }> = ({ p }) => (
  <Box>
    {p.lines.map((_, i) => (
      <Line key={i} p={p} i={i} mode="fade" color={WHITE}
        style={{ fontFamily: SANS, fontWeight: 650, fontSize: 66, lineHeight: 1.22, letterSpacing: "-0.01em", textShadow: shadow }} />
    ))}
  </Box>
);

const Hero: React.FC<{ p: Page }> = ({ p }) => (
  <Box>
    {p.lines.map((l, i) => {
      // hook: the second half of the thought is set clearly larger than the first
      const size = l === "білмейсіз." ? 150 : l === "не істейсіз?" ? 124 : p.size!;
      return <Line key={i} p={p} i={i} mode="mask" color={IVORY} style={serif(size)} />;
    })}
  </Box>
);

const Thought: React.FC<{ p: Page }> = ({ p }) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: out });
  const glass = { background: `rgba(${NAVY},.66)`, border: "1.5px solid rgba(247,244,238,.30)" };
  return (
    <Box>
      <div style={{ opacity: r, transform: `scale(${0.93 + 0.07 * r})`, position: "relative", padding: "30px 56px 36px", borderRadius: 64, ...glass }}>
        {/* thought trail, pointing up towards her */}
        <div style={{ position: "absolute", left: 96, top: -32, width: 24, height: 24, borderRadius: 24, ...glass }} />
        <div style={{ position: "absolute", left: 82, top: -58, width: 14, height: 14, borderRadius: 14, ...glass }} />
        {p.lines.map((_, i) => (
          <Line key={i} p={p} i={i} mode="fade" color={IVORY} style={{ ...serif(70), fontWeight: 560, textShadow: "none" }} />
        ))}
      </div>
    </Box>
  );
};

const Strike: React.FC<{ p: Page }> = ({ p }) => {
  const f = useCurrentFrame() + p.from;
  const go = p.words[2][0].from;
  return (
    <Box>
      {[0, 1].map((i) => {
        const s = interpolate(f, [go - 2 + i * 4, go + 10 + i * 4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        return (
          <div key={i} style={{ position: "relative", opacity: 1 - 0.42 * s }}>
            <Line p={p} i={i} mode="mask" color={IVORY} style={serif(p.size!)} />
            <div style={{ position: "absolute", left: -10, right: -10, top: "56%", height: 5, borderRadius: 5, background: GOLD, transformOrigin: "left", transform: `scaleX(${s})` }} />
          </div>
        );
      })}
      <Line p={p} i={2} mode="mask" color={GOLD} style={{ ...serif(96), marginTop: 4 }} />
    </Box>
  );
};

/** The key thought of the film: one still composition, one soft light, nothing else */
const Main: React.FC<{ p: Page }> = ({ p }) => {
  const f = useCurrentFrame() + p.from;
  const key = p.words[2][0].from;
  const glow = interpolate(f, [key - 2, key + 18], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const small = { ...serif(66), fontWeight: 560 };
  return (
    <Box top={1262}>
      <div style={{ position: "absolute", left: -110, right: -110, top: 10, bottom: -40, opacity: 0.34 * glow, background: "radial-gradient(ellipse 50% 50% at 50% 55%, rgba(214,181,122,.9), rgba(214,181,122,0))" }} />
      <div style={{ display: "flex", gap: 18, position: "relative" }}>
        <Line p={p} i={0} mode="mask" color={WHITE} style={{ ...small, fontWeight: 680 }} />
        <Line p={p} i={1} mode="mask" color={IVORY} style={small} />
      </div>
      <Line p={p} i={2} mode="mask" color={GOLD}
        style={{ ...serif(168), textTransform: "uppercase", lineHeight: 1.08, letterSpacing: "0.005em", position: "relative", transform: `scale(${0.985 + 0.015 * glow})`, textShadow: `0 0 ${46 * glow}px rgba(214,181,122,.42), ${shadow}` }} />
      <Line p={p} i={3} mode="mask" color={IVORY} style={{ ...small, position: "relative" }} />
    </Box>
  );
};

const Bubble: React.FC<{ size: number; draw: number }> = ({ size, draw }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{ flex: "none" }}>
    <path d="M24 6C13 6 5 13.2 5 22.4c0 5 2.4 9.3 6.300 12.200L10 42l8.200-4c1.900.4 3.800.7 5.800.7 11 0 19-7.200 19-16.300S35 6 24 6Z"
      stroke={GOLD} strokeWidth={2.6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    {[16, 24, 32].map((x, i) => (
      <circle key={x} cx={x} cy={22.5} r={2.2} fill={GOLD} opacity={interpolate(draw, [0.6 + i * 0.12, 0.75 + i * 0.12], [0, 1], clamp)} />
    ))}
  </svg>
);

const Comment: React.FC<{ p: Page }> = ({ p }) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: out });
  const draw = interpolate(f, [2, 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <Box>
      <div style={{ opacity: r, transform: `translateY(${(1 - r) * 26}px)`, display: "flex", alignItems: "center", gap: 32, padding: "32px 50px 34px 40px", borderRadius: 48, background: `rgba(${NAVY},.74)`, border: "1.5px solid rgba(214,181,122,.55)", textAlign: "left" }}>
        <Bubble size={104} draw={draw} />
        <div>
          {p.lines.map((_, i) => (
            <Line key={i} p={p} i={i} mode="fade" color={WHITE} style={{ fontFamily: SANS, fontWeight: 620, fontSize: 57, lineHeight: 1.25, letterSpacing: "-0.01em" }} />
          ))}
        </div>
      </div>
    </Box>
  );
};

const KINDS = { caption: Caption, hero: Hero, thought: Thought, strike: Strike, main: Main, comment: Comment };

const PageView: React.FC<{ p: Page; cutToNext: boolean }> = ({ p, cutToNext }) => {
  const f = useCurrentFrame();
  const len = p.to - p.from;
  const fade = p.kind === "comment" ? 1 : interpolate(f, [len - (cutToNext ? 3 : 7), len], [1, 0], clamp);
  const View = KINDS[p.kind];
  return <AbsoluteFill style={{ opacity: fade }}><View p={p} /></AbsoluteFill>;
};

export const Text: React.FC = () => (
  <>
    {PAGES.map((p, i) => (
      <Sequence key={i} from={p.from} durationInFrames={p.to - p.from} name={p.lines.join(" ")}>
        <PageView p={p} cutToNext={PAGES[i + 1]?.from === p.to} />
      </Sequence>
    ))}
  </>
);
