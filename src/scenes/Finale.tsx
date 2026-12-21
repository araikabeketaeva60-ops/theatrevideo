import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Curtain} from '../fx/Curtain';
import {FilmGrain, Haze, Particles, Spotlight, Vignette} from '../fx/Atmosphere';
import {Caption, GoldText} from '../fx/GoldText';
import {content} from '../content';
import {C, W} from '../timeline';
import {sans, serifItalic} from '../fonts';

export const FINALE_LEAD = 36; // finale starts this many frames before 39.0 s so the curtain meets on the downbeat

const LOGO = 600;

/** 00:39–00:45 — curtain closes, logo, ПРЕМЬЕРАҒА ДАЙЫНДЫҚ, ЖУЫРДА, blackout. */
export const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const close = interpolate(f, [0, FINALE_LEAD], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const shut = f >= FINALE_LEAD;
  const spot = interpolate(f, [FINALE_LEAD - 4, FINALE_LEAD + 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const logoIn = spring({frame: f - (FINALE_LEAD + 8), fps, config: {damping: 22, stiffness: 60, mass: 1.2}});
  const blackout = interpolate(f, [186, 214], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  const sweepP = interpolate(f, [FINALE_LEAD + 34, FINALE_LEAD + 64], [-40, 140], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lineW = interpolate(f, [FINALE_LEAD + 50, FINALE_LEAD + 74], [0, 150], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const premO = interpolate(f, [FINALE_LEAD + 50, FINALE_LEAD + 68], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill>
      {/* after the curtain meets, the stage behind is irrelevant: paint black */}
      {shut && <AbsoluteFill style={{backgroundColor: C.black}} />}
      <Curtain close={close} />
      {/* spotlight on the closed curtain */}
      <AbsoluteFill style={{opacity: spot}}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 38% at 50% 40%, rgba(255,220,190,0.22), rgba(9,7,9,0) 70%)', mixBlendMode: 'screen'}} />
        <Spotlight intensity={0.55} pool />
        <Haze opacity={0.4} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 42%, rgba(0,0,0,0) 30%, rgba(9,7,9,0.85) 100%)', opacity: spot}} />

      {/* logo (unaltered artwork, round-cropped to its own gold rim) */}
      <div
        style={{
          position: 'absolute',
          left: (W - LOGO) / 2,
          top: 300,
          width: LOGO,
          height: LOGO,
          opacity: Math.min(1, logoIn * 1.3),
          transform: `scale(${0.82 + logoIn * 0.18})`,
          filter: `blur(${(1 - Math.min(1, logoIn)) * 14}px)`,
        }}
      >
        <div style={{position: 'absolute', inset: -90, borderRadius: '50%', background: 'radial-gradient(circle, rgba(214,181,122,0.45), rgba(214,181,122,0) 65%)', filter: 'blur(10px)'}} />
        <Img src={staticFile('logo.png')} style={{position: 'absolute', inset: 0, width: LOGO, height: LOGO, clipPath: 'circle(49.4% at 50% 50%)', boxShadow: '0 30px 80px rgba(0,0,0,0.8)'}} />
        {/* gold light sweep over the logo */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: 'circle(49.4% at 50% 50%)',
            background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweepP - 14}%, rgba(255,240,200,0.75) ${sweepP}%, rgba(255,255,255,0) ${sweepP + 14}%)`,
            mixBlendMode: 'screen',
          }}
        />
      </div>

      {/* ПРЕМЬЕРАҒА ДАЙЫНДЫҚ */}
      <div style={{position: 'absolute', top: 975, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: premO}}>
        <div style={{width: lineW, height: 2, background: `linear-gradient(90deg, transparent, ${C.gold})`}} />
        <div
          style={{
            fontFamily: sans,
            fontWeight: 500,
            fontSize: 44,
            whiteSpace: 'nowrap',
            letterSpacing: 9 + (1 - premO) * 12,
            color: C.gold,
            textShadow: '0 2px 12px rgba(0,0,0,0.9)',
          }}
        >
          {content.premiere}
        </div>
        <div style={{width: lineW, height: 2, background: `linear-gradient(90deg, ${C.gold}, transparent)`}} />
      </div>

      {/* ЖУЫРДА */}
      <div style={{position: 'absolute', top: 1040, left: 0, right: 0}}>
        <GoldText text={content.soon} size={190} start={FINALE_LEAD + 72} dur={22} reveal="rise" depth={14} weight={700} letterSpacing={14} />
      </div>

      {/* tagline */}
      <div style={{position: 'absolute', top: 1300, left: 60, right: 60}}>
        <Caption text={content.tagline} start={FINALE_LEAD + 100} size={60} font={serifItalic} italic color={C.warm} dur={24} weight={600} />
      </div>

      <Particles count={40} seed="finale" opacity={spot * 0.8} speed={0.5} />
      <Vignette strength={0.7} />
      <FilmGrain opacity={0.07} />
      <AbsoluteFill style={{backgroundColor: C.black, opacity: blackout}} />
    </AbsoluteFill>
  );
};
