import type {ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {color, enter, inOut, ramp, safe} from '../BrandTheme';
import {at, seg} from '../timeline';
import {Icon} from './Icons';
import {Gold, MotionTypography} from './MotionTypography';

/** «Бірінші қадамды бүгін таңдаңыз» */
export const PayoffTitle = () => {
  const f = useCurrentFrame();
  if (f < seg('step').from || f >= seg('today').end + 1) return null;
  return (
    <AbsoluteFill style={{opacity: 1 - ramp(f, seg('today').end - 4, 5)}}>
      <MotionTypography top={safe.top + 50} size={88} lines={[
        {from: at(28.66), content: 'БІРІНШІ ҚАДАМДЫ'},
        {from: at(30.24), content: <><Gold>БҮГІН</Gold> ТАҢДАҢЫЗ</>},
      ]} />
      <div style={{position: 'absolute', left: 400, width: 280, top: safe.top + 272, height: 4, borderRadius: 2, backgroundColor: color.gold, transform: `scaleX(${ramp(f, at(30.3), 14, inOut)})`}} />
    </AbsoluteFill>
  );
};

const Row = ({icon, text, from, top}: {icon: 'bookmark' | 'follow'; text: ReactNode; from: number; top: number}) => {
  const f = useCurrentFrame();
  const p = ramp(f, from, 10);
  if (p === 0) return null;
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top, height: 138, borderRadius: 30, backgroundColor: color.ivory, border: `2px solid ${color.gold}`, boxShadow: '0 22px 50px rgba(16,28,48,.3)', display: 'flex', alignItems: 'center', gap: 32, padding: '0 40px', boxSizing: 'border-box', color: color.navy, fontSize: 44, lineHeight: 1.16, fontWeight: 600, ...enter(p, 18)}}>
      <Icon name={icon} size={62} stroke={color.navy} fill={icon === 'bookmark' && f > from + 12 ? color.gold : 'none'} />
      <span>{text}</span>
    </div>
  );
};

export const FinalCTA = () => (
  <>
    <Row icon="bookmark" text={<>Кейін қолдану үшін<br />сақтап алыңыз</>} from={at(34.8)} top={safe.top + 5} />
    <Row icon="follow" text="Парақшаға жазылыңыз" from={at(41.34)} top={safe.top + 159} />
  </>
);
