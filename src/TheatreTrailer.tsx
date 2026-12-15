import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, TRAILER } from "./config";
import { serif, sans } from "./fonts";
import {
  Curtains,
  GoldLine,
  RiseIn,
  SceneFade,
  StageBackground,
} from "./components";

const center: React.CSSProperties = {
  justifyContent: "center",
  alignItems: "center",
  textAlign: "center",
  padding: "0 90px",
  color: COLORS.text,
};

const smallCaps: React.CSSProperties = {
  fontFamily: sans,
  fontSize: 40,
  letterSpacing: 14,
  textTransform: "uppercase",
  color: COLORS.gold,
};

// ── Scenes ────────────────────────────────────────────────────

const IntroScene: React.FC = () => (
  <AbsoluteFill style={center}>
    <RiseIn delay={45} style={smallCaps}>
      {TRAILER.theatreName}
    </RiseIn>
    <GoldLine delay={60} />
    <RiseIn
      delay={75}
      style={{ fontFamily: serif, fontSize: 56, fontStyle: "italic" }}
    >
      {TRAILER.presents}
    </RiseIn>
  </AbsoluteFill>
);

const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 270], [1, 1.08]);
  return (
    <AbsoluteFill style={center}>
      <div style={{ transform: `scale(${scale})` }}>
        <RiseIn
          style={{
            fontFamily: serif,
            fontWeight: 900,
            fontSize: 150,
            lineHeight: 1.05,
            textShadow: `0 0 60px rgba(232,195,106,0.45)`,
          }}
        >
          {TRAILER.title}
        </RiseIn>
        <GoldLine delay={20} width={600} />
        <RiseIn delay={35} style={{ ...smallCaps, fontSize: 36 }}>
          {TRAILER.subtitle}
        </RiseIn>
      </div>
    </AbsoluteFill>
  );
};

const QuoteScene: React.FC<{ text: string }> = ({ text }) => (
  <AbsoluteFill style={center}>
    <RiseIn
      style={{
        fontFamily: serif,
        fontStyle: "italic",
        fontSize: 86,
        lineHeight: 1.25,
      }}
    >
      {text}
    </RiseIn>
  </AbsoluteFill>
);

const DatesScene: React.FC = () => (
  <AbsoluteFill style={center}>
    <RiseIn style={smallCaps}>{TRAILER.premiereLabel}</RiseIn>
    <GoldLine delay={10} />
    <RiseIn
      delay={20}
      style={{ fontFamily: serif, fontWeight: 700, fontSize: 96 }}
    >
      {TRAILER.dates}
    </RiseIn>
    <RiseIn
      delay={35}
      style={{ fontFamily: sans, fontSize: 48, marginTop: 40, opacity: 0.85 }}
    >
      {TRAILER.venue}
    </RiseIn>
  </AbsoluteFill>
);

const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 6) * 0.03;
  return (
    <AbsoluteFill style={center}>
      <RiseIn
        style={{ fontFamily: serif, fontWeight: 900, fontSize: 110 }}
      >
        {TRAILER.title}
      </RiseIn>
      <GoldLine delay={10} />
      <RiseIn delay={20}>
        <div
          style={{
            transform: `scale(${pulse})`,
            fontFamily: sans,
            fontWeight: 600,
            fontSize: 52,
            color: COLORS.background,
            background: COLORS.gold,
            padding: "28px 60px",
            borderRadius: 999,
          }}
        >
          {TRAILER.callToAction}
        </div>
      </RiseIn>
      <RiseIn
        delay={35}
        style={{ ...smallCaps, fontSize: 34, marginTop: 50 }}
      >
        {TRAILER.link}
      </RiseIn>
    </AbsoluteFill>
  );
};

// ── Timeline (40 s @ 30 fps = 1200 frames) ────────────────────

export const TheatreTrailer: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const s = (seconds: number) => Math.round(seconds * fps);

  const intro = s(5);
  const title = s(9);
  const quote = s(16 / TRAILER.quotes.length);
  const dates = s(6);
  const quotesEnd = intro + title + quote * TRAILER.quotes.length;
  const cta = durationInFrames - quotesEnd - dates;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <StageBackground />

      <Sequence durationInFrames={intro} name="Intro">
        <SceneFade durationInFrames={intro} fade={1}>
          <IntroScene />
        </SceneFade>
      </Sequence>

      <Sequence from={intro} durationInFrames={title} name="Title">
        <SceneFade durationInFrames={title}>
          <TitleScene />
        </SceneFade>
      </Sequence>

      {TRAILER.quotes.map((q, i) => (
        <Sequence
          key={q}
          from={intro + title + i * quote}
          durationInFrames={quote}
          name={`Quote ${i + 1}`}
        >
          <SceneFade durationInFrames={quote}>
            <QuoteScene text={q} />
          </SceneFade>
        </Sequence>
      ))}

      <Sequence from={quotesEnd} durationInFrames={dates} name="Dates">
        <SceneFade durationInFrames={dates}>
          <DatesScene />
        </SceneFade>
      </Sequence>

      <Sequence from={quotesEnd + dates} durationInFrames={cta} name="CTA">
        <SceneFade durationInFrames={cta} fade={12}>
          <CtaScene />
        </SceneFade>
      </Sequence>

      <Sequence durationInFrames={intro} name="Curtains">
        <Curtains />
      </Sequence>
    </AbsoluteFill>
  );
};
