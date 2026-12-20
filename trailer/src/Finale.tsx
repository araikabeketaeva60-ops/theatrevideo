import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {GoldDust, Grain} from './Effects';
import {GoldText} from './GoldText';

// Final card: velvet curtain, gold spotlight, logo, ПРЕМЬЕРАҒА ДАЙЫНДЫҚ / ЖУЫРДА / closing line.
export const Finale: React.FC<{logoAt: number; subAt: number; soonAt: number; lastAt: number}> = ({logoAt, subAt, soonAt, lastAt}) => {
  const f = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const D = durationInFrames;

  const fadeIn = interpolate(f, [0, 14], [0, 1], {extrapolateRight: 'clamp'});
  const sway = Math.sin(f / 38) * 6;
  const curtainScale = interpolate(f, [0, D], [1.08, 1.0]);

  const spot = interpolate(f, [4, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const lf = f - logoAt;
  const logoO = interpolate(lf, [0, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  const logoS = interpolate(lf, [0, 80], [0.9, 1.0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const logoBlur = interpolate(lf, [0, 30], [16, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const sweep = interpolate(lf, [28, 28 + fps * 1.2], [-40, 140], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  const glow = 0.35 + 0.15 * Math.sin(f / 12);
  // Logo moves up when the lower text arrives.
  const lift = interpolate(f, [subAt - 10, subAt + 14], [0, -70], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const soonFlash = interpolate(f, [soonAt - 1, soonAt, soonAt + 14], [0, 0.55, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const LOGO = 700;
  return (
    <AbsoluteFill style={{backgroundColor: '#10090C', opacity: fadeIn}}>
      <AbsoluteFill style={{transform: `scale(${curtainScale}) translateX(${sway}px)`}}>
        <Img src={staticFile('curtain.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {/* darkness except the spotlight pool */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 62% 40% at 50% 40%, rgba(16,9,12,0) 0%, rgba(16,9,12,${0.35 + 0.35 * (1 - spot)}) 55%, rgba(16,9,12,0.94) 100%)`,
        }}
      />
      {/* gold spotlight beam from above */}
      <AbsoluteFill
        style={{
          opacity: spot * 0.55,
          background: 'linear-gradient(180deg, rgba(245,222,170,0.55) 0%, rgba(212,175,55,0.18) 45%, rgba(212,175,55,0) 80%)',
          clipPath: 'polygon(41% -2%, 59% -2%, 92% 78%, 8% 78%)',
          filter: 'blur(40px)',
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill
        style={{
          opacity: spot * 0.6,
          background: 'radial-gradient(ellipse 48% 10% at 50% 74%, rgba(245,222,170,0.5) 0%, rgba(212,175,55,0) 100%)',
          mixBlendMode: 'screen',
        }}
      />
      <GoldDust count={60} opacity={spot} seed="fin" />

      {/* logo */}
      <div
        style={{
          position: 'absolute',
          left: (1080 - LOGO) / 2,
          top: 300 + lift,
          width: LOGO,
          height: LOGO,
          opacity: logoO,
          transform: `scale(${logoS})`,
          filter: `blur(${logoBlur}px) drop-shadow(0 0 ${50 + glow * 40}px rgba(212,175,55,${glow}))`,
        }}
      >
        <div style={{position: 'absolute', inset: 0, clipPath: 'circle(48.6% at 50% 50%)'}}>
          <Img src={staticFile('logo.png')} style={{width: '100%', height: '100%'}} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep - 12}%, rgba(255,246,215,0.75) ${sweep}%, rgba(255,255,255,0) ${sweep + 12}%)`,
              mixBlendMode: 'overlay',
            }}
          />
        </div>
      </div>

      <Sequence from={subAt} layout="none">
        <GoldText text="ПРЕМЬЕРАҒА ДАЙЫНДЫҚ" durationInFrames={D - subAt} size={52} y={60} style="small" tracking={0.16} />
      </Sequence>
      <Sequence from={soonAt} layout="none">
        <GoldText text="ЖУЫРДА" durationInFrames={D - soonAt + 12} size={190} y={68.5} style="flash" tracking={0.08} />
      </Sequence>
      <Sequence from={lastAt} layout="none">
        <GoldText
          text={'Болашақ актерлердің\nалғашқы қадамына куә болыңыз.'}
          durationInFrames={D - lastAt + 12}
          size={50}
          y={78}
          style="whisper"
          tracking={0.02}
        />
      </Sequence>
      <AbsoluteFill style={{background: 'rgba(255,240,200,1)', opacity: soonFlash, mixBlendMode: 'screen'}} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};

