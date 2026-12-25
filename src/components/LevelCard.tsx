import {useCurrentFrame} from 'remotion';
import {C, HEAD, mix, prog, spr, T, UI} from '../lib';
import {Card3D, IconMind, IconSolo, IconSupport} from './ui';

export const LEVELS = [
  {n: 1, title: 'ҚОЛДАУ', color: C.green, Icon: IconSupport, at: T.c1, text: 'Мәтіннен сын есімдерді тірек сұрақтар арқылы тап. Сөйлем үлгілерін пайдаланып, үш сөйлем құра.'},
  {n: 2, title: 'ОРТА', color: C.blue, Icon: IconSolo, at: T.c2, text: 'Мәтіннен сын есімдерді өз бетіңше тауып, олармен үш сөйлем құра.'},
  {n: 3, title: 'КҮРДЕЛІ', color: C.gold, Icon: IconMind, at: T.c3, text: 'Мәтіннен сын есімдерді тауып, олармен үш мазмұнды сөйлем құра. Сын есімдердің қолданысын түсіндір.'},
];

/** Активная карта впереди, предыдущие уходят в глубину стопки. */
export const LevelCard: React.FC<{i: number}> = ({i}) => {
  const fr = useCurrentFrame();
  const L = LEVELS[i], p = spr(fr, L.at - 0.1, 14, 130);
  if (p <= 0.001) return null;
  const back = LEVELS.slice(i + 1).reduce((s, x) => s + spr(fr, x.at - 0.1, 18, 130), 0);
  const out = prog(fr, T.goal - 0.2, T.goal + 0.1), fl = Math.sin(fr / 28 + i) * 5;
  return <Card3D w={880} h={470} accent={L.color} radius={44} depth={16} sweepAt={L.at + 0.35} perspective={1500}
    ry={mix(p, 95, 0) + Math.sin(fr / 34) * 3.5 * (1 - Math.min(1, back))} rx={mix(p, 12, 3)} rz={mix(p, 8, 0)} scale={mix(p, 0.65, 1) * (1 - 0.065 * back)}
    style={{left: 100 + mix(p, 700, 0), top: 850 - back * 52 + fl, zIndex: i, opacity: Math.min(1, p * 2) * (out > 0 && i < 2 ? 0 : 1 - out)}}>
    <div style={{position: 'absolute', left: 38, top: 34, width: 124, height: 124, borderRadius: 34, background: `linear-gradient(145deg, ${L.color}, color-mix(in srgb, ${L.color} 60%, #101C30))`, boxShadow: `0 8px 0 color-mix(in srgb, ${L.color} 40%, #000)`, display: 'grid', placeItems: 'center', transform: `scale(${spr(fr, L.at + 0.08, 9, 190)})`}}><L.Icon size={82} color={C.navy} p={prog(fr, L.at + 0.1, L.at + 0.8)} /></div>
    <div style={{position: 'absolute', left: 194, top: 40, fontFamily: UI, fontWeight: 700, fontSize: 32, color: C.milk, opacity: 0.75}}>{L.n}-деңгей</div>
    <div style={{position: 'absolute', left: 192, top: 74, fontFamily: HEAD, fontWeight: 900, fontSize: 78, letterSpacing: -1, lineHeight: 1.05, color: L.color}}>{L.title}</div>
    <div style={{position: 'absolute', left: 40, right: 34, top: 196, fontFamily: UI, fontWeight: 600, fontSize: i === 1 ? 56 : 45, lineHeight: 1.28, color: C.milk, opacity: prog(fr, L.at + 0.1, L.at + 0.4), transform: `translateY(${mix(prog(fr, L.at + 0.1, L.at + 0.5), 24, 0)}px)`}}>{L.text}</div>
  </Card3D>;
};
