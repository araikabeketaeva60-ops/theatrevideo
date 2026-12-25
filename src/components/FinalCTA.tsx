import {useCurrentFrame} from 'remotion';
import {C, HEAD, mix, prog, spr, T} from '../lib';
import {goldText, IconBell, LightSweep, milkText, TopShade} from './ui';

export const FinalCTA: React.FC = () => {
  const fr = useCurrentFrame(), t = T.part3;
  const a = spr(fr, t, 11, 160), up = spr(fr, T.cta - 0.1, 16, 130), b = spr(fr, T.cta + 0.05, 11, 160);
  const press = Math.max(0, 1 - Math.abs(fr - T.press * 60) / 9), wave = prog(fr, T.press, T.press + 0.7);
  const cur = prog(fr, T.press - 0.75, T.press - 0.1);
  const lens = Math.sin((fr - t * 60) / 22);
  return <div style={{position: 'absolute', inset: 0, fontFamily: HEAD, textAlign: 'center'}}>
    <TopShade o={prog(fr, t - 0.1, t + 0.2)} />
    {/* золотой ореол */}
    <div style={{position: 'absolute', left: 40, top: 60, width: 1000, height: 640, opacity: 0.5 * a + 0.4 * press, background: `radial-gradient(50% 50% at 50% 50%, ${C.gold}66, transparent)`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 220, transform: `translateY(${mix(up, 40, -18)}px) scale(${mix(up, 1, 0.8)})`, transformOrigin: '50% 0'}}>
      <div style={{fontSize: 170, fontWeight: 900, letterSpacing: -5, lineHeight: 1.05, opacity: Math.min(1, a * 2), transform: `perspective(1000px) rotateX(${mix(a, 80, 0)}deg) scale(${mix(a, 1.5, 1)})`, ...goldText}}>3-бөлім</div>
      <div style={{position: 'relative', display: 'inline-block', fontSize: 74, fontWeight: 800, letterSpacing: -1, marginTop: 22, ...milkText}}>
        {'ЖИ-дің қатесін табу'.split(' ').map((w, i) => {const p = spr(fr, t + 0.3 + i * 0.12, 13, 180); return <span key={w} style={{display: 'inline-block', marginRight: i < 2 ? 20 : 0, opacity: Math.min(1, p * 2), transform: `translateY(${mix(p, 50, 0)}px)`, color: i === 1 ? '#FF7A7C' : C.milk}}>{w}</span>;})}
        <svg width={150} height={150} viewBox="0 0 60 60" style={{position: 'absolute', left: 385 + lens * 330, top: -26, opacity: prog(fr, t + 0.6, t + 0.9) * (1 - up)}}><path d="M38 38l15 15" stroke={C.gold} strokeWidth="7" strokeLinecap="round" /><circle cx="24" cy="24" r="19" fill={`${C.gold2}22`} stroke={C.gold2} strokeWidth="4" /></svg>
      </div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 488, display: 'flex', justifyContent: 'center', opacity: Math.min(1, b * 2)}}>
      <div style={{position: 'relative', transform: `translateY(${mix(b, 90, 0) + 9 * press}px) scale(${mix(b, 0.6, 1) * (1 + 0.02 * Math.sin(fr / 9)) * (1 - 0.07 * press)})`}}>
        {wave > 0 && wave < 1 && <div style={{position: 'absolute', inset: -34 * wave, borderRadius: 100, border: `${7 * (1 - wave)}px solid ${C.gold2}`, opacity: 1 - wave}} />}
        <div style={{position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 22, padding: '26px 58px 28px 48px', borderRadius: 70, fontSize: 72, fontWeight: 900, lineHeight: 1, color: C.navy, background: `linear-gradient(180deg, #FFF0C9, ${C.gold})`, boxShadow: `0 ${13 - 9 * press}px 0 #8E7142, 0 34px 50px rgba(4,9,18,.6)`}}>
          <div style={{transform: `rotate(${wave > 0 ? Math.sin(fr / 2.6) * 18 * (1 - wave) : 0}deg)`, transformOrigin: '50% 10%'}}><IconBell size={72} color={C.navy} /></div>ЖАЗЫЛЫҢЫЗ
          <LightSweep at={T.cta + 0.5} dur={0.8} strength={0.95} /><LightSweep at={T.press + 0.1} dur={0.9} strength={0.95} />
        </div>
        <svg width={104} height={104} viewBox="0 0 48 48" style={{position: 'absolute', right: mix(cur, -120, -22), top: mix(cur, 260, 84), opacity: cur, transform: `scale(${1 - 0.15 * press})`}}><path d="M10 4l28 20-12 3 7 13-6 3-7-13-9 8z" fill={C.milk} stroke={C.navy} strokeWidth="3" strokeLinejoin="round" /></svg>
      </div>
    </div>
  </div>;
};
