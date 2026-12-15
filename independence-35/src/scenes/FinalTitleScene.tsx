import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FINAL_FADE, FINAL_SHOT, FINAL_TITLE_AT, TEXT, TEXT_LINES} from '../config/timeline';
import {COLORS, FONTS} from '../config/theme';
import {ShotView} from '../components/ShotTrack';
import {MetallicGoldText} from '../components/MetallicGoldText';
import {CinematicTitle} from '../components/CinematicTitle';
import {GoldenParticles} from '../components/GoldenParticles';
import {LightRays, LightSweep} from '../components/LightSweep';
import {OrnamentCorner, OrnamentDivider, OrnamentRosette} from '../components/KazakhOrnament';

export const RoyalBackground: React.FC<{rotation: number; rosette?: number}> = ({rotation, rosette = 1}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: `radial-gradient(ellipse 95% 70% at 50% 42%, #0E5596 0%, ${COLORS.royalBlue} 32%, #052a52 62%, ${COLORS.deepBlack} 100%)`}} />
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <OrnamentRosette size={1700} rotation={rotation} opacity={0.11} progress={rosette} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 40% at 50% 46%, rgba(244,215,139,0.16), rgba(244,215,139,0) 70%)'}} />
  </AbsoluteFill>
);

/** SCENE 07 — last flag image → royal-blue title world → final title, school, 2026 → fade to black. */
export const FinalTitleScene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const T = FINAL_TITLE_AT;
  const bg = interpolate(f, [80, 122], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const em = spring({frame: f - (T - 8), fps, config: {damping: 18, stiffness: 80}});
  const sweep = interpolate(f, [T + 46, T + 86], [-0.15, 1.15], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const school = interpolate(f, [T + 52, T + 72], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const year = spring({frame: f - (T + 70), fps, config: {damping: 16, stiffness: 90}});
  const fadeOut = interpolate(f, [FINAL_FADE.from, FINAL_FADE.to], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  const corner = interpolate(f, [T, T + 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: COLORS.deepBlack}}>
      <Sequence durationInFrames={FINAL_SHOT.dur}>
        <ShotView shot={FINAL_SHOT} absStart={2400} id="final-flag" />
      </Sequence>
      <AbsoluteFill style={{opacity: bg}}>
        <RoyalBackground rotation={f * 0.06} rosette={interpolate(f, [90, 170], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
        <LightRays opacity={0.3} color="244,215,139" origin={[540, -260]} spin={0.03} />
        <LightRays opacity={0.16} color="0,169,199" origin={[540, -260]} spin={-0.025} />
      </AbsoluteFill>
      <GoldenParticles count={55} seed="fin" opacity={0.85} sizeRange={[2, 9]} speed={0.5} />
      {/* corners */}
      <AbsoluteFill style={{opacity: bg}}>
        <OrnamentCorner size={200} progress={corner} style={{position: 'absolute', left: 40, top: 230}} />
        <OrnamentCorner size={200} progress={corner} rotate={90} style={{position: 'absolute', right: 40, top: 230}} />
        <OrnamentCorner size={200} progress={corner} rotate={270} style={{position: 'absolute', left: 40, bottom: 330}} />
        <OrnamentCorner size={200} progress={corner} rotate={180} style={{position: 'absolute', right: 40, bottom: 330}} />
      </AbsoluteFill>
      {/* emblem */}
      <div style={{position: 'absolute', top: 300, width: '100%', display: 'flex', justifyContent: 'center', opacity: Math.min(1, em * 1.3),
        transform: `scale(${interpolate(em, [0, 1], [0.8, 1])})`}}>
        <div style={{width: 260, height: 260, borderRadius: '50%', filter: 'drop-shadow(0 0 30px rgba(244,215,139,0.45)) drop-shadow(0 12px 24px rgba(0,0,0,0.6))'}}>
          <Img src={staticFile('assets/emblem_round.png')} style={{width: 260, height: 260}} />
        </div>
      </div>
      {/* title block */}
      <div style={{position: 'absolute', top: 640, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {f >= T ? (
          <>
            <CinematicTitle text={TEXT_LINES.final[0]} start={T} fontSize={104} weight={700} variant="gold" stagger={2} trackingFrom={0.3} trackingTo={0.02} sweepAt={T + 46} />
            <CinematicTitle text={TEXT_LINES.final[1]} start={T + 12} fontSize={84} weight={500} italic variant="ivory" stagger={1} trackingFrom={0.3} trackingTo={0.02} style={{marginTop: 6}} />
            <div style={{marginTop: 6, opacity: interpolate(f, [T + 26, T + 42], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
              transform: `translateY(${interpolate(f, [T + 26, T + 46], [24, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})}px)`}}>
              <MetallicGoldText fontSize={118} fontFamily={FONTS.serif} fontWeight={700} sweep={sweep} depth={8} glow={0.8}>
                {TEXT_LINES.final[2]}
              </MetallicGoldText>
            </div>
          </>
        ) : null}
        <OrnamentDivider width={760} scale={0.6} progress={interpolate(f, [T + 34, T + 70], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} style={{marginTop: 34}} />
        <div style={{marginTop: 30, opacity: school, transform: `translateY(${(1 - school) * 16}px)`, textAlign: 'center',
          fontFamily: FONTS.sans, fontWeight: 500, fontSize: 40, letterSpacing: '0.08em', color: COLORS.ivory, lineHeight: 1.45,
          textShadow: '0 2px 12px rgba(0,0,0,0.7)'}}>
          {TEXT_LINES.school[0]}
          <br />
          {TEXT_LINES.school[1]}
        </div>
        <div style={{marginTop: 34, opacity: Math.min(1, year * 1.4), transform: `scale(${interpolate(year, [0, 1], [1.3, 1])})`}}>
          <MetallicGoldText fontSize={104} fontFamily={FONTS.sans} fontWeight={600} letterSpacing="0.28em" depth={6} glow={0.7} style={{marginLeft: '0.28em'}}>
            {TEXT.year}
          </MetallicGoldText>
        </div>
      </div>
      <LightSweep start={T + 100} duration={40} opacity={0.2} />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
