import {interpolate, useCurrentFrame} from 'remotion';
import {C, HEAD, mix, prog, spr, T} from '../lib';
import {Cross, Doc, Glitch, goldText, LightSweep, milkText, Student, TopShade} from './ui';

export const ViralHook: React.FC = () => {
  const fr = useCurrentFrame();
  const end = T.student1 - 0.1;
  const swap = prog(fr, T.toAll - 0.12, T.toAll + 0.3);
  const leave = prog(fr, end - 0.05, end + 0.25);
  const hit = spr(fr, -0.03, 13, 190);
  const strike = prog(fr, T.qate + 0.05, T.qate + 0.35);
  const x = spr(fr, T.qate + 0.1, 9, 180);
  const g = interpolate(fr, [0, 2, 5, 13, 38, 41, 52], [0, 0.7, 0.5, 0, 0, 0.7, 0], {extrapolateRight: 'clamp'});
  const badge = spr(fr, T.second - 0.55, 11, 160);
  const word = (at: number) => spr(fr, at, 13, 190);
  const shake = Math.sin(fr * 1.9) * 9 * Math.max(0, 1 - Math.abs(fr - (T.qate + 0.18) * 60) / 14);
  return <div style={{position: 'absolute', inset: 0, fontFamily: HEAD, opacity: 1 - leave}}>
    <TopShade o={1} />
    {/* Фаза 1: заголовок (читается уже на первом кадре = обложка) */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 178, textAlign: 'center', opacity: 1 - swap, transform: `translate(${shake}px, ${-90 * swap}px) scale(${mix(hit, 1.16, 1)})`}}>
      <Glitch amount={g}>
        <div style={{fontSize: 92, fontWeight: 800, lineHeight: 1, ...milkText}}>ЖИ-ге</div>
        <div style={{position: 'relative', display: 'inline-block', fontSize: 184, fontWeight: 900, lineHeight: 1.04, letterSpacing: -4, color: C.red, textShadow: '0 2px 0 #7E1518,0 4px 0 #7E1518,0 6px 0 #7E1518,0 8px 0 #7E1518,0 10px 0 #7E1518,0 24px 34px rgba(4,9,18,.6)'}}>
          ҚАТЕ
          <div style={{position: 'absolute', left: -26, top: '49%', height: 20, width: `calc(${strike} * (100% + 52px))`, borderRadius: 10, background: `linear-gradient(90deg, ${C.gold}, ${C.gold2})`, transform: 'rotate(-5deg)', boxShadow: '0 6px 0 #8E7142, 0 12px 22px rgba(4,9,18,.6)'}} />
        </div>
        <div style={{fontSize: 76, fontWeight: 800, lineHeight: 1.12, ...milkText}}>жазып келіппін</div>
      </Glitch>
    </div>
    <div style={{position: 'absolute', left: 838, top: 176, width: 128, height: 128, borderRadius: 64, background: `radial-gradient(circle at 35% 28%, #FF8587, ${C.red} 55%, #B3262A)`, boxShadow: '0 10px 0 #7E1518, 0 26px 40px rgba(4,9,18,.6)', display: 'grid', placeItems: 'center', opacity: (1 - swap) * Math.min(1, x * 2), transform: `scale(${mix(x, 2.2, 1)}) rotate(${mix(x, -50, 8)}deg)`}}>
      <Cross size={80} color="#fff" p={prog(fr, T.qate + 0.15, T.qate + 0.45)} />
    </div>
    {/* Плашка «2-бөлім» */}
    <div style={{position: 'absolute', left: 0, right: 0, top: mix(swap, 556, 196), display: 'flex', justifyContent: 'center', opacity: Math.min(1, badge * 1.6)}}>
      <div style={{position: 'relative', overflow: 'hidden', padding: '12px 44px 14px', borderRadius: 50, fontSize: 50, fontWeight: 800, color: C.navy, background: `linear-gradient(180deg, ${C.gold2}, ${C.gold})`, boxShadow: `0 7px 0 #8E7142, 0 0 ${60 * Math.max(0, 1 - Math.abs(fr - 125) / 50)}px ${C.gold}, 0 22px 34px rgba(4,9,18,.5)`, transform: `scale(${mix(badge, 0.3, 1) * mix(swap, 1, 0.86)}) rotate(${mix(badge, -14, 0)}deg)`}}>
        2-бөлім<LightSweep at={T.second - 0.25} dur={0.9} strength={0.95} />
      </div>
    </div>
    {/* Фаза 2: одно задание разлетается всем */}
    {swap > 0 && <div style={{position: 'absolute', inset: 0, opacity: swap}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 286, textAlign: 'center', fontSize: 92, fontWeight: 900, lineHeight: 1.04, letterSpacing: -1}}>
        <span style={{display: 'inline-block', transform: `scale(${mix(word(T.one - 0.05), 0.6, 1)})`, opacity: word(T.one - 0.05), ...goldText}}>БІР ТАПСЫРМА</span>
      </div>
      {[0, 1, 2, 3].map((i) => {
        const a = spr(fr, T.toAll + i * 0.07, 13, 170), d = spr(fr, T.one + 0.18 + i * 0.09, 14, 110), cx = 210 + i * 220;
        return <div key={i}>
          <div style={{position: 'absolute', left: cx - 62, top: 420, transform: `scale(${a})`}}><Student w={124} tone={[C.green, C.blue, C.gold, C.red][i]} /></div>
          <div style={{position: 'absolute', left: mix(d, 540, cx) - 33 + 46, top: mix(d, 340, 476), opacity: Math.min(1, d * 3), transform: `perspective(500px) rotateY(${mix(d, 540, -16)}deg) scale(${mix(d, 0.4, 1)})`}}><Doc w={62} /></div>
        </div>;
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 556, textAlign: 'center', fontSize: 52, fontWeight: 800, opacity: word(T.toAll), ...milkText}}>бәріне бірдей</div>
    </div>}
  </div>;
};
