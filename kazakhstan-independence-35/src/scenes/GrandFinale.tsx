import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CinematicText} from '../components/CinematicText';
import {GoldTitle} from '../components/GoldTitle';
import {LightLeak} from '../components/FilmGrain';
import {SceneBase, SceneProps} from '../components/SceneBase';
import {COLORS, FONTS} from '../config/colors';
import {DURATION_S, FINALE, sec} from '../config/timeline';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Navy depth over the sky so the gold type reads; the flag's sun & the children stay untouched below. */
const Depth: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [sec(0.2), sec(1.4)], [0, 1], {...clamp, easing: Easing.inOut(Easing.ease)});
  return (
    <AbsoluteFill
      style={{
        opacity: a,
        background: `linear-gradient(180deg, rgba(16,28,48,0.86) 0%, rgba(16,28,48,0.74) 28%, rgba(16,28,48,0.45) 42%, rgba(16,28,48,0) 56%), linear-gradient(0deg, rgba(10,18,32,0.35) 0%, rgba(10,18,32,0) 25%)`,
      }}
    />
  );
};

const Typography: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t0 = FINALE.start;
  const at = (s: number) => (s - t0) * fps;
  const cx = 0.58 * 1080;
  const numSpring = spring({frame: frame - at(FINALE.numberAt), fps, config: {damping: 20, stiffness: 70, mass: 1}});
  const numScale = interpolate(numSpring, [0, 1], [0.86, 1]);
  const lineW = interpolate(frame, [at(FINALE.unitAt), at(FINALE.unitAt + 0.9)], [0, 420], {...clamp, easing: Easing.out(Easing.cubic)});
  const block: React.CSSProperties = {position: 'absolute', left: cx, transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap'};
  return (
    <AbsoluteFill>
      <div style={{...block, top: 214}}>
        <CinematicText text={FINALE.line1} size={42} t={frame - at(FINALE.line1At)} life={sec(4)} goldGlow={0.45} />
      </div>
      <div style={{...block, top: 258, fontVariantNumeric: 'lining-nums', fontFeatureSettings: '"lnum" 1', transform: `translateX(-50%) scale(${numScale})`, transformOrigin: '50% 60%'}}>
        <GoldTitle text={FINALE.number} size={284} t={frame - at(FINALE.numberAt)} revealDur={0.9} font="serif" weight={700} tracking={0.0} bloom={0.9} shimmerAt={0.7} lineHeight={1.0} />
      </div>
      <div style={{...block, top: 540}}>
        <GoldTitle text={FINALE.unit} size={56} t={frame - at(FINALE.unitAt)} revealDur={0.6} tracking={0.5} bloom={0.4} shimmerAt={0.9} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: cx - lineW / 2,
          top: 630,
          width: lineW,
          height: 2,
          background: `linear-gradient(90deg, rgba(214,181,122,0), ${COLORS.gold}, rgba(214,181,122,0))`,
        }}
      />
      <div style={{...block, left: 0.6 * 1080, top: 648}}>
        <CinematicText text={FINALE.slogan} size={47} t={frame - at(FINALE.sloganAt)} life={sec(3)} goldGlow={0.3} font="serif" />
      </div>
    </AbsoluteFill>
  );
};

const FadeOut: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, sec(DURATION_S - FINALE.fadeOutFrom) - 1], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  return <AbsoluteFill style={{backgroundColor: '#000', opacity: a}} />;
};

const Leak: React.FC = () => {
  const f = useCurrentFrame();
  return <LightLeak progress={interpolate(f, [0, sec(2.4)], [0, 1], clamp)} strength={0.14} />;
};

/** 08 — GRAND FINALE: ҚАЗАҚСТАН ТӘУЕЛСІЗДІГІНЕ · 35 · ЖЫЛ · Тәуелсіздігіміз тұғырлы болсын! */
export const GrandFinale: React.FC<SceneProps> = (p) => {
  const len = sec(DURATION_S - FINALE.start);
  if (p.layer === 'video') {
    return (
      <SceneBase {...p} id="GrandFinale">
        <Sequence from={sec(FINALE.start)} durationInFrames={len} name="finale depth">
          {p.titles ? <Depth /> : null}
        </Sequence>
        <Sequence from={sec(FINALE.numberAt - 0.3)} durationInFrames={sec(2.4)} name="finale light">
          <AbsoluteFill>
            <Leak />
          </AbsoluteFill>
        </Sequence>
      </SceneBase>
    );
  }
  return (
    <>
      {p.titles ? (
        <Sequence from={sec(FINALE.start)} durationInFrames={len} name="finale typography">
          <Typography />
        </Sequence>
      ) : null}
      <Sequence from={sec(FINALE.fadeOutFrom)} durationInFrames={sec(DURATION_S - FINALE.fadeOutFrom)} name="fade to black">
        <FadeOut />
      </Sequence>
    </>
  );
};
