// Reusable cinematic building blocks. Everything is driven only by the
// current frame and fixed seeds, so renders are 100% deterministic.
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "./config";
import { serif } from "./fonts";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** 0→1 progress between two frames with cinematic easing. */
export const prog = (frame: number, from: number, to: number, ease = easeInOut) =>
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing: ease });

// ─── Metallic gold ─────────────────────────────────────────────
export const GOLD_GRADIENT =
  "linear-gradient(180deg, #FFF8DC 0%, #F4DEAA 20%, #EBCB74 36%, #D4AF37 48%, #A47F25 55%, #D9B44A 66%, #F4DEAA 84%, #C99A35 100%)";

const extrude = (depth: number, glow = 0.35) => {
  const layers: string[] = [];
  for (let i = 1; i <= depth; i++) {
    const l = Math.max(8, 30 - i * 1.4);
    layers.push(`0 ${i}px 0 hsl(40 62% ${l}%)`);
  }
  layers.push(`0 ${depth + 10}px 26px rgba(0,0,0,0.85)`);
  layers.push(`0 0 46px rgba(212,175,55,${glow})`);
  return layers.join(",");
};

/** One metallic glyph/word: extruded body + gradient face + light sweep. */
export const GoldFace: React.FC<{
  children: string;
  depth?: number;
  shine?: number; // 0..1 extra brightness (light sweep)
  glow?: number;
  style?: React.CSSProperties;
}> = ({ children, depth = 6, shine = 0, glow = 0.35, style }) => (
  <span style={{ position: "relative", display: "inline-block", ...style }}>
    <span
      aria-hidden
      style={{ position: "absolute", left: 0, top: 0, color: "#3b2807", textShadow: extrude(depth, glow) }}
    >
      {children}
    </span>
    <span
      style={{
        position: "relative",
        backgroundImage: GOLD_GRADIENT,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        filter: `brightness(${1 + shine * 0.9}) saturate(${1 + shine * 0.2})`,
      }}
    >
      {children}
    </span>
  </span>
);

/**
 * Elegant letter-by-letter reveal (fade + blur + rise) with a metallic
 * light sweep that travels across the letters afterwards.
 */
