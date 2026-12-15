import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "./config";

/** Fades a scene in at its start and out at its end. */
export const SceneFade: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  fade?: number;
}> = ({ children, durationInFrames, fade = 15 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, fade, durationInFrames - fade, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

/** Text that rises and fades in using a spring. */
export const RiseIn: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * 60}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Moving stage spotlight + vignette background. */
export const StageBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const x = 50 + Math.sin(frame / 60) * 18;
  const y = 42 + Math.cos(frame / 85) * 8;
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 45% at ${x}% ${y}%, rgba(255,226,170,0.28), rgba(255,226,170,0) 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.85) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Red velvet curtain panel (left or right). */
const CurtainPanel: React.FC<{ side: "left" | "right"; offset: number }> = ({
  side,
  offset,
}) => {
  const folds = `repeating-linear-gradient(90deg, ${COLORS.curtainDark} 0px, ${COLORS.curtain} 45px, ${COLORS.curtainDark} 90px)`;
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        width: "52%",
        [side]: 0,
        background: folds,
        transform: `translateX(${side === "left" ? -offset : offset}%)`,
        boxShadow: "0 0 80px rgba(0,0,0,0.8)",
      }}
    />
  );
};

/** Curtains that open over the first `openFrames` frames. */
export const Curtains: React.FC<{ delay?: number; openFrames?: number }> = ({
  delay = 20,
  openFrames = 60,
}) => {
  const frame = useCurrentFrame();
  const offset = interpolate(frame, [delay, delay + openFrames], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });
  if (offset >= 100) return null;
  return (
    <AbsoluteFill>
      <CurtainPanel side="left" offset={offset} />
      <CurtainPanel side="right" offset={offset} />
    </AbsoluteFill>
  );
};

/** Thin gold ornamental divider that grows from the centre. */
export const GoldLine: React.FC<{ delay?: number; width?: number }> = ({
  delay = 0,
  width = 420,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return (
    <div
      style={{
        width: width * p,
        height: 3,
        margin: "36px auto",
        background: `linear-gradient(90deg, transparent, ${COLORS.gold}, transparent)`,
      }}
    />
  );
};
