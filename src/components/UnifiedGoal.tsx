import {AbsoluteFill, Easing, useCurrentFrame} from 'remotion';
import {C, HEAD, mix, prog, spr, T, UI} from '../lib';
import {Card3D, goldText, milkText, Stage} from './ui';
import {LEVELS} from './LevelCard';

/** Кульминация: три карты -> три луча -> одна золотая цель. */
export const UnifiedGoal: React.FC = () => {
  const fr = useCurrentFrame(), t = T.goal;
  const o = prog(fr, t - 0.2, t + 0.1), end = prog(fr, T.goalEnd - 0.18, T.goalEnd, Easing.in(Easing.cubic));
  if (o <= 0) return null;
  const line = prog(fr, t + 0.25, t + 0.8, Easing.inOut(Easing.cubic)), hit = spr(fr, t + 0.72, 10, 150);
  const xs = [215, 540, 865], gy = 960, ring = prog(fr, t + 0.75, t + 1.5);
  return <AbsoluteFill style={{opacity: o * (1 - end)}}>
    <Stage />
    <AbsoluteFill style={{transform: `scale(${1 + 0.03 * prog(fr, t, T.goalEnd, Easing.linear)})`}}>
      <div style={{position: 'absolute', left: 540 - 520, top: gy - 520, width: 1040, height: 1040, borderRadius: 520, opacity: hit, background: `radial-gradient(circle, ${C.gold}55, transparent 62%)`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>
        {LEVELS.map((L, i) => {
          const d = `M${xs[i]} 640 C${xs[i]} 790 ${mix(0.6, xs[i], 540)} 800 540 ${gy - 40}`;
          return <g key={i} fill="none" strokeLinecap="round"><path d={d} stroke={L.color} strokeOpacity={0.25} strokeWidth={22} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} opacity={line > 0.01 ? 1 : 0} /><path d={d} stroke={L.color} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} opacity={line > 0.01 ? 1 : 0} />
            {line >= 1 && <path d={d} stroke={C.milk} strokeWidth={10} pathLength={1} strokeDasharray="0.06 0.94" strokeDashoffset={-((fr / 50 + i * 0.12) % 1)} />}</g>;
        })}
      </svg>
      {LEVELS.map((L, i) => {
        const p = spr(fr, t - 0.12 + i * 0.06, 14, 140);
        return <Card3D key={i} w={300} h={330} accent={L.color} depth={18} radius={34} perspective={1100} sweepAt={t + 0.85 + i * 0.08} ry={mix(p, 0, [20, 0, -20][i]) + Math.sin(fr / 30 + i) * 3} rx={mix(p, 50, 8)} scale={mix(p, 1.5, 1)}
          style={{left: mix(p, 540, xs[i]) - 150, top: mix(p, 850, 300 + (i === 1 ? -20 : 0)) + Math.sin(fr / 24 + i * 1.6) * 7, opacity: Math.min(1, p * 2)}}>
          <div style={{position: 'absolute', left: 80, top: 42, width: 136, height: 136, borderRadius: 38, background: `linear-gradient(145deg, ${L.color}, color-mix(in srgb, ${L.color} 60%, #101C30))`, boxShadow: `0 9px 0 color-mix(in srgb, ${L.color} 40%, #000)`, display: 'grid', placeItems: 'center'}}><L.Icon size={90} color={C.navy} /></div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 218, textAlign: 'center', fontFamily: HEAD, fontWeight: 900, fontSize: 48, letterSpacing: -1, color: L.color}}>{L.title}</div>
        </Card3D>;
      })}
      {/* объёмная мишень */}
      <div style={{position: 'absolute', left: 540 - 125, top: gy - 125, width: 250, height: 250, perspective: 900}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `scale(${mix(hit, 0.2, 1)}) rotateX(${mix(hit, 80, 22)}deg) rotateY(${mix(hit, -180, Math.sin(fr / 26) * 14)}deg)`, opacity: Math.min(1, hit * 2)}}>
          {Array.from({length: 12}, (_, i) => <div key={i} style={{position: 'absolute', inset: 0, borderRadius: 125, background: '#7D6236', transform: `translateZ(${-24 + i * 2}px)`}} />)}
          {[0, 28, 56, 86].map((q, i) => <div key={q} style={{position: 'absolute', inset: q, borderRadius: 125, transform: `translateZ(${i * 9}px)`, background: i % 2 ? C.navy : `linear-gradient(145deg, #FFF1CC, ${C.gold} 60%, #A98548)`, boxShadow: i % 2 ? 'none' : '0 6px 14px rgba(4,9,18,.45)'}} />)}
          <div style={{position: 'absolute', inset: 106, borderRadius: 30, background: C.gold2, transform: 'translateZ(40px)'}} />
        </div>
      </div>
      {ring > 0 && ring < 1 && [0, 1].map((k) => <div key={k} style={{position: 'absolute', left: 540 - 130, top: gy - 130, width: 260, height: 260, borderRadius: 200, boxSizing: 'border-box', border: `${8 * (1 - ring)}px solid ${C.gold2}`, transform: `scale(${1 + ring * (2.2 + k * 1.4)})`, opacity: 1 - ring}} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1112, textAlign: 'center', fontFamily: HEAD, fontWeight: 900, letterSpacing: -2}}>
        {[['3 ДЕҢГЕЙ —', milkText, 0.55], ['1 МАҚСАТ', goldText, 0.78]].map(([s, st, d], i) => {const p = spr(fr, t + (d as number), 12, 170); return <div key={i} style={{fontSize: i ? 138 : 104, lineHeight: 1.06, opacity: Math.min(1, p * 2), transform: `perspective(900px) translateZ(${mix(p, 420, 0)}px)`, ...(st as object)}}>{s as string}</div>;})}
      </div>
      <div style={{position: 'absolute', left: 120, right: 120, top: 1392, textAlign: 'center', fontFamily: UI, fontWeight: 600, fontSize: 43, lineHeight: 1.3, color: C.milk, opacity: prog(fr, t + 1.0, t + 1.3), transform: `translateY(${mix(prog(fr, t + 1.0, t + 1.4), 30, 0)}px)`}}>Мақсат бірдей.<br />Қолдау мен күрделілік <span style={{color: C.gold2}}>әртүрлі.</span></div>
    </AbsoluteFill>
  </AbsoluteFill>;
};
