import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CLIPS, DURATION, type Clip } from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Shot: React.FC<{ c: Clip; len: number; srcFrom: number; prevTense: number }> = ({ c, len, srcFrom, prevTense }) => {
  const f = useCurrentFrame();
  // Slow eased move across the shot + optional quick settle-in on accented cuts
  const z =
    interpolate(f, [0, len], c.zoom, { ...clamp, easing: Easing.inOut(Easing.sin) }) -
    (c.punch ?? 0) * interpolate(f, [0, 11], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  // Mood is cross-faded, so the turning point "opens up" instead of snapping
  const tense = interpolate(f, [0, 20], [prevTense, c.tense], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const layer = { position: "absolute", width: "100%", height: "100%" } as const;
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "46% 100%" }}>
      {tense < 1 ? <OffthreadVideo muted src={staticFile("open.mp4")} trimBefore={srcFrom} style={layer} /> : null}
      {tense > 0 ? (
        <OffthreadVideo muted src={staticFile("tense.mp4")} trimBefore={srcFrom} style={{ ...layer, opacity: tense }} />
      ) : null}
      <AbsoluteFill
        style={{
          opacity: 0.55 * tense,
          background: "radial-gradient(ellipse 72% 62% at 46% 44%, rgba(16,28,48,0) 55%, rgba(16,28,48,.95) 125%)",
        }}
      />
    </AbsoluteFill>
  );
};

export const Picture: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#101C30" }}>
    {CLIPS.map((c, i) => {
      const pic = c.pic ?? 0;
      const from = c.start + pic;
      const next = CLIPS[i + 1];
      const end = next ? next.start + (next.pic ?? 0) : DURATION;
      return (
        <Sequence key={c.id} from={from} durationInFrames={end - from} name={c.id}>
          <Shot c={c} len={end - from} srcFrom={c.in + pic} prevTense={CLIPS[i - 1]?.tense ?? c.tense} />
        </Sequence>
      );
    })}
    {/* readability scrim under the text zone, below the face */}
    <AbsoluteFill
      style={{ background: "linear-gradient(to bottom, rgba(16,28,48,0) 60%, rgba(16,28,48,.62) 74%, rgba(16,28,48,.80) 100%)" }}
    />
  </AbsoluteFill>
);
