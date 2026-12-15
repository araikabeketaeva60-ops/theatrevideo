import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { COLORS, EVENTS, IMAGES, SAFE, TEXT, f } from "./config";
import { sans, serif } from "./fonts";
import {
  Beam,
  Curtains,
  Flash,
  Fog,
  GoldDust,
  GoldFace,
  GOLD_GRADIENT,
  LightPool,
  Photo,
  RevealText,
  Velvet,
  clamp,
  easeInOut,
  easeOut,
  prog,
} from "./fx";

/** Every scene receives the absolute frame where its Sequence starts. */
type SceneProps = { start: number };
/** absolute seconds → frame local to the scene */
const useLocal = (start: number) => (sec: number) => f(sec) - start;

const TextBlock: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", left: SAFE.side, right: SAFE.side, top }}>{children}</div>
);

// ═══ SCENE 1 — black → velvet curtain, narrow golden spotlight ═══
export const Scene1: React.FC<SceneProps> = ({ start }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = useLocal(start);
  const reveal = prog(frame, f(0.2), f(2.6));
  const spot = prog(frame, f(0.8), f(3.4));
  const push = interpolate(frame, [0, f(5.5)], [1.0, 1.1], { ...clamp, easing: Easing.out(Easing.sin) });
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, opacity: reveal }}>
        <Velvet width={width} height={height} seed="s1" folds={11} sway={3} />
        <AbsoluteFill style={{ background: "rgba(0,0,0,0.55)" }} />
        <LightPool x={50} y={47} w={20 + 30 * spot} h={14 + 20 * spot} intensity={0.95 * spot} />
        <Beam x={50} topWidth={30} bottomWidth={340 + 260 * spot} intensity={0.75 * spot} length={70} />
        <Fog opacity={0.18 * reveal} y={78} seed="s1fog" />
      </AbsoluteFill>
      <GoldDust count={60} seed="s1" opacity={reveal} speed={0.6} />
      <TextBlock top={790}>
        <RevealText text={TEXT.scene1} start={L(EVENTS.s1Text)} stagger={2.2} letterDur={26} depth={4} style={{ fontSize: 112, fontWeight: 700, lineHeight: 1.15 }} />
      </TextBlock>
    </AbsoluteFill>
  );
};

// ═══ SCENE 2 — empty stage, single chair, spotlight switches on ═══
export const Scene2: React.FC<SceneProps> = ({ start }) => {
  const frame = useCurrentFrame();
  const L = useLocal(start);
  const on = L(EVENTS.spotlightOn);
  // filament flicker, then steady
  const flick = frame < on ? 0 : frame < on + 6 ? [0.7, 0.2, 0.9, 0.5, 1, 0.85][frame - on] : 1;
  const lit = 0.16 + 0.84 * flick;
  const t = prog(frame, 0, L(10.6), (x) => x);
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      {/* parallax: background drifts one way, fog the other */}
      <Photo src={IMAGES.scene2} scale={1.16 - 0.08 * t} x={-14 + 28 * t} brightness={lit} saturate={0.85} origin="50% 60%" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(212,175,55,0.10), rgba(53,10,22,0.25))", mixBlendMode: "color" }} />
      <Beam x={50 + 2 * t} topWidth={40} bottomWidth={680} intensity={0.5 * flick} length={85} />
      <Fog opacity={0.3} y={76} seed="s2fog" />
      <AbsoluteFill style={{ transform: `translateX(${-30 * t}px)` }}>
        <GoldDust count={55} seed="s2" area={{ x: 25, y: 0, w: 50, h: 85 }} opacity={0.35 + 0.65 * flick} speed={0.5} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,8,0.55) 0%, rgba(8,8,8,0) 42%)" }} />
      <TextBlock top={380}>
        <RevealText text={TEXT.scene2} start={L(EVENTS.s2Text)} stagger={1.8} letterDur={24} style={{ fontSize: 106, fontWeight: 700, lineHeight: 1.15 }} />
      </TextBlock>
    </AbsoluteFill>
  );
};

