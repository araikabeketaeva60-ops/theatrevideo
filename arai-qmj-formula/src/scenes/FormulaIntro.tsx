import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, F, rgba} from '../BrandTheme';
import {AnimatedNumber} from '../components/AnimatedNumber';
import {clamp, GlassCard, SceneIn, Sfx, useSpring} from '../components/Kit';

export const PARTS = ['Сынып, пән', 'Тақырып', 'Оқу мақсаты', 'Саралау', 'Уақыт', 'Формат'];
const POS = [
  [80, 440],
  [680, 440],
  [40, 790],
  [720, 790],
  [80, 1140],
  [680, 1140],
];
const CX = 540;
const CY = 880;

const Card: React.FC<{i: number}> = ({i}) => {
  const d = 8 + i * 4;
  const sp = useSpring(d, {damping: 15, stiffness: 160, mass: 0.7});
  const [x, y] = POS[i];
  const dx = (CX - (x + 160)) * (1 - sp) * 0.6;
  const dy = (CY - (y + 55)) * (1 - sp) * 0.6;
  return (
    <GlassCard style={{left: x, top: y, width: 320, height: 110, opacity: sp, transform: `translate(${dx}px, ${dy}px) scale(${0.7 + 0.3 * sp})`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px'}}>
      <div style={{fontFamily: F.number, fontWeight: 800, fontSize: 40, color: C.gold}}>{String(i + 1).padStart(2, '0')}</div>
      <div style={{width: 1.5, height: 46, background: rgba(C.gold, 0.5)}} />
      <div style={{fontFamily: F.sub, fontWeight: 600, fontSize: 30, color: C.ivory, lineHeight: 1.1}}>{PARTS[i]}</div>
    </GlassCard>
  );
};

/** SCENE 03 — solution: big gold «6» with six staggered cards. */
export const FormulaIntro: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, dur], [1, 1.05], clamp);
  const ring = interpolate(f, [2, 26], [0, 1], clamp);
  const per = 2 * Math.PI * 250;
  return (
    <SceneIn dur={dur} inFrames={6}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`}}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <circle cx={CX} cy={CY} r={250} fill="none" stroke={rgba(C.gold, 0.75)} strokeWidth={2} strokeDasharray={per} strokeDashoffset={per * (1 - ring)} transform={`rotate(-90 ${CX} ${CY})`} />
          <circle cx={CX} cy={CY} r={300} fill="none" stroke={rgba(C.gold, 0.18)} strokeWidth={1} strokeDasharray="3 9" />
          {POS.map(([x, y], i) => {
            const p = interpolate(f, [10 + i * 4, 22 + i * 4], [0, 1], clamp);
            const x1 = x + 160;
            const y1 = y + 55;
            const ang = Math.atan2(y1 - CY, x1 - CX);
            const x0 = CX + Math.cos(ang) * 250;
            const y0 = CY + Math.sin(ang) * 250;
            return <line key={i} x1={x0} y1={y0} x2={x0 + (x1 - x0) * p * 0.55} y2={y0 + (y1 - y0) * p * 0.55} stroke={rgba(C.gold, 0.45)} strokeWidth={1.5} />;
          })}
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: CY - 290, display: 'flex', justifyContent: 'center'}}>
          <AnimatedNumber value="6" size={520} delay={0} />
        </div>
        {POS.map((_, i) => (
          <Card key={i} i={i} />
        ))}
      </div>
      <Sfx name="chime_digital" at={6} volume={0.8} />
      <Sfx name="typing" at={14} volume={0.35} />
    </SceneIn>
  );
};
