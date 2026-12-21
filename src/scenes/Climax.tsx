import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, useCurrentFrame} from 'remotion';
import {Clip} from '../fx/Clip';
import {FilmGrain, Grade, Haze, LightLeak, Particles, Spotlight, Vignette} from '../fx/Atmosphere';
import {GoldText} from '../fx/GoldText';
import {ScriptPage} from '../fx/Paper';
import {content} from '../content';
import {C, H, W} from '../timeline';
import {serifItalic} from '../fonts';

/** Script pages tumbling through the foreground, out of focus. */
const ForegroundPages: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{perspective: 1200, pointerEvents: 'none'}}>
      {new Array(5).fill(0).map((_, i) => {
        const t = f - i * 34;
        if (t < 0 || t > 160) return null;
        const p = t / 160;
        const fromLeft = random(`cp${i}`) > 0.5;
        const x = fromLeft ? -400 + p * (W + 600) : W + 200 - p * (W + 600);
        const y = 200 + random(`cy${i}`) * (H - 900) + Math.sin(p * 6) * 60;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              transform: `rotateY(${p * 220 + i * 40}deg) rotateZ(${p * 90 - 30}deg) scale(${0.7 + random(`cs${i}`) * 0.5})`,
              filter: 'blur(9px) brightness(0.8)',
              opacity: 0.75,
            }}
          >
            <ScriptPage w={300} h={420} seed={30 + i} lines={14} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** 00:32–00:39 — emotional climax: group, faces, light and pages as one image. */
export const Climax: React.FC = () => {
  const f = useCurrentFrame();
  const beams = interpolate(f, [0, 30], [0.3, 1], {extrapolateRight: 'clamp'});
  const cross = interpolate(f, [104, 118], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ghost = interpolate(f, [112, 140, 200, 216], [0, 0.32, 0.32, 0.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      <Sequence durationInFrames={120}>
        <Clip id="0628" from={0.0} volume={0.55} zoom={[1.02, 1.16]} origin="50% 42%" brightness={0.88} />
        <Grade />
      </Sequence>
      <Sequence from={104} durationInFrames={112}>
        <AbsoluteFill style={{opacity: cross}}>
          <Clip id="0623" from={0.2} volume={(fr) => 0.5 * Math.min(1, fr / 14)} zoom={[1.08, 1.2]} origin="30% 30%" pan={[0, 20]} brightness={0.85} />
          <Grade />
        </AbsoluteFill>
      </Sequence>
      {/* double exposure: a singer's face glowing over the group */}
      <Sequence from={104} durationInFrames={112}>
        <AbsoluteFill
          style={{
            opacity: ghost,
            mixBlendMode: 'screen',
            WebkitMaskImage: 'radial-gradient(ellipse 55% 35% at 50% 32%, #000 30%, transparent 75%)',
            maskImage: 'radial-gradient(ellipse 55% 35% at 50% 32%, #000 30%, transparent 75%)',
          }}
        >
          <Clip id="0627" from={30.6} zoom={[1.3, 1.4]} origin="50% 30%" panY={[-160, -180]} grade />
        </AbsoluteFill>
      </Sequence>

      <AbsoluteFill style={{opacity: beams}}>
        <Spotlight intensity={0.55} x={W * 0.25} angle={-14} width={760} />
        <Spotlight intensity={0.55} x={W * 0.75} angle={14} width={760} />
        <Spotlight intensity={0.4} x={W * 0.5} angle={0} width={700} pool={false} />
      </AbsoluteFill>
      <Haze opacity={0.6} />
      <ForegroundPages />
      <LightLeak start={96} dur={30} from="right" />
      <Particles count={70} seed="climax" opacity={0.95} speed={1.1} />
      <Vignette strength={0.85} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(9,7,9,0) 48%, rgba(9,7,9,0.8) 68%, rgba(9,7,9,0.35) 90%)'}} />

      <div style={{position: 'absolute', left: 70, right: 70, bottom: 720}}>
        <GoldText text={content.climax[0]} size={78} start={12} dur={22} reveal="light" depth={5} weight={600} />
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, bottom: 470}}>
        <GoldText text={content.climax[1]} size={80} start={118} dur={64} reveal="words" font={serifItalic} italic depth={5} weight={600} lineHeight={1.15} />
      </div>
      <FilmGrain opacity={0.07} />
    </AbsoluteFill>
  );
};
