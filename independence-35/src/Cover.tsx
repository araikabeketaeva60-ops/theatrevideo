import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COLORS, FONTS} from './config/theme';
import {TEXT} from './config/timeline';
import {MetallicGoldText} from './components/MetallicGoldText';
import {GoldenParticles} from './components/GoldenParticles';
import {LightRays} from './components/LightSweep';
import {OrnamentDivider, OrnamentRosette} from './components/KazakhOrnament';
import {CinematicGrade} from './components/CinematicGrade';
import {FilmGrain} from './components/FilmGrain';

const Tile: React.FC<{src: string; x: number; y: number; rot: number; pos?: string}> = ({src, x, y, rot, pos = 'center'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 230, height: 300, transform: `rotate(${rot}deg)`, borderRadius: 18, overflow: 'hidden',
    border: `3px solid ${COLORS.warmGold}`, boxShadow: '0 18px 40px rgba(0,0,0,0.6), 0 0 24px rgba(212,175,55,0.35)'}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: 'contrast(1.1) saturate(1.05)'}} />
  </div>
);

/** Instagram Reels cover — 1080×1920, title kept inside the central safe area. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLORS.deepBlack}}>
    {/* authentic flag & honor guard frame as the base plate */}
    <Img src={staticFile('assets/cover_flag.jpg')} style={{position: 'absolute', width: 1080, height: 1974, top: -27, objectFit: 'cover',
      filter: 'brightness(0.5) contrast(1.15) saturate(1.05)'}} />
    <CinematicGrade tint={0.25} vignette={0.9} topShade={0.6} bottomShade={0.85} />
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 55% at 50% 45%, rgba(7,59,112,0.82) 0%, rgba(7,59,112,0.7) 50%, rgba(8,12,20,0.92) 100%)`}} />
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', top: -120}}>
      <OrnamentRosette size={1500} rotation={8} opacity={0.14} />
    </AbsoluteFill>
    <LightRays opacity={0.42} color="244,215,139" origin={[540, -200]} spin={0} />
    <LightRays opacity={0.2} color="0,169,199" origin={[540, -200]} spin={0} />
    {/* big 35 */}
    <div style={{position: 'absolute', top: 90, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <MetallicGoldText fontSize={640} fontFamily={FONTS.serif} fontWeight={700} sweep={0.42} depth={14} glow={1} letterSpacing="-0.02em">
        {TEXT.big35}
      </MetallicGoldText>
    </div>
    <div style={{position: 'absolute', top: 290, width: '100%', textAlign: 'center', fontFamily: FONTS.sans, fontWeight: 500, fontSize: 40,
      letterSpacing: '0.42em', color: COLORS.ivory, textShadow: '0 2px 10px rgba(0,0,0,0.8)'}}>
      {TEXT.years}
    </div>
    {/* title */}
    <div style={{position: 'absolute', top: 930, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
      {TEXT.cover.map((l, i) => (
        <MetallicGoldText key={l} fontSize={i === 0 ? 120 : 104} fontFamily={FONTS.serif} fontWeight={700} depth={7} glow={0.8} letterSpacing="0.08em"
          sweep={i === 0 ? 0.6 : -1} style={{marginLeft: '0.08em'}}>
          {l}
        </MetallicGoldText>
      ))}
      <OrnamentDivider width={760} scale={0.62} style={{marginTop: 26}} />
    </div>
    {/* authentic event moments */}
    <Tile src="assets/cover_dance.jpg" x={95} y={1450} rot={-6} pos="45% 50%" />
    <Tile src="assets/cover_child.jpg" x={425} y={1425} rot={0} pos="55% 40%" />
    <Tile src="assets/cover_singer.jpg" x={755} y={1450} rot={6} pos="55% 45%" />
    <GoldenParticles count={70} seed="cover" sizeRange={[2, 10]} />
    <div style={{position: 'absolute', bottom: 95, width: '100%', textAlign: 'center', fontFamily: FONTS.sans, fontWeight: 500, fontSize: 30,
      letterSpacing: '0.12em', color: COLORS.warmGold, textShadow: '0 2px 10px rgba(0,0,0,0.8)'}}>
      {TEXT.school}
    </div>
    <FilmGrain opacity={0.06} />
  </AbsoluteFill>
);
