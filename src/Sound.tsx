import React from "react";
import { Audio, interpolate, Sequence, staticFile } from "remotion";
import { clip, CLIPS, DURATION, WORDS, wordAt } from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Phrases = words merged over gaps shorter than 12 frames; music ducks under them
const PHRASES = WORDS.reduce<[number, number][]>((acc, w) => {
  const last = acc.at(-1);
  if (last && w.from - last[1] < 12) last[1] = w.to;
  else acc.push([w.from, w.to]);
  return acc;
}, []);
const HIGH = 0.62;
const LOW = 0.27;
const musicVolume = (f: number) => {
  const duck = Math.max(...PHRASES.map(([a, b]) => interpolate(f, [a - 7, a, b, b + 12], [0, 1, 1, 0], clamp)));
  return HIGH - (HIGH - LOW) * duck;
};

const Fx: React.FC<{ src: string; at: number; volume: number }> = ({ src, at, volume }) => (
  <Sequence from={Math.max(0, Math.round(at))} name={src} layout="none">
    <Audio src={staticFile(`${src}.wav`)} volume={volume} />
  </Sequence>
);

export const Sound: React.FC = () => (
  <>
    {CLIPS.map((c) => (
      <Sequence key={c.id} from={c.start} durationInFrames={c.dur} name={`voice ${c.id}`} layout="none">
        <Audio
          src={staticFile("voice.wav")}
          trimBefore={c.in}
          volume={(f) => interpolate(f, [0, 1, c.dur - 2, c.dur - 1], [0.3, 1, 1, 0.3], clamp)}
        />
      </Sequence>
    ))}
    <Sequence durationInFrames={DURATION} name="music" layout="none">
      <Audio src={staticFile("music.wav")} volume={musicVolume} />
    </Sequence>

    <Fx src="impact" at={wordAt("білмейсіз")} volume={0.34} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <Fx key={i} src="heartbeat" at={clip("panic1").start + 2 + i * 30} volume={0.2 + Math.min(i, 3) * 0.05} />
    ))}
    <Fx src="pop" at={wordAt("білмеймін") - 2} volume={0.16} />
    <Fx src="plink" at={wordAt("па") + 6} volume={0.2} />
    <Fx src="whoosh" at={clip("turn1").start - 9} volume={0.26} />
    <Fx src="shimmer" at={wordAt("ұят", 1) - 2} volume={0.17} />
    <Fx src="pop" at={wordAt("пікірге") - 3} volume={0.18} />
  </>
);
