import React from 'react';
import {AbsoluteFill, Freeze, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import {clamp, easeOutExpo, shake, tw} from '../util';
import {FilmGrain, Flash, LensStreak, Vignette} from './CinematicTransitions';
import {SnowBurst, SnowFall} from './SnowParticles';
import {Seg, Text3D} from './Typography';

/** Veo source time where the close-up portrait starts (3.95 s is a hard cut) */
const SRC_START = 4.0;

/** Speed ramp: fast punch-in, then slow-motion while the title lands. Returns source frame offset. */
const remap = (f: number) => {
  let acc = 0;
  for (let i = 0; i < f; i++) {
    const r = i < 9 ? 1.7 : i < 22 ? interpolate(i, [9, 22], [1.7, 0.6]) : 0.6;
    acc += r;
  }
  return acc;
};

const LINES: {segs: Seg[]; at: number; size: number}[] = [
  {segs: [{t: 'Мен '}, {t: 'Абайдың', gold: true}], at: 3, size: 92},
  {segs: [{t: '«Қыс» өлеңін', gold: true}], at: 9, size: 104},
  {segs: [{t: 'Veo', gold: true}, {t: '-ға бергенде,'}], at: 16, size: 84},
  {segs: [{t: 'міне, не болды', ice: true}], at: 24, size: 92},
];

export const ViralHook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // camera: punch-in then slow push toward the character
  const punch = tw(frame, 0, 8, 1.24, 1.12, easeOutExpo);
  const push = tw(frame, 8, 62, 0, 0.2);
  const exitZoom = tw(frame, 50, 62, 0, 0.9, (t) => t * t * t);
  const scale = punch + push + exitZoom;
  const s1 = shake(frame, 0, 14, 26, 2);
  const s2 = shake(frame, 24, 10, 10, 5);
  const blur = tw(frame, 0, 7, 10, 0) + tw(frame, 52, 62, 0, 22, (t) => t * t);
  const srcFrame = Math.round(remap(frame));

  return (
    <AbsoluteFill style={{background: C.navy, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${s1.x + s2.x}px, ${s1.y + s2.y - 40}px) rotate(${s1.r + s2.r}deg) scale(${scale})`,
          transformOrigin: '50% 34%',
          filter: `blur(${blur}px) saturate(1.08) contrast(1.06)`,
        }}
      >
        <Freeze frame={srcFrame}>
          <OffthreadVideo
            src={staticFile('veo.mp4')}
            trimBefore={Math.round(SRC_START * fps)}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </Freeze>
      </AbsoluteFill>

      {/* cold grade + readability scrim */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(16,28,48,0.0) 38%, rgba(16,28,48,0.55) 62%, rgba(8,16,30,0.9) 100%)'}} />
      <Vignette strength={0.55} />

      <SnowFall count={110} seed={4} speed={1.5} wind={2.2} offset={40} streak={1.6} />
      <SnowBurst start={0} duration={60} count={190} power={1.1} cy={760} size={1.05} />

      {/* title */}
      <AbsoluteFill style={{top: 1010, left: 70, right: 120, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {LINES.map((l, i) => {
          const t = frame - l.at;
          const sp = spring({frame: t, fps, config: {damping: 13, stiffness: 170, mass: 0.7}});
          const rot = interpolate(sp, [0, 1], [-85, 0]);
          const z = interpolate(sp, [0, 1], [-500, 0]);
          const op = clamp(t / 4);
          const bl = clamp(1 - t / 6) * 14;
          return (
            <div
              key={i}
              style={{
                perspective: 900,
                opacity: op,
                marginTop: i === 0 ? 0 : 4,
                filter: bl > 0.2 ? `blur(${bl}px)` : undefined,
              }}
            >
              <div style={{transform: `translateZ(${z}px) rotateX(${rot}deg)`, transformOrigin: '50% 100%'}}>
                <Text3D segs={l.segs} size={l.size} depth={i === 3 ? 10 : 8} glow={i === 1 ? 14 : 6} />
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      <LensStreak y={1150} opacity={tw(frame, 9, 12, 0, 0.8) * tw(frame, 12, 26, 1, 0)} />
      <Flash at={0} dur={10} color={C.gold} peak={0.75} y="38%" />
      <Flash at={9} dur={8} color={C.goldLight} peak={0.35} y="62%" />
      <Flash at={58} dur={6} color={C.gold} peak={0.9} />
      <FilmGrain />
    </AbsoluteFill>
  );
};
