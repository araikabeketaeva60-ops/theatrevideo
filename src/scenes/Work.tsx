import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip, ClipProps} from '../fx/Clip';
import {FilmBurn, FilmGrain, Grade, Particles, Vignette} from '../fx/Atmosphere';
import {GoldText} from '../fx/GoldText';
import {content} from '../content';
import {BAR, BEAT, C} from '../timeline';

type Shot = Pick<ClipProps, 'id' | 'from' | 'zoom' | 'origin' | 'objectPosition' | 'pan'> & {vol?: number};

/** Two real shots per word, each matched to its meaning. */
const SHOTS: Shot[][] = [
  // Ізденіс — searching: working out the choreography, reading the lines
  [
    {id: '0634', from: 2.6, zoom: [1.25, 1.12], origin: '35% 35%', pan: [40, -20], vol: 0.25},
    {id: '0626', from: 0.2, zoom: [1.05, 1.15], origin: '40% 30%', vol: 0.3},
  ],
  // Еңбек — work: counting the steps again and again
  [
    {id: '0635', from: 2.8, zoom: [1.15, 1.25], origin: '50% 55%', pan: [-30, 30], vol: 0.45},
    {id: '0637', from: 2.4, zoom: [1.2, 1.1], origin: '45% 45%', vol: 0.4},
  ],
  // Сезім — feeling: singing with the whole heart
  [
    {id: '0629', from: 10.2, zoom: [1.1, 1.22], origin: '50% 38%', vol: 0.45},
    {id: '0627', from: 32.4, zoom: [1.05, 1.12], origin: '50% 35%', vol: 0.45},
  ],
  // Сенім — trust: the director beside them, partners holding hands
  [
    {id: '0625', from: 12.2, zoom: [1.2, 1.3], origin: '80% 40%', pan: [-40, -10], vol: 0.3},
    {id: '0636', from: 4.6, zoom: [1.12, 1.2], origin: '50% 50%', vol: 0.3},
  ],
];

const HALF = BAR / 2;

const Word: React.FC<{text: string; at: number}> = ({text, at}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = f - at;
  if (local < 0 || local > BAR) return null;
  const s = spring({frame: local, fps, config: {damping: 14, stiffness: 160, mass: 0.8}});
  const out = interpolate(local, [BAR - 8, BAR], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const drift = interpolate(local, [0, BAR], [0, 1]);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 220}}>
      <div
        style={{
          opacity: Math.min(1, s * 1.4) * out,
          transform: `perspective(1200px) translateZ(${(1 - s) * 400 + drift * 60}px) rotateX(${(1 - s) * 30}deg)`,
          filter: `blur(${(1 - out) * 10}px)`,
        }}
      >
        <GoldText text={text.toUpperCase()} size={150} start={at} dur={10} reveal="none" depth={12} weight={700} letterSpacing={6} />
      </div>
    </AbsoluteFill>
  );
};

/** 00:22–00:32 — behind the scenes: beat-synced montage with four words. */
export const Work: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      {SHOTS.flatMap((pair, w) =>
        pair.map((s, k) => {
          const start = w * BAR + k * HALF;
          const local = f - start;
          // whip-pan between the two shots of a word (motion blur)
          const whipIn = k === 1 ? interpolate(local, [0, 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}) : 0;
          const whipOut = k === 0 ? interpolate(local, [HALF - 5, HALF], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)}) : 0;
          const shiftX = whipIn * 380 - whipOut * 380;
          const blur = (whipIn + whipOut) * 22;
          return (
            <Sequence key={`${w}-${k}`} from={start} durationInFrames={HALF + 1}>
              <AbsoluteFill style={{transform: `translateX(${shiftX}px) scale(${1 + (whipIn + whipOut) * 0.08})`, filter: `blur(${blur}px)`}}>
                <Clip {...s} volume={s.vol ?? 0} />
                <Grade />
              </AbsoluteFill>
            </Sequence>
          );
        }),
      )}
      {/* darkening so the word reads */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 30% at 50% 44%, rgba(9,7,9,0.55), rgba(9,7,9,0) 75%)'}} />
      {/* beat pulse: a subtle exposure kick on every downbeat */}
      <AbsoluteFill
        style={{
          backgroundColor: C.gold,
          mixBlendMode: 'overlay',
          opacity: Math.max(0, 0.22 - ((f % BEAT) / BEAT) * 0.5) * (f % BAR < BEAT ? 1.6 : 0.6),
        }}
      />
      <Vignette strength={0.8} />
      {content.words.map((w, i) => (
        <Word key={w} text={w} at={i * BAR} />
      ))}
      {[1, 2, 3].map((i) => (
        <FilmBurn key={i} at={i * BAR} dur={10} seed={`w${i}`} />
      ))}
      <Particles count={28} seed="work" opacity={0.6} speed={1.6} />
      <FilmGrain opacity={0.08} />
    </AbsoluteFill>
  );
};
