import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AudioMix } from "./AudioMix";
import { COLORS, EVENTS, SCENES, f } from "./config";
import { FilmGrain, Grade } from "./fx";
import { Scene1, Scene2, Scene3, Scene4, Scene5, Scene6 } from "./scenes";
import "./fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const X = 12; // half of a crossfade, in frames

/** Wraps a scene: overlaps its neighbours and cross-fades in and out. */
const Shot: React.FC<{
  from: number;
  to: number;
  fadeIn?: number;
  fadeOut?: number;
  name: string;
  children: (start: number) => React.ReactNode;
}> = ({ from, to, fadeIn = X * 2, fadeOut = X * 2, name, children }) => {
  const start = f(from) - (fadeIn ? X : 0);
  const end = f(to) + (fadeOut ? X : 0);
  return (
    <Sequence from={start} durationInFrames={end - start} name={name}>
      <Fader dur={end - start} fadeIn={fadeIn} fadeOut={fadeOut}>
        {children(start)}
      </Fader>
    </Sequence>
  );
};

const Fader: React.FC<{ dur: number; fadeIn: number; fadeOut: number; children: React.ReactNode }> = ({
  dur,
  fadeIn,
  fadeOut,
  children,
}) => {
  const frame = useCurrentFrame();
  const a = fadeIn ? interpolate(frame, [0, fadeIn], [0, 1], clamp) : 1;
  const b = fadeOut ? interpolate(frame, [dur - fadeOut, dur], [1, 0], clamp) : 1;
  return <AbsoluteFill style={{ opacity: Math.min(a, b) }}>{children}</AbsoluteFill>;
};

export const TheatreTrailer: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const S = SCENES;
  const fadeToBlack = interpolate(frame, [f(EVENTS.fadeOutFrom), durationInFrames - 4], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
      <Shot name="1 · Curtain & spotlight" from={S.s1.from} to={S.s1.to} fadeIn={0}>
        {(s) => <Scene1 start={s} />}
      </Shot>
      <Shot name="2 · Empty stage" from={S.s2.from} to={S.s2.to}>
        {(s) => <Scene2 start={s} />}
      </Shot>
      <Shot name="3 · The script" from={S.s3.from} to={S.s3.to}>
        {(s) => <Scene3 start={s} />}
      </Shot>
      <Shot name="4 · Тастамашы, ана" from={S.s4.from} to={S.s4.to}>
        {(s) => <Scene4 start={s} />}
      </Shot>
      <Shot name="5 · 77" from={S.s5.from} to={S.s5.to}>
        {(s) => <Scene5 start={s} />}
      </Shot>
      <Shot name="6 · ЖУЫРДА" from={S.s6.from} to={S.s6.to} fadeOut={0}>
        {(s) => <Scene6 start={s} />}
      </Shot>

      <Grade />
      <FilmGrain />
      <AbsoluteFill style={{ backgroundColor: COLORS.black, opacity: fadeToBlack }} />
      <AudioMix />
    </AbsoluteFill>
  );
};