// ─── a sheet of script paper with handwriting ───
const Sheet: React.FC<{ seed: number }> = ({ seed }) => (
  <svg width={560} height={760} viewBox="0 0 560 760">
    <defs>
      <linearGradient id={`paper-${seed}`} x1="0" x2="1">
        <stop offset="0" stopColor="#5a3f22" />
        <stop offset="0.45" stopColor="#a88458" />
        <stop offset="0.8" stopColor="#8c6a42" />
        <stop offset="1" stopColor="#4a321a" />
      </linearGradient>
      <radialGradient id={`burn-${seed}`} cx="0.5" cy="0.45" r="0.75">
        <stop offset="0.55" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#1a0d05" stopOpacity="0.85" />
      </radialGradient>
      <filter id={`tex-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed={seed * 11} />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.35" />
        </feComponentTransfer>
      </filter>
    </defs>
    <rect width="560" height="760" rx="4" fill={`url(#paper-${seed})`} />
    <rect width="560" height="760" filter={`url(#tex-${seed})`} style={{ mixBlendMode: "multiply" }} />
    {Array.from({ length: 17 }, (_, i) => {
      const y = 80 + i * 38;
      let d = `M 50 ${y}`;
      for (let x = 50; x < 500 - ((i * 37 + seed * 13) % 120); x += 14) {
        d += ` q 7 ${-9 - ((x + i + seed) % 5)} 14 0`;
      }
      return <path key={i} d={d} fill="none" stroke="#24130a" strokeWidth="2.4" opacity="0.6" />;
    })}
    <rect width="560" height="760" fill={`url(#burn-${seed})`} />
  </svg>
);

// ═══ SCENE 3 — script pages, notes, pen; pages turn on the sound ═══
export const Scene3: React.FC<SceneProps> = ({ start }) => {
  const frame = useCurrentFrame();
  const L = useLocal(start);
  const t = prog(frame, 0, L(15.6), (x) => x);
  const focus = interpolate(frame, [0, L(11.4)], [7, 1.5], { ...clamp, easing: easeInOut });
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <Photo src={IMAGES.scene3} scale={1.06 + 0.1 * t} y={30 - 60 * t} blur={focus} brightness={0.88} saturate={0.9} origin="45% 60%" />
      <LightPool x={30} y={18} w={40} h={25} intensity={0.35} color="255,190,110" />
      {/* foreground pages (shallow depth of field) */}
      <AbsoluteFill style={{ perspective: 1600 }}>
        {EVENTS.pageTurns.map((sec, i) => {
          const a = L(sec);
          const p = prog(frame, a, a + 20, Easing.bezier(0.45, 0, 0.25, 1));
          const vis = interpolate(frame, [a - 4, a, a + 20, a + 30], [0, 1, 1, 0], clamp);
          if (vis <= 0) return null;
          const shade = Math.sin(p * Math.PI);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 560 - i * 40,
                top: 1240 + i * 30,
                width: 560,
                height: 760,
                transformOrigin: "0% 50%",
                transform: `rotateY(${-p * 178}deg) rotateZ(${-4 + i * 3}deg)`,
                opacity: 0.8 * vis,
                filter: `blur(${6 + shade * 3}px) brightness(${0.85 - shade * 0.4})`,
                boxShadow: "0 30px 80px rgba(0,0,0,0.7)",
              }}
            >
              <Sheet seed={i + 1} />
            </div>
          );
        })}
      </AbsoluteFill>
      <GoldDust count={40} seed="s3" opacity={0.7} speed={0.35} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,8,0.85) 0%, rgba(8,8,8,0.55) 30%, rgba(8,8,8,0) 52%)" }} />
      <TextBlock top={330}>
        <RevealText text={TEXT.scene3} start={L(EVENTS.s3Text)} stagger={1.4} letterDur={22} style={{ fontSize: 98, fontWeight: 700, lineHeight: 1.15 }} />
      </TextBlock>
    </AbsoluteFill>
  );
};

