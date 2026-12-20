import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import tl from './timeline.json';
import {Flash, Grade, Grain, GoldDust, LightLeak} from './Effects';
import {GoldText, TextStyle} from './GoldText';
import {Finale} from './Finale';

type Shot = {
  id: string;
  start: number;
  dur: number;
  zoom?: [number, number];
  origin?: string;
  pan?: [number, number]; // horizontal drift in px
  fadeIn?: number;
  fadeOut?: number;
  dim?: number; // extra darkening for text legibility
};
type Txt = {t: string; start: number; end: number; size: number; y: number; style?: TextStyle; tracking?: number};

const FPS = tl.fps;
const fr = (s: number) => Math.round(s * FPS);

const ShotView: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const d = fr(s.dur);
  const [z0, z1] = s.zoom ?? [1.0, 1.06];
  const z = interpolate(f, [0, d], [z0, z1], {easing: Easing.inOut(Easing.sin)});
  const [p0, p1] = s.pan ?? [0, 0];
  const px = interpolate(f, [0, d], [p0, p1]);
  const fi = s.fadeIn ? interpolate(f, [0, fr(s.fadeIn)], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  const fo = s.fadeOut ? interpolate(f, [d - fr(s.fadeOut), d], [1, 0], {extrapolateLeft: 'clamp'}) : 1;
  return (
    <AbsoluteFill style={{opacity: fi * fo, backgroundColor: '#10090C'}}>
      <AbsoluteFill style={{transform: `translateX(${px}px) scale(${z})`, transformOrigin: s.origin ?? '50% 40%'}}>
        <OffthreadVideo src={staticFile(`clips/${s.id}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {s.dim ? <AbsoluteFill style={{backgroundColor: '#10090C', opacity: s.dim}} /> : null}
    </AbsoluteFill>
  );
};

// Global darkness curve (used for the emotional silence fade).
const Darkness: React.FC = () => {
  const f = useCurrentFrame();
  const C = tl.cues;
  const o = interpolate(f, [fr(C.silence + 1.0), fr(C.finale - 0.15), fr(C.finale)], [0, 0.6, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <AbsoluteFill style={{backgroundColor: '#10090C', opacity: o}} />;
};

export const Trailer: React.FC = () => {
  const C = tl.cues;
  const shots = tl.shots as Shot[];
  const texts = tl.texts as Txt[];
  const finStart = fr(C.finale);
  const total = fr(tl.durationSec);
  return (
    <AbsoluteFill style={{backgroundColor: '#10090C'}}>
      {shots.map((s, i) => (
        <Sequence key={i} from={fr(s.start)} durationInFrames={fr(s.dur)}>
          <ShotView s={s} />
        </Sequence>
      ))}
      <Grade />
      <Darkness />
      <GoldDust count={26} opacity={0.55} seed="body" />
      <LightLeak from={fr(C.emotion)} to={fr(C.emotion + 3)} intensity={0.22} />
      <LightLeak from={fr(C.climax + 2)} to={fr(C.climax + 5.5)} intensity={0.28} />
      {texts.map((t, i) => (
        <Sequence key={`t${i}`} from={fr(t.start)} durationInFrames={fr(t.end - t.start)} layout="none">
          <GoldText text={t.t} durationInFrames={fr(t.end - t.start)} size={t.size} y={t.y} style={t.style} tracking={t.tracking} />
        </Sequence>
      ))}
      {tl.flashes.map((a, i) => (
        <Flash key={`f${i}`} at={fr(a)} len={9} peak={0.7} />
      ))}
      <Sequence from={finStart} durationInFrames={total - finStart}>
        <Finale logoAt={fr(C.logo - C.finale)} subAt={fr(C.sub - C.finale)} soonAt={fr(C.soon - C.finale)} lastAt={fr(C.last - C.finale)} />
      </Sequence>
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};
