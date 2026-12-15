import React from "react";
import { Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { AUDIO_FILES, EVENTS, MASTER_GAIN, MUSIC_MIX, SFX, f } from "./config";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Professional layered soundtrack: 4 music stems + frame-accurate SFX. */
export const AudioMix: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  // master automation: smooth fade-in and the final fade-out
  const master = (frame: number) =>
    MASTER_GAIN * interpolate(frame, [0, 6, f(EVENTS.fadeOutFrom), durationInFrames], [0, 1, 1, 0], clamp);
  // music ducks slightly under the heartbeat in scene 4 (the child)
  const duck = (frame: number) =>
    interpolate(frame, [f(14.6), f(15.4), f(EVENTS.silenceFrom), f(EVENTS.titleHit)], [1, 0.62, 0.62, 1], clamp);

  return (
    <>
      {(Object.keys(MUSIC_MIX) as (keyof typeof MUSIC_MIX)[]).map((stem) => (
        <Audio
          key={stem}
          src={staticFile(AUDIO_FILES[stem])}
          volume={(fr) => MUSIC_MIX[stem] * master(fr) * (stem === "piano" ? 1 : duck(fr))}
        />
      ))}
      {SFX.map((cue, i) => {
        const from = f(cue.at);
        const dur = cue.duration ? f(cue.duration) : undefined;
        const fin = cue.fadeIn ? f(cue.fadeIn) : 0;
        const fout = cue.fadeOut ? f(cue.fadeOut) : 0;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`SFX ${cue.file} @${cue.at}s`} layout="none">
            <Audio
              src={staticFile(AUDIO_FILES[cue.file])}
              volume={(fr) => {
                let v = cue.volume * master(fr + from);
                if (fin) v *= interpolate(fr, [0, fin], [0, 1], clamp);
                if (fout && dur) v *= interpolate(fr, [dur - fout, dur], [1, 0], clamp);
                return v;
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};