export const RevealText: React.FC<{
  text: string;
  start: number; // frame
  stagger?: number; // frames between letters
  letterDur?: number;
  sweepAt?: number; // frame the light sweep starts
  sweepDur?: number;
  gold?: boolean;
  depth?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  start,
  stagger = 1.6,
  letterDur = 22,
  sweepAt,
  sweepDur = 40,
  gold = true,
  depth = 4,
  color = COLORS.champagne,
  style,
}) => {
  const frame = useCurrentFrame();
  const chars = Array.from(text);
  const n = chars.length;
  const sweepStart = sweepAt ?? start + n * stagger + 6;
  const sweepPos = interpolate(frame, [sweepStart, sweepStart + sweepDur], [-0.25, 1.25], clamp);
  const words: { ch: string; i: number }[][] = [[]];
  chars.forEach((ch, i) => {
    if (ch === " ") words.push([]);
    else words[words.length - 1].push({ ch, i });
  });
  const glyph = (ch: string, i: number) => {
    const p = prog(frame, start + i * stagger, start + i * stagger + letterDur, easeOut);
    const shine = Math.exp(-(((i + 0.5) / n - sweepPos) ** 2) / 0.012);
    const s: React.CSSProperties = {
      display: "inline-block",
      opacity: p,
      filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined,
      transform: `translateY(${(1 - p) * 26}px) scale(${1.12 - 0.12 * p})`,
    };
    return gold ? (
      <span key={i} style={s}>
        <GoldFace depth={depth} shine={shine}>{ch}</GoldFace>
      </span>
    ) : (
      <span
        key={i}
        style={{
          ...s,
          color,
          textShadow: `0 4px 18px rgba(0,0,0,0.9), 0 0 ${24 + shine * 30}px rgba(244,222,170,${0.25 + shine * 0.5})`,
        }}
      >
        {ch}
      </span>
    );
  };
  return (
    <div style={{ fontFamily: serif, textAlign: "center", ...style }}>
      {words.map((w, wi) => (
        <React.Fragment key={wi}>
          <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>{w.map((g) => glyph(g.ch, g.i))}</span>
          {wi < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </div>
  );
};

// ─── Velvet curtain ────────────────────────────────────────────
/** Procedural velvet: soft folds, fibre texture and light fall-off. */
export const Velvet: React.FC<{
  width: number;
  height: number;
  seed: string;
  sway?: number;
  folds?: number;
}> = ({ width, height, seed, sway = 0, folds = 7 }) => {
  const frame = useCurrentFrame();
  const id = `v-${seed}`;
  const ws = Array.from({ length: folds }, (_, i) => 0.7 + random(`${seed}-w-${i}`) * 0.6);
  const total = ws.reduce((a, b) => a + b, 0);
  let x = 0;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: "block" }}>
      <defs>
        <linearGradient id={`${id}-fold`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#0d0205" />
          <stop offset="0.22" stopColor="#2a0710" />
          <stop offset="0.45" stopColor="#6a1429" />
          <stop offset="0.55" stopColor="#7e1a32" />
          <stop offset="0.75" stopColor={COLORS.velvet} />
          <stop offset="1" stopColor="#0d0205" />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.75" />
          <stop offset="0.25" stopColor="#000" stopOpacity="0.1" />
          <stop offset="0.75" stopColor="#000" stopOpacity="0.15" />
          <stop offset="1" stopColor="#000" stopOpacity="0.8" />
        </linearGradient>
        <filter id={`${id}-fibre`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.012" numOctaves="2" seed="7" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.22" />
          </feComponentTransfer>
        </filter>
      </defs>
      <rect width={width} height={height} fill="#12030a" />
      {ws.map((w, i) => {
        const fw = (w / total) * width;
        const wobble = Math.sin(frame / 38 + i * 1.7) * sway;
        const r = (
          <rect key={i} x={x - fw * 0.08 + wobble} y={-10} width={fw * 1.16} height={height + 20} fill={`url(#${id}-fold)`} />
        );
        x += fw;
        return r;
      })}
      <rect width={width} height={height} filter={`url(#${id}-fibre)`} style={{ mixBlendMode: "overlay" }} />
      <rect width={width} height={height} fill={`url(#${id}-shade)`} />
    </svg>
  );
};

/** Two curtain halves that open (0 = closed, 1 = fully open). */
export const Curtains: React.FC<{ open: number; sway?: number }> = ({ open, sway = 4 }) => {
  const { width, height } = useVideoConfig();
  const half = width / 2 + 40;
  const gather = 1 - 0.55 * open;
  const shift = open * (half * 0.86);
  const panel = (side: "left" | "right") => (
    <div
      style={{
        position: "absolute",
        top: 0,
        [side]: 0,
        width: half,
        height,
        transformOrigin: side === "left" ? "left center" : "right center",
        transform: `translateX(${side === "left" ? -shift : shift}px) scaleX(${gather})`,
        boxShadow: open > 0 ? "0 0 120px 40px rgba(0,0,0,0.85)" : undefined,
      }}
    >
      <Velvet width={half} height={height} seed={side} sway={sway} folds={side === "left" ? 7 : 8} />
    </div>
  );
  return (
    <AbsoluteFill>
      {panel("left")}
      {panel("right")}
    </AbsoluteFill>
  );
};

// ─── Light ─────────────────────────────────────────────────────
/** Volumetric spotlight cone from above. */
export const Beam: React.FC<{
  x?: number; // % of width at the source
  angle?: number; // degrees of tilt
  topWidth?: number;
  bottomWidth?: number;
  intensity?: number;
  color?: string;
  blur?: number;
  length?: number; // % of height
}> = ({
  x = 50,
  angle = 0,
  topWidth = 60,
  bottomWidth = 760,
  intensity = 1,
  color = "255,226,160",
  blur = 22,
  length = 100,
}) => {
  const { width, height } = useVideoConfig();
  const h = (height * length) / 100;
  const cx = (width * x) / 100;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      {[1, 0.45].map((k, idx) => {
        const tw = topWidth * (idx ? 2.2 : 1);
        const bw = bottomWidth * (idx ? 1.5 : 1);
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: cx - bw / 2,
              top: -40,
              width: bw,
              height: h,
              transformOrigin: "50% 0%",
              transform: `rotate(${angle}deg)`,
              clipPath: `polygon(${50 - (tw / bw) * 50}% 0%, ${50 + (tw / bw) * 50}% 0%, 100% 100%, 0% 100%)`,
              background: `linear-gradient(180deg, rgba(${color},${0.55 * intensity * k}) 0%, rgba(${color},${0.22 * intensity * k}) 45%, rgba(${color},0) 100%)`,
              filter: `blur(${blur * (idx ? 2 : 1)}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Soft pool of light (radial). */
export const LightPool: React.FC<{
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  intensity?: number;
  color?: string;
  blend?: React.CSSProperties["mixBlendMode"];
}> = ({ x = 50, y = 50, w = 60, h = 40, intensity = 1, color = "255,214,140", blend = "screen" }) => (
  <AbsoluteFill
    style={{
      mixBlendMode: blend,
      background: `radial-gradient(ellipse ${w}% ${h}% at ${x}% ${y}%, rgba(${color},${0.75 * intensity}) 0%, rgba(${color},${0.25 * intensity}) 40%, rgba(${color},0) 75%)`,
    }}
  />
);

/** Golden floating dust with depth-of-field (blurred near/far particles). */
export const GoldDust: React.FC<{
  count?: number;
  seed?: string;
  opacity?: number;
  speed?: number;
  area?: { x: number; y: number; w: number; h: number }; // in %
}> = ({ count = 70, seed = "dust", opacity = 1, speed = 1, area = { x: 0, y: 0, w: 100, h: 100 } }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity }}>
      {Array.from({ length: count }, (_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const z = r("z"); // 0 = far, 1 = near
        const size = 2 + z * z * 16;
        const blur = Math.abs(z - 0.45) * 9;
        const vy = (6 + r("vy") * 14) * (0.4 + z) * speed;
        const span = (area.h / 100) * height + 200;
        const y0 = (area.y / 100) * height + r("y") * span;
        const y = ((((y0 - (frame * vy) / 30) % span) + span) % span) + (area.y / 100) * height - 100;
        const x = (area.x / 100) * width + r("x") * (area.w / 100) * width + Math.sin(frame / (40 + r("p") * 50) + r("ph") * 6) * 30 * (0.5 + z);
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(frame / (12 + r("t") * 25) + r("tp") * 6));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(255,244,214,1) 0%, rgba(232,192,99,0.9) 35%, rgba(212,175,55,0) 70%)",
              opacity: tw * (0.35 + 0.65 * (1 - Math.abs(z - 0.5))),
              filter: `blur(${blur}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Drifting atmospheric fog / haze. */
export const Fog: React.FC<{ opacity?: number; y?: number; color?: string; seed?: string }> = ({
  opacity = 0.35,
  y = 70,
  color = "230,210,190",
  seed = "fog",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "screen" }}>
      {Array.from({ length: 6 }, (_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const w = width * (0.8 + r("w") * 0.9);
        const h = height * (0.12 + r("h") * 0.12);
        const dir = i % 2 ? 1 : -1;
        const x = -w * 0.3 + r("x") * width + dir * frame * (0.4 + r("s") * 0.8);
        const yy = (height * y) / 100 + (r("y") - 0.5) * height * 0.35 - h / 2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - w / 2,
              top: yy,
              width: w,
              height: h,
              borderRadius: "50%",
              background: `radial-gradient(ellipse at center, rgba(${color},0.55) 0%, rgba(${color},0) 70%)`,
              filter: "blur(40px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Animated film grain (new seed every frame). */
export const FilmGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.09 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width={width} height={height}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 97} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Vignette + premium burgundy/gold colour grade. */
export const Grade: React.FC<{ vignette?: number }> = ({ vignette = 0.85 }) => (
  <>
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, rgba(53,10,22,0.35) 0%, rgba(0,0,0,0) 40%, rgba(24,5,9,0.45) 100%)",
        mixBlendMode: "soft-light",
      }}
    />
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 40%, rgba(8,8,8,${vignette}) 100%)`,
      }}
    />
  </>
);

/** Full-bleed photo with camera move and depth-of-field blur. */
export const Photo: React.FC<{
  src: string;
  scale?: number;
  x?: number;
  y?: number;
  blur?: number;
  brightness?: number;
  saturate?: number;
  origin?: string;
  style?: React.CSSProperties;
}> = ({ src, scale = 1, x = 0, y = 0, blur = 0, brightness = 1, saturate = 1, origin = "50% 50%", style }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Img
      src={staticFile(src)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transformOrigin: origin,
        transform: `translate(${x}px, ${y}px) scale(${scale})`,
        filter: `blur(${blur}px) brightness(${brightness}) saturate(${saturate}) contrast(1.06)`,
        ...style,
      }}
    />
  </AbsoluteFill>
);

/** Brief golden flash / bloom on impacts. */
export const Flash: React.FC<{ at: number; dur?: number; strength?: number }> = ({ at, dur = 18, strength = 0.8 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at - 2, at, at + dur], [0, strength, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  if (o <= 0) return null;
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        mixBlendMode: "screen",
        background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(255,236,190,1) 0%, rgba(212,175,55,0.5) 45%, rgba(0,0,0,0) 80%)",
      }}
    />
  );
};
