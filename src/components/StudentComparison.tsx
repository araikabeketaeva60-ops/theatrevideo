import {useCurrentFrame} from 'remotion';
import {C, HEAD, mix, prog, spr, T, UI} from '../lib';
import {Card3D, Check, goldText, milkText, TopShade} from './ui';

export const StudentComparison: React.FC = () => {
  const fr = useCurrentFrame();
  const a = spr(fr, T.student1, 13, 130), b = spr(fr, T.student2 - 0.05, 13, 130);
  const q = prog(fr, T.question - 0.1, T.question + 0.3), end = prog(fr, T.questionEnd - 0.3, T.questionEnd);
  const fill = prog(fr, T.student1 + 0.35, T.student1 + 1.5), done = spr(fr, T.student1 + 1.4, 9, 200);
  const stall = prog(fr, T.student2 + 0.2, T.student2 + 0.5) * 0.07;
  const hand = Math.min(1, prog(fr, T.student2 + 0.1, T.student2 + 0.6)) * 40 + (fr > (T.student2 + 0.6) * 60 ? Math.sin(fr * 0.9) * 5 : 0);
  const blink = Math.floor(fr / 14) % 2 ? 1 : 0.35;
  const fl = Math.sin(fr / 26) * 6;
  const title = {fontFamily: HEAD, fontWeight: 800, fontSize: 45, lineHeight: 1.08, color: C.milk, position: 'absolute', left: 30, right: 20, top: 168} as const;
  const bar = {position: 'absolute', left: 30, right: 30, bottom: 30, height: 26, borderRadius: 13, background: '#0A1322', overflow: 'hidden'} as const;
  return <div style={{position: 'absolute', inset: 0, opacity: 1 - end}}>
    <TopShade o={1} />
    <div style={{position: 'absolute', inset: 0, opacity: 1 - q, transform: `translateY(${-70 * q}px) scale(${1 - 0.12 * q})`}}>
      <Card3D w={446} h={350} accent={C.green} ry={mix(a, 85, 13)} rx={mix(a, 20, 4)} scale={mix(a, 0.6, 1)} sweepAt={T.student1 + 1.4} style={{left: mix(b, 317, 72), top: 240 + fl, opacity: Math.min(1, a * 2)}}>
        <div style={{position: 'absolute', left: 30, top: 28, width: 112, height: 112, borderRadius: 56, background: `${C.green}26`, border: `4px solid ${C.green}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center'}}><Check size={66} color={C.green} p={prog(fr, T.student1 + 1.35, T.student1 + 1.65)} /></div>
        <div style={{position: 'absolute', right: 30, top: 42, fontFamily: UI, fontWeight: 800, fontSize: 64, color: C.green, fontVariantNumeric: 'tabular-nums', transform: `scale(${1 + 0.12 * done * (1 - prog(fr, T.student1 + 1.5, T.student1 + 1.9))})`, transformOrigin: '100% 50%'}}>{`${Math.floor(fill * 2)}:${String(Math.round(fill * 120) % 60).padStart(2, '0')}`}</div>
        <div style={title}>2 минутта орындады</div>
        <div style={bar}><div style={{height: '100%', width: `${fill * 100}%`, borderRadius: 13, background: `linear-gradient(90deg, #23935F, ${C.green})`}} /></div>
      </Card3D>
      <Card3D w={446} h={350} accent={C.red} ry={mix(b, -85, -13)} rx={mix(b, 20, 4)} scale={mix(b, 0.6, 1)} style={{left: 562, top: 240 - fl, opacity: Math.min(1, b * 2)}}>
        <svg width={118} height={118} viewBox="0 0 100 100" style={{position: 'absolute', left: 28, top: 26}}><circle cx="50" cy="54" r="40" fill={`${C.red}22`} stroke={C.red} strokeWidth="6" /><path d="M40 5h20M50 5v9" stroke={C.red} strokeWidth="7" strokeLinecap="round" /><path d="M50 54V28" stroke={C.milk} strokeWidth="6" strokeLinecap="round" transform={`rotate(${hand} 50 54)`} /><circle cx="50" cy="54" r="5" fill={C.milk} /></svg>
        <div style={{position: 'absolute', right: 30, top: 42, fontFamily: UI, fontWeight: 800, fontSize: 64, color: C.red, opacity: blink}}>0%</div>
        <div style={title}>Әлі бастай алмады</div>
        <div style={bar}><div style={{height: '100%', width: `${stall * 100}%`, borderRadius: 13, background: C.red, opacity: blink}} /></div>
      </Card3D>
    </div>
    {q > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: HEAD, fontWeight: 900, letterSpacing: -1, lineHeight: 1.08}}>
      {[['Бір тапсырма', 104, goldText], ['бәріне келе ме?', 96, milkText]].map(([t, s, st], i) => {const p = spr(fr, T.question + i * 0.14, 13, 170); return <div key={i} style={{fontSize: s as number, opacity: Math.min(1, p * 1.5), transform: `perspective(900px) translateY(${mix(p, 70, 0)}px) rotateX(${mix(p, -70, 0)}deg)`, ...(st as object)}}>{t as string}</div>;})}
      <div style={{width: 640 * prog(fr, T.question + 0.3, T.question + 0.8), height: 8, borderRadius: 4, margin: '34px auto 0', background: `linear-gradient(90deg, ${C.gold}, ${C.gold2})`}} />
    </div>}
  </div>;
};
