import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, HEAD, mix, prog, spr, T, UI} from '../lib';
import {Card3D, Glitch, TopShade, Warning} from './ui';

/** Сканер находит ошибку ИИ: «жүгірді» — глагол, а не прилагательное. */
export const WarningAnimation: React.FC = () => {
  const fr = useCurrentFrame(), t = T.warn, found = T.qateles + 0.12;
  const a = spr(fr, t - 0.12, 14, 150), end = prog(fr, T.part3 - 0.12, T.part3 + 0.12);
  const scan = prog(fr, t + 0.08, found, Easing.inOut(Easing.quad)), red = spr(fr, found, 9, 200);
  const g = interpolate(fr - found * 60, [-1, 0, 10, 16, 20], [0, 1, 0.5, 0, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const hot = fr >= found * 60;
  return <div style={{position: 'absolute', inset: 0, opacity: 1 - end}}>
    <TopShade o={Math.min(1, a)} />
    <Glitch amount={g} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 700}}>
      <Card3D w={840} h={330} accent={hot ? C.red : C.gold} face="#FCFBF8" radius={38} rx={mix(a, 45, 5)} ry={mix(a, 20, -5) + Math.sin(fr / 20) * 1.5} scale={mix(a, 0.7, 1)} style={{left: 120, top: 250, opacity: Math.min(1, a * 2)}}>
        <div style={{fontFamily: UI, color: '#1B2434', padding: '30px 36px', fontWeight: 600}}>
          <div style={{fontSize: 34, color: '#6F7787'}}>ЖИ жауабы · сын есімдер:</div>
          <div style={{display: 'flex', gap: 18, marginTop: 26, fontSize: 52, fontWeight: 800}}>
            {['әдемі', 'биік', 'жүгірді'].map((w, i) => {const bad = i === 2 && hot; return <div key={w} style={{padding: '14px 24px', borderRadius: 24, background: bad ? C.red : '#EFEBE1', color: bad ? '#fff' : '#1B2434', transform: bad ? `scale(${mix(red, 1.35, 1.04)})` : undefined}}>{w}</div>;})}
          </div>
          <div style={{marginTop: 30, fontSize: 42, fontWeight: 800, color: '#D42A2E', opacity: Math.min(1, red), transform: `translateX(${mix(red, -50, 0)}px)`}}>✕ Қате: бұл — етістік</div>
        </div>
        {scan > 0 && scan < 1 && <div style={{position: 'absolute', top: 0, bottom: 0, left: `${scan * 92}%`, width: 8, background: C.gold, boxShadow: `-90px 0 0 0 ${C.gold}14, -50px 0 0 0 ${C.gold}22, 0 0 30px ${C.gold}`}} />}
      </Card3D>
    </Glitch>
    <div style={{position: 'absolute', left: 806, top: 190, transform: `scale(${mix(red, 2.4, 1)}) rotate(${Math.sin(fr / 5) * 4}deg)`, opacity: Math.min(1, red * 2)}}><Warning size={160} /></div>
  </div>;
};
