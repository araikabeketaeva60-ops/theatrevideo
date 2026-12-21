import React from 'react';
import {AbsoluteFill, Freeze, OffthreadVideo, interpolate, spring, staticFile, Easing} from 'remotion';
import {C, FPS, SPEECH_FRAMES, clamp, seg} from '../theme';
import {CUE} from '../cues';

/** Where the speaker's face sits in the (graded) frame, as fractions of width / height */
const FACE = {x: 0.55, y: 0.33};
/** Picture-in-picture bubble (top-right, inside the safe zone) */
export const PIP = {x: 826, y: 200, size: 196};

/** Ranges where the UI is on screen and the speaker shrinks to the PiP bubble */
const PIP_RANGES: [number, number][] = [
  [CUE.beforeIn, CUE.beforeOut],
  [CUE.hackIn, CUE.resultOut],
];
const TRANS = 11; // frames

export const pipProgress = (frame: number) => {
  let p = 0;
  for (const [a, b] of PIP_RANGES) {
    const inP = interpolate(frame, [a, a + TRANS], [0, 1], {...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1)});
    const outP = interpolate(frame, [b, b + TRANS], [1, 0], {...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1)});
    if (frame >= a && frame < b + TRANS) p = Math.max(p, Math.min(inP, outP));
  }
  return p;
};

/** zoom of the full-frame shot (punch-ins, jump-cut masking, slow push-ins) */
const fullZoom = (frame: number) => {
  // HOOK — punch zoom 100% -> 112% from the very first frame, extra accent on "ҚАТЕ"
  const punch = spring({frame, fps: FPS, config: {damping: 14, stiffness: 170, mass: 0.6}});
  const accent = spring({frame: frame - CUE.qate, fps: FPS, config: {damping: 9, stiffness: 220, mass: 0.5}});
  const accentDecay = interpolate(frame, [CUE.qate, CUE.qate + 25], [1, 0.35], clamp);
  let z = 1 + 0.12 * punch + (frame >= CUE.qate ? 0.04 * accent * accentDecay : 0) + 0.0006 * frame;

  // PROBLEM — slow push-in
  if (frame >= CUE.problemIn - TRANS) z = 1.05 + 0.03 * interpolate(frame, [CUE.problemIn, CUE.problemOut], [0, 1], clamp);
  // CTA — two framings alternate on the cut to hide the jump, slow push-in
  if (frame >= CUE.resultOut) {
    const cta2 = seg('cta2').from;
    z = frame < cta2 ? 1.0 + interpolate(frame, [CUE.resultOut, cta2], [0, 0.025], clamp) : 1.07 + interpolate(frame, [cta2, CUE.end], [0, 0.03], clamp);
  }
  return z;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const TalkingHead: React.FC<{frame: number; pipOpacity?: number}> = ({frame, pipOpacity = 1}) => {
  const p = pipProgress(frame);
  const z = fullZoom(frame);

  // container box
  const bx = lerp(0, PIP.x, p);
  const by = lerp(0, PIP.y, p);
  const bw = lerp(1080, PIP.size, p);
  const bh = lerp(1920, PIP.size, p);
  const radius = lerp(0, PIP.size / 2, p);

  // video size & position so that the face stays anchored while the box shrinks
  const vw = lerp(1080 * z, 395, p);
  const vh = (vw * 16) / 9;
  const faceScreenX = lerp(FACE.x * 1080, PIP.x + PIP.size / 2, p);
  const faceScreenY = lerp(FACE.y * 1920, PIP.y + PIP.size / 2 + 8, p);
  const vx = faceScreenX - FACE.x * vw - bx;
  const vy = faceScreenY - FACE.y * vh - by;

  const video = (
    <OffthreadVideo
      src={staticFile('media/talking.mp4')}
      muted
      style={{position: 'absolute', left: vx, top: vy, width: vw, height: vh}}
    />
  );

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: bx,
          top: by,
          width: bw,
          height: bh,
          borderRadius: radius,
          overflow: 'hidden',
          // no PiP bubble: the shot shrinks away while the ChatGPT screen takes over
          opacity: interpolate(p, [0.15, 0.75], [1, 0], clamp) * (p > 0.5 ? pipOpacity : 1),
          boxShadow: 'none',
          background: C.navy,
        }}
      >
        {frame >= SPEECH_FRAMES ? <Freeze frame={SPEECH_FRAMES - 1}>{video}</Freeze> : video}
        {/* cinematic vignette + bottom gradient for caption legibility (full frame only) */}
        <AbsoluteFill
          style={{
            opacity: 1 - p,
            background:
              'radial-gradient(ellipse 85% 70% at 55% 38%, rgba(0,0,0,0) 55%, rgba(10,19,34,0.55) 100%), linear-gradient(180deg, rgba(10,19,34,0.25) 0%, rgba(10,19,34,0) 14%, rgba(10,19,34,0) 58%, rgba(10,19,34,0.55) 100%)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
