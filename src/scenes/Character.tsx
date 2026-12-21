import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {Clip} from '../fx/Clip';
import {FilmGrain, Grade, Particles, Spotlight, Vignette} from '../fx/Atmosphere';
import {GoldText} from '../fx/GoldText';
import {content} from '../content';
import {C} from '../timeline';
import {serifItalic} from '../fonts';

const fade = (f: number, a: number, b: number, c: number, d: number) =>
  interpolate(f, [a, b, c, d], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** 00:15–00:22 — becoming the character: real voices, focus pull, slow motion. */
export const Character: React.FC = () => {
  const f = useCurrentFrame();
  const focus = interpolate(f, [0, 22], [16, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const iris = interpolate(f, [78, 100], [0, 80], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const slit = interpolate(f, [124, 144], [50, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const slitGlow = fade(f, 124, 128, 140, 150);
  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      {/* A — singing close-up with her real voice */}
      <Sequence durationInFrames={84}>
        <Clip id="0627" from={28.8} volume={1} zoom={[1.06, 1.16]} origin="50% 35%" blur={focus} />
        <Grade />
      </Sequence>

      {/* B — dramatic slow-motion pause, iris reveal */}
      <Sequence from={78} durationInFrames={50}>
        <AbsoluteFill style={{clipPath: `circle(${iris}% at 50% 38%)`}}>
          <Clip id="0624" from={3.1} rate={0.5} zoom={[1.2, 1.28]} origin="50% 25%" brightness={0.82} />
          <Grade />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, rgba(0,0,0,0) 30%, rgba(9,7,9,0.8) 90%)'}} />
        </AbsoluteFill>
      </Sequence>

      {/* C — the boy's recitation, revealed through a vertical light slit */}
      <Sequence from={124} durationInFrames={92}>
        <AbsoluteFill style={{clipPath: `inset(0% ${slit}% 0% ${slit}%)`}}>
          <Clip id="0641" from={27.6} volume={1} zoom={[1.12, 1.22]} origin="50% 30%" pan={[10, -10]} />
          <Grade />
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{opacity: slitGlow, mixBlendMode: 'screen'}}>
        <div style={{position: 'absolute', top: 0, bottom: 0, left: `${slit}%`, width: 6, marginLeft: -3, background: C.goldLight, boxShadow: `0 0 40px 12px ${C.gold}`}} />
        <div style={{position: 'absolute', top: 0, bottom: 0, right: `${slit}%`, width: 6, marginRight: -3, background: C.goldLight, boxShadow: `0 0 40px 12px ${C.gold}`}} />
      </AbsoluteFill>

      <AbsoluteFill style={{opacity: fade(f, 70, 90, 140, 170) * 0.5}}>
        <Spotlight intensity={0.6} pool={false} />
      </AbsoluteFill>
      <Particles count={30} seed="char" opacity={0.6} speed={0.5} />
      <Vignette strength={0.85} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(9,7,9,0) 52%, rgba(9,7,9,0.75) 72%, rgba(9,7,9,0.2) 92%)'}} />

      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 470}}>
        <div style={{width: 900, opacity: fade(f, 0, 1, 92, 110), position: 'absolute', bottom: 470}}>
          <GoldText text={content.character[0]} size={70} start={14} dur={36} reveal="words" font={serifItalic} italic depth={4} lineHeight={1.18} />
        </div>
        <div style={{width: 940, position: 'absolute', bottom: 470, opacity: fade(f, 0, 1, 200, 216)}}>
          <GoldText text={content.character[1]} size={84} start={146} dur={22} reveal="light" weight={700} depth={7} lineHeight={1.1} />
        </div>
      </AbsoluteFill>
      <FilmGrain opacity={0.07} />
    </AbsoluteFill>
  );
};