// ═══ SCENE 4 — lonely child → silence → «Тастамашы, ана» ═══
export const Scene4: React.FC<SceneProps> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLocal(start);
  const silence = L(EVENTS.silenceFrom);
  const hit = L(EVENTS.titleHit);
  const t = prog(frame, 0, silence, (x) => x);
  const darken = interpolate(frame, [0, silence - 8, silence], [1, 0.45, 0], clamp);
  const childOpacity = interpolate(frame, [silence - 6, silence], [1, 0], clamp);
  const title = spring({ frame: frame - hit, fps, config: { damping: 30, stiffness: 60, mass: 1.2 } });
  const after = prog(frame, hit, hit + f(3.2), (x) => x);
  const mother = interpolate(frame, [hit, hit + 22], [0, 1], { ...clamp, easing: easeOut });
  const titleSize = 136;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <AbsoluteFill style={{ opacity: childOpacity }}>
        <Photo src={IMAGES.scene4} scale={1.04 + 0.14 * t} brightness={0.95 * darken + 0.05} saturate={0.85} origin="50% 58%" />
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse ${70 - 30 * t}% ${55 - 22 * t}% at 50% 58%, rgba(0,0,0,0) 30%, rgba(8,8,8,${0.6 + 0.35 * t}) 100%)`,
          }}
        />
        <Fog opacity={0.22} y={85} seed="s4fog" />
      </AbsoluteFill>

      {/* the title reveal */}
      {frame >= hit - 2 ? (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              left: -60,
              right: -60,
              top: 210,
              height: 1000,
              opacity: mother * 0.95,
              transform: `scale(${1.08 + 0.06 * after})`,
              WebkitMaskImage: "radial-gradient(ellipse 60% 58% at 50% 50%, #000 45%, transparent 100%)",
              maskImage: "radial-gradient(ellipse 60% 58% at 50% 50%, #000 45%, transparent 100%)",
            }}
          >
            <Img src={staticFile(IMAGES.motherChild)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.9) contrast(1.08)" }} />
          </div>
          <LightPool x={50} y={38} w={45} h={25} intensity={0.25 * mother} />
          <GoldDust count={70} seed="s4" opacity={mother} speed={0.45} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,8,0) 45%, rgba(8,8,8,0.8) 62%, rgba(8,8,8,0.8) 82%, rgba(8,8,8,0) 100%)" }} />
          <div
            style={{
              position: "absolute",
              left: 40,
              right: 40,
              top: 1060,
              textAlign: "center",
              fontFamily: serif,
              fontWeight: 700,
              fontSize: titleSize,
              lineHeight: 1.0,
              opacity: Math.min(1, title * 1.4),
              transform: `scale(${1.25 - 0.25 * title + 0.04 * after})`,
              filter: title < 0.9 ? `blur(${(1 - title) * 16}px)` : undefined,
            }}
          >
            <RevealText text={TEXT.title} start={hit} stagger={0.8} letterDur={14} depth={8} sweepAt={hit + 30} sweepDur={50} />
          </div>
          <Flash at={hit} dur={26} strength={0.9} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ═══ SCENE 5 — monumental 3D metallic «77» + three phrases ═══
const Number77: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLocal(start);
  const a = L(EVENTS.number77);
  const s = spring({ frame: frame - a, fps, config: { damping: 18, stiffness: 70, mass: 1.1 } });
  const t = prog(frame, a, L(32), (x) => x);
  const sweep = interpolate((frame - a) % 75, [10, 55], [-0.3, 1.3], clamp);
  const ry = -28 * (1 - s) + 10 * Math.sin(t * Math.PI * 0.9) - 4;
  const rx = 8 - 5 * t;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, height: 640, perspective: 1400, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateY(${ry}deg) rotateX(${rx}deg) scale(${(2.6 - 1.6 * s) * (1 + 0.05 * t)})`,
          opacity: Math.min(1, s * 2),
          fontFamily: serif,
          fontWeight: 700,
          fontSize: 600,
          lineHeight: 1,
          letterSpacing: -20,
        }}
      >
        <span style={{ position: "relative", display: "inline-block" }}>
          <GoldFace depth={22} glow={0.55}>
            {TEXT.number}
          </GoldFace>
          {/* moving light reflection */}
          <span
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              backgroundImage: `linear-gradient(100deg, rgba(255,255,255,0) ${sweep * 100 - 14}%, rgba(255,250,230,0.95) ${sweep * 100}%, rgba(255,255,255,0) ${sweep * 100 + 14}%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              mixBlendMode: "screen",
            }}
          >
            {TEXT.number}
          </span>
        </span>
      </div>
    </div>
  );
};

export const Scene5: React.FC<SceneProps> = ({ start }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = useLocal(start);
  const a = L(EVENTS.number77);
  const lights = prog(frame, a - 6, a + 10, easeOut);
  const t = prog(frame, 0, L(32.4), (x) => x);
  const swing = (k: number) => Math.sin(frame / 34 + k) * 14;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <AbsoluteFill style={{ transform: `scale(${1.04 + 0.06 * t})` }}>
        <Velvet width={width} height={height} seed="s5" folds={12} sway={4} />
        <AbsoluteFill style={{ background: `rgba(8,8,8,${0.75 - 0.35 * lights})` }} />
        <LightPool x={50} y={40} w={55} h={32} intensity={0.55 * lights} />
        <Beam x={22} angle={swing(0) - 18} topWidth={30} bottomWidth={520} intensity={0.55 * lights} />
        <Beam x={78} angle={swing(2) + 18} topWidth={30} bottomWidth={520} intensity={0.55 * lights} />
        <Beam x={50} angle={swing(4) * 0.4} topWidth={40} bottomWidth={760} intensity={0.45 * lights} />
        <Fog opacity={0.3} y={82} seed="s5fog" />
      </AbsoluteFill>
      <GoldDust count={80} seed="s5" opacity={lights} speed={0.8} />
      {/* motion blur only around the fast entrance of the number */}
      {frame >= a - 2 && frame < a + 24 ? (
        <CameraMotionBlur samples={6} shutterAngle={200}>
          <Number77 start={start} />
        </CameraMotionBlur>
      ) : (
        <Number77 start={start} />
      )}
      {TEXT.phrases.map((ph, i) => {
        const at = L(EVENTS.phrases[i]);
        const line = prog(frame, at, at + 22, easeOut);
        return (
          <div key={ph} style={{ position: "absolute", left: SAFE.side, right: SAFE.side, top: 1040 + i * 140, textAlign: "center" }}>
            <div
              style={{
                height: 2,
                width: `${line * 46}%`,
                margin: "0 auto 18px",
                background: "linear-gradient(90deg, transparent, #D4AF37, transparent)",
                opacity: 0.85,
              }}
            />
            <RevealText text={ph} start={at} stagger={1.2} letterDur={16} depth={3} style={{ fontSize: 100, fontWeight: 700, lineHeight: 1 }} />
          </div>
        );
      })}
      <Flash at={a} dur={20} strength={0.85} />
      {EVENTS.phrases.map((p) => (
        <Flash key={p} at={L(p)} dur={12} strength={0.25} />
      ))}
    </AbsoluteFill>
  );
};

// ═══ SCENE 6 — curtains open, logo, theatre name, «ЖУЫРДА» ═══
export const Scene6: React.FC<SceneProps> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLocal(start);
  const o = L(EVENTS.curtainOpen);
  const open = prog(frame, o, o + f(3), Easing.bezier(0.5, 0, 0.2, 1));
  const t = prog(frame, o, L(40), (x) => x);
  const logo = spring({ frame: frame - L(EVENTS.logo), fps, config: { damping: 22, stiffness: 50 } });
  const cs = L(EVENTS.comingSoon);
  const soon = spring({ frame: frame - cs, fps, config: { damping: 16, stiffness: 55, mass: 1.3 } });
  const breathe = 1 + 0.015 * Math.sin((frame - cs) / 14);
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <AbsoluteFill style={{ transform: `scale(${1.12 - 0.08 * t})` }}>
        <Photo src={IMAGES.scene6} brightness={0.5 + 0.5 * open} saturate={0.9} />
        <Beam x={50} topWidth={70} bottomWidth={900} intensity={1.1 * open} length={100} />
        <LightPool x={50} y={30} w={50} h={30} intensity={0.45 * open} />
        <Fog opacity={0.35} y={80} seed="s6fog" />
      </AbsoluteFill>
      <GoldDust count={90} seed="s6" opacity={0.3 + 0.7 * open} speed={0.7} />
      <Curtains open={open} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 45% at 50% 45%, rgba(8,8,8,0.55), rgba(8,8,8,0) 80%)" }} />

      {/* logo */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 300,
          width: 300,
          height: 300,
          marginLeft: -150,
          opacity: logo,
          transform: `scale(${0.8 + 0.2 * logo})`,
          filter: `drop-shadow(0 0 ${30 + 30 * logo}px rgba(212,175,55,0.55)) drop-shadow(0 20px 30px rgba(0,0,0,0.8))`,
        }}
      >
        <Img src={staticFile(IMAGES.logo)} style={{ width: "100%", height: "100%" }} />
      </div>

      <TextBlock top={640}>
        <RevealText text={TEXT.theatre} start={L(EVENTS.theatreName)} stagger={1.0} letterDur={16} depth={3} style={{ fontSize: 60, fontWeight: 700, letterSpacing: 5, whiteSpace: "nowrap" }} />
      </TextBlock>
      <TextBlock top={745}>
        <div style={{ height: 2, width: `${prog(frame, L(EVENTS.projectName), L(EVENTS.projectName) + 20, easeOut) * 60}%`, margin: "0 auto 26px", background: "linear-gradient(90deg, transparent, #D4AF37, transparent)" }} />
        <RevealText
          text={TEXT.project}
          start={L(EVENTS.projectName)}
          stagger={1.0}
          letterDur={16}
          gold={false}
          style={{ fontFamily: sans, fontSize: 42, fontWeight: 500, letterSpacing: 12 }}
        />
      </TextBlock>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1000,
          textAlign: "center",
          opacity: Math.min(1, soon * 1.5),
          transform: `scale(${(1.6 - 0.6 * soon) * breathe})`,
          filter: soon < 0.85 ? `blur(${(1 - soon) * 18}px)` : undefined,
          fontFamily: serif,
          fontWeight: 700,
          fontSize: 172,
          letterSpacing: 8,
          lineHeight: 1,
        }}
      >
        <RevealText text={TEXT.comingSoon} start={cs} stagger={0.5} letterDur={10} depth={14} sweepAt={cs + 24} sweepDur={45} />
        <div
          style={{
            margin: "34px auto 0",
            height: 3,
            width: `${prog(frame, cs + 8, cs + 40, easeOut) * 70}%`,
            backgroundImage: GOLD_GRADIENT,
            boxShadow: "0 0 18px rgba(212,175,55,0.8)",
          }}
        />
      </div>
      <Flash at={L(EVENTS.theatreName)} dur={16} strength={0.35} />
      <Flash at={cs} dur={30} strength={0.95} />
    </AbsoluteFill>
  );
};
