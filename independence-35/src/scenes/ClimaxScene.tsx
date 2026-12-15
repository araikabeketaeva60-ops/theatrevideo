import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLIMAX_SHOTS, CLIMAX_TITLES, TEXT_LINES} from '../config/timeline';
import {COLORS, FONTS} from '../config/theme';
import {ShotTrack} from '../components/ShotTrack';
import {SmartVideoCrop} from '../components/SmartVideoCrop';
import {CinematicGrade} from '../components/CinematicGrade';
import {MetallicGoldText} from '../components/MetallicGoldText';
import {CinematicTitle} from '../components/CinematicTitle';
import {GoldenParticles} from '../components/GoldenParticles';
import {LensFlare, LightRays} from '../components/LightSweep';
import {OrnamentDivider, OrnamentRosette} from '../components/KazakhOrnament';

type TitleDef = (typeof CLIMAX_TITLES)[number];

/** One independent premium title composition: double exposure + rays + burst + flare + metallic type. */
const TitleComposition: React.FC<{def: TitleDef; index: number; lines: readonly [string, string]}> = ({def, index, lines}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 13, stiffness: 110, mass: 1}});
  const exit = interpolate(f, [def.dur - 10, def.dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const flash = interpolate(f, [0, 2, 12], [1, 0.7, 0], {extrapolateRight: 'clamp'});
  const sweep = interpolate(f, [16, 50], [-0.15, 1.15], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const drift = interpolate(f, [0, def.dur], [0, 1], {easing: Easing.inOut(Easing.sin)});
  const flareX = interpolate(f, [0, 46], [index % 2 ? 980 : 100, index % 2 ? 100 : 980], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: COLORS.deepBlack}}>
      <SmartVideoCrop shot={def.base} extraFilter="brightness(1.35)" />
      <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.55}}>
        <SmartVideoCrop shot={def.overlay} extraFilter="brightness(0.9)" />
      </AbsoluteFill>
      <CinematicGrade tint={0.35} vignette={0.85} topShade={0.4} bottomShade={0.6} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 45% at 50% 50%, rgba(7,59,112,0.5), rgba(8,12,20,0.2) 70%, rgba(8,12,20,0.6) 100%)'}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <OrnamentRosette size={1350} rotation={f * 0.15 + index * 20} opacity={0.12} progress={interpolate(f, [0, 40], [0.2, 1], {extrapolateRight: 'clamp'})} />
      </AbsoluteFill>
      <LightRays opacity={0.42} color="244,215,139" origin={[540, -160]} spin={0.12} />
      <LightRays opacity={0.22} color="0,169,199" origin={[540, -160]} spin={-0.08} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: 1 - exit, filter: `blur(${exit * 12}px)`,
        transform: `scale(${(1 + drift * 0.04) * interpolate(s, [0, 1], [1.35, 1])})`}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -40}}>
          <CinematicTitle text={lines[0]} start={2} fontSize={100} weight={500} italic variant="ivory" stagger={2} trackingFrom={0.4} trackingTo={0.08} />
          <div style={{marginTop: 8, opacity: Math.min(1, s * 1.4), filter: `blur(${interpolate(f, [0, 9], [18, 0], {extrapolateRight: 'clamp'})}px)`}}>
            <MetallicGoldText fontSize={lines[1].length > 9 ? 168 : 212} fontFamily={FONTS.serif} fontWeight={700} sweep={sweep} depth={10} glow={0.85} letterSpacing="0.01em">
              {lines[1]}
            </MetallicGoldText>
          </div>
          <OrnamentDivider width={700} scale={0.55} progress={interpolate(f, [10, 44], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} style={{marginTop: 28}} />
        </div>
      </AbsoluteFill>
      <GoldenParticles mode="burst" burstAt={0} count={80} seed={`cb${index}`} origin={[540, 960]} sizeRange={[3, 12]} speed={1.2} />
      <GoldenParticles count={36} seed={`cd${index}`} opacity={0.8} sizeRange={[2, 7]} speed={1.4} />
      <LensFlare x={flareX} y={960} intensity={interpolate(f, [0, 4, 46], [0, 0.85, 0], {extrapolateRight: 'clamp'})} />
      <AbsoluteFill style={{backgroundColor: '#FFF4DA', opacity: flash, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{backgroundColor: '#FFF4DA', opacity: exit * 0.5, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** SCENE 06 — rapid montage between three title hits synced to the orchestral impacts. */
export const ClimaxScene: React.FC = () => {
  const linesFor = [TEXT_LINES.climax1, TEXT_LINES.climax2, TEXT_LINES.climax3] as const;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <ShotTrack shots={CLIMAX_SHOTS} sceneStart={1950} name="climax" />
      {CLIMAX_TITLES.map((t, i) => (
        <Sequence key={i} from={t.from} durationInFrames={t.dur} name={`TITLE ${t.text}`}>
          <TitleComposition def={t} index={i} lines={linesFor[i]} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
