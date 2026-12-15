import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {FLAG_SHOTS, FLAG_TITLE, TEXT} from '../config/timeline';
import {COLORS, FONTS} from '../config/theme';
import {ShotTrack} from '../components/ShotTrack';
import {MetallicGoldText} from '../components/MetallicGoldText';
import {CinematicTitle} from '../components/CinematicTitle';
import {GoldenParticles} from '../components/GoldenParticles';
import {LensFlare, LightRays, LightSweep} from '../components/LightSweep';
import {OrnamentDivider, OrnamentRosette} from '../components/KazakhOrnament';

/** SCENE 02 — flag, honor guard and anthem (original audio), then the “1991 — 2026 / 35 ЖЫЛ” reveal. */
export const FlagCeremonyScene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const T0 = 150;
  const {yearsAt, big35At} = FLAG_TITLE;
  const titleBg = interpolate(f, [T0 - 4, T0 + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s35 = spring({frame: f - big35At, fps, config: {damping: 14, stiffness: 120, mass: 1.1}});
  const blur35 = interpolate(f - big35At, [0, 10], [24, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const flash = interpolate(f - big35At, [0, 2, 12], [0.9, 0.6, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const push = interpolate(f, [T0, 240], [1, 1.05], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  const zhyl = interpolate(f - big35At - 8, [0, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const sweep = interpolate(f, [big35At + 14, big35At + 44], [-0.15, 1.15], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: COLORS.deepBlack}}>
      <ShotTrack shots={FLAG_SHOTS} sceneStart={210} name="flag" />
      {/* title world */}
      <AbsoluteFill style={{opacity: titleBg}}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 60% at 50% 48%, rgba(7,59,112,0.55) 0%, rgba(7,59,112,0.75) 45%, rgba(8,12,20,0.95) 100%)`}} />
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <OrnamentRosette size={1500} rotation={f * 0.08} opacity={0.1} progress={interpolate(f, [T0, T0 + 60], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
        </AbsoluteFill>
        <LightRays opacity={0.32} color="0,169,199" origin={[540, -200]} />
        <LightRays opacity={0.22} color="244,215,139" origin={[540, -200]} spin={-0.04} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <div style={{position: 'absolute', top: 470, width: '100%', display: 'flex', justifyContent: 'center'}}>
          {f >= yearsAt ? (
            <CinematicTitle text={TEXT.years} start={yearsAt} fontSize={64} font="sans" weight={500} variant="ivory" stagger={2} trackingFrom={0.7} trackingTo={0.32} />
          ) : null}
        </div>
        {f >= big35At ? (
          <div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center',
            transform: `scale(${interpolate(s35, [0, 1], [1.7, 1])})`, opacity: Math.min(1, s35 * 1.5), filter: `blur(${blur35}px)`}}>
            <MetallicGoldText fontSize={760} fontFamily={FONTS.serif} fontWeight={700} sweep={sweep} depth={12} glow={0.9} lineHeight={1} letterSpacing="-0.02em">
              {TEXT.big35}
            </MetallicGoldText>
          </div>
        ) : null}
        <div style={{position: 'absolute', top: 1250, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: zhyl,
          transform: `translateY(${(1 - zhyl) * 40}px)`}}>
          <MetallicGoldText fontSize={124} fontFamily={FONTS.sans} fontWeight={600} letterSpacing={`${0.9 - zhyl * 0.35}em`} depth={5} glow={0.6} style={{marginLeft: '0.55em'}}>
            {TEXT.zhyl}
          </MetallicGoldText>
          <OrnamentDivider width={720} scale={0.6} progress={interpolate(f - big35At - 12, [0, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} style={{marginTop: 26}} />
        </div>
      </AbsoluteFill>
      <GoldenParticles mode="burst" burstAt={big35At} count={70} seed="b35" origin={[540, 930]} sizeRange={[3, 11]} />
      <GoldenParticles count={40} seed="d35" opacity={titleBg * 0.8} sizeRange={[2, 7]} />
      <LensFlare x={interpolate(f - big35At, [0, 40], [120, 960], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} y={900}
        intensity={interpolate(f - big35At, [0, 4, 40], [0, 0.9, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      <LightSweep start={yearsAt} duration={30} opacity={0.25} />
      <AbsoluteFill style={{backgroundColor: '#FFF4DA', opacity: f >= big35At ? flash : 0, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};
