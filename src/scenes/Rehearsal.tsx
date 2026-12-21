import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {Clip} from '../fx/Clip';
import {FilmGrain, Grade, LightLeak, Particles} from '../fx/Atmosphere';
import {GoldText} from '../fx/GoldText';
import {ScriptPage} from '../fx/Paper';
import {MacroPage} from './Story';
import {content} from '../content';
import {BAR, C, W} from '../timeline';

const SEAM_TOP = 780;
const SEAM_BOT = 1000;

const SHOTS = [
  {id: '0640', from: 1.6, pos: '50% 22%', zoom: [1.0, 1.08] as [number, number]},
  {id: '0624', from: 0.3, pos: '50% 18%', zoom: [1.05, 1.14] as [number, number]},
  {id: '0626', from: 14.0, pos: '50% 46%', zoom: [1.0, 1.1] as [number, number]},
];

/** 00:08–00:15 — split screen: script page above, the student reading below. */
export const Rehearsal: React.FC = () => {
  const f = useCurrentFrame();
  const ease = (a: number, b: number, from = 0, to = 1) =>
    interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});

  // paper-to-video: the highlighted line tears open into the video panel
  const openTop = ease(0, 22, 768, SEAM_BOT);
  const openBot = ease(0, 22, 772, 1920);
  const seamO = ease(14, 26);
  const macroOut = ease(18, 30);
  const bar = Math.min(2, Math.floor(f / BAR));

  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      {/* top: script page with parallax drift, a fresh page each bar */}
      <AbsoluteFill style={{height: SEAM_TOP + 20, overflow: 'hidden'}}>
        {[0, 1, 2].map((i) => {
          const local = f - i * BAR;
          if (local < -2 || local > BAR + 14) return null;
          const slide = i === 0 ? 0 : interpolate(local, [-2, 12], [W, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
          const drift = interpolate(local, [0, BAR + 14], [0, -70]);
          const hl = interpolate(local, [10, BAR - 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: -100 + slide,
                top: -180 + drift,
                transform: `rotate(${-2 + i * 1.5}deg) scale(1.0)`,
                boxShadow: '-30px 0 60px rgba(0,0,0,0.6)',
              }}
            >
              <ScriptPage w={1320} h={1500} seed={6 + i} highlightLine={12 + i * 2} highlight={hl} lines={36} excerpt={content.scriptExcerpts[i]} />
            </div>
          );
        })}
        <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(9,7,9,0.55) 0%, rgba(9,7,9,0.05) 40%, rgba(53,13,28,0.5) 100%)`}} />
      </AbsoluteFill>

      {/* bottom: rehearsal footage */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          clipPath: `inset(${openTop}px 0px ${1920 - openBot}px 0px)`,
        }}
      >
        <div style={{position: 'absolute', left: 0, right: 0, top: SEAM_BOT, bottom: 0}}>
          {SHOTS.map((s, i) => (
            <Sequence key={i} from={i * BAR} durationInFrames={BAR + (i === 2 ? 0 : 6)}>
              <AbsoluteFill style={{opacity: i === 0 ? 1 : interpolate(f - i * BAR, [0, 6], [0, 1], {extrapolateRight: 'clamp'})}}>
                <Clip id={s.id} from={s.from} zoom={s.zoom} objectPosition={s.pos} origin="50% 30%" volume={0.5} pan={[i % 2 ? 12 : -12, i % 2 ? -12 : 12]} />
                <Grade />
              </AbsoluteFill>
            </Sequence>
          ))}
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(9,7,9,0.6) 0%, rgba(9,7,9,0) 18%, rgba(9,7,9,0) 70%, rgba(53,13,28,0.7) 100%)'}} />
        </div>
      </div>

      {/* macro page fading away as the panels settle */}
      <AbsoluteFill style={{opacity: 1 - macroOut, clipPath: `inset(0px 0px ${1920 - openTop}px 0px)`}}>
        <MacroPage scale={1.22 + f * 0.008} focusY={40} highlight={1} />
      </AbsoluteFill>

      {/* seam band with the captions */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: SEAM_TOP,
          height: SEAM_BOT - SEAM_TOP,
          opacity: seamO,
          background: `linear-gradient(180deg, ${C.black} 0%, ${C.bordo} 50%, ${C.black} 100%)`,
          boxShadow: '0 0 80px rgba(0,0,0,0.9)',
        }}
      >
        <div style={{position: 'absolute', left: 80, right: 80, top: 10, height: 2, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`}} />
        <div style={{position: 'absolute', left: 80, right: 80, bottom: 10, height: 2, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`}} />
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          {content.firsts.map((t, i) => {
            const local = f - i * BAR;
            const o = interpolate(local, [BAR - 8, BAR], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            if (local < 0 || (i < 2 && o <= 0)) return null;
            return (
              <div key={i} style={{position: 'absolute', opacity: i === 2 ? 1 : o}}>
                <GoldText text={t} size={100} start={i * BAR + (i === 0 ? 20 : 4)} dur={18} reveal="light" depth={6} weight={700} />
              </div>
            );
          })}
        </AbsoluteFill>
        {/* bar counter dots */}
        <div style={{position: 'absolute', bottom: 26, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 14}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{width: 8, height: 8, borderRadius: 4, background: C.gold, opacity: i <= bar ? 0.9 : 0.25}} />
          ))}
        </div>
      </div>

      <LightLeak start={0} dur={34} from="left" />
      <LightLeak start={BAR - 10} dur={26} from="right" />
      <LightLeak start={BAR * 2 - 10} dur={26} from="left" />
      <Particles count={25} seed="reh" opacity={0.5} speed={0.6} />
      <FilmGrain opacity={0.06} />
    </AbsoluteFill>
  );
};
