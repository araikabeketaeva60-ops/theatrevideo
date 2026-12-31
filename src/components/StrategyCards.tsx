import type {ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {color, ramp} from '../BrandTheme';
import {at} from '../timeline';
import {Icon} from './Icons';
import {SPLIT_OUT} from './VideoLayer';

const bar = (p: number) => <div style={{flex: 1, height: 8, borderRadius: 4, backgroundColor: 'rgba(248,245,239,.16)', overflow: 'hidden'}}><div style={{height: '100%', width: `${p * 100}%`, backgroundColor: color.gold}} /></div>;
const tick = (p: number) => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="26" height="26" rx="8" stroke="rgba(248,245,239,.4)" /><path d="M9 15.500l4.200 4.200L21.500 10.500" stroke={color.gold} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />
  </svg>
);

const CARDS: {t: number; no: string; title: string; icon: 'target' | 'calendar' | 'check'; detail: (f: number, s: number) => ReactNode}[] = [
  {t: 18.98, no: '01', title: 'ҮШ БАСЫМ МАҚСАТ', icon: 'target', detail: (f, s) => [0, 1, 2].map((i) => <div key={i} style={{display: 'flex', flex: 1}}>{bar(ramp(f, s + 7 + i * 6, 16))}</div>)},
  {t: 20.8, no: '02', title: 'АЙЛЫҚ ҚАДАМДАР', icon: 'calendar', detail: (f, s) => Array.from({length: 12}, (_, i) => <div key={i} style={{display: 'flex', flex: 1}}>{bar(ramp(f, s + 7 + i * 2, 6))}</div>)},
  {t: 22.54, no: '03', title: 'КҮНДЕЛІКТІ ӘРЕКЕТТЕР', icon: 'check', detail: (f, s) => [0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i}>{tick(ramp(f, s + 8 + i * 4, 7))}</div>)},
];

export const StrategyCards = () => {
  const f = useCurrentFrame();
  const out = ramp(f, SPLIT_OUT - 3, 8);
  if (f < at(CARDS[0].t) - 6 || out === 1) return null;
  return (
    <AbsoluteFill style={{perspective: 1500, opacity: 1 - out, transform: `translateY(${out * 40}px)`}}>
      {CARDS.map((c, i) => {
        const s = at(c.t) - 3;
        const p = ramp(f, s, 12);
        return (
          <div key={c.no} style={{position: 'absolute', left: 60, width: 960, top: 846 + i * 184, height: 168, borderRadius: 28, backgroundColor: color.navy, border: '1.5px solid rgba(214,181,122,.45)', boxShadow: '0 22px 46px rgba(16,28,48,.22)', display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 34}px) rotateX(${(1 - p) * -10}deg)`}}>
            <Icon name={c.icon} size={74} />
            <div style={{flex: 1}}>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 20, color: color.white, whiteSpace: 'nowrap'}}>
                <span style={{fontSize: 32, fontWeight: 600, color: color.gold}}>{c.no}</span>
                <span style={{fontSize: 48, fontWeight: 700, letterSpacing: '-0.01em'}}>{c.title}</span>
              </div>
              <div style={{display: 'flex', alignItems: 'center', gap: 10, height: 30, marginTop: 16}}>{c.detail(f, s)}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
