import {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, prog} from '../lib';

/** Световой блик, пробегающий по поверхности. */
export const LightSweep: React.FC<{at: number; dur?: number; strength?: number}> = ({at, dur = 0.8, strength = 0.5}) => {
  const p = prog(useCurrentFrame(), at, at + dur);
  if (p <= 0 || p >= 1) return null;
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 'inherit', pointerEvents: 'none'}}>
    <div style={{position: 'absolute', top: '-50%', height: '200%', width: '35%', left: `${-60 + p * 200}%`, transform: 'rotate(18deg)', background: `linear-gradient(90deg, transparent, rgba(255,246,222,${strength}), transparent)`}} />
  </div>;
};

/** Настоящая объёмная плита: стопка слоёв по оси Z образует торец. */
export const Card3D: React.FC<{w: number; h: number; rx?: number; ry?: number; rz?: number; scale?: number; accent: string; radius?: number; depth?: number; style?: CSSProperties; sweepAt?: number; children?: ReactNode; face?: string; perspective?: number}> =
({w, h, rx = 0, ry = 0, rz = 0, scale = 1, accent, radius = 36, depth = 14, style, sweepAt, children, face, perspective = 1300}) => (
  <div style={{position: 'absolute', width: w, height: h, perspective, ...style}}>
    <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
      <div style={{position: 'absolute', inset: 10, borderRadius: radius, transform: `translateZ(${-depth * 2.4}px)`, boxShadow: '0 40px 70px 12px rgba(4,9,18,.55)'}} />
      {Array.from({length: depth}, (_, i) => <div key={i} style={{position: 'absolute', inset: 0, borderRadius: radius, transform: `translateZ(${-(depth - i) * 1.8}px)`, background: i % 14 === 0 ? '#070D18' : `color-mix(in srgb, ${accent} ${18 + i * 3}%, #0A1322)`}} />)}
      <div style={{position: 'absolute', inset: 0, borderRadius: radius, background: face ?? `radial-gradient(120% 90% at 12% 0%, color-mix(in srgb, ${accent} 26%, #1C2E4D) 0%, #17263F 45%, #101C30 100%)`, border: `2.5px solid color-mix(in srgb, ${accent} 75%, transparent)`, boxSizing: 'border-box', overflow: 'hidden'}}>
        {children}
        {sweepAt !== undefined && <LightSweep at={sweepAt} strength={0.3} />}
      </div>
    </div>
  </div>
);

/** Тёмно-синяя сцена: перспективная сетка, золотой свет, частицы. */
export const Stage: React.FC<{opacity?: number; glow?: string}> = ({opacity = 1, glow = C.gold}) => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{opacity, overflow: 'hidden', background: `radial-gradient(80% 50% at 50% 34%, #22385E 0%, ${C.navy} 55%, ${C.deep} 100%)`}}>
    <div style={{position: 'absolute', left: -700, right: -700, bottom: -60, height: 1800, transform: 'perspective(1200px) rotateX(55deg)', transformOrigin: '50% 100%',
      backgroundImage: `linear-gradient(${C.gold}40 2px, transparent 2px), linear-gradient(90deg, ${C.gold}40 2px, transparent 2px)`, backgroundSize: '120px 120px', backgroundPosition: `0 ${(fr * 1.2) % 120}px`, maskImage: 'linear-gradient(transparent, #000 75%)'}} />
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(45% 26% at 50% 45%, ${glow}22, transparent)`}} />
    {Array.from({length: 26}, (_, i) => {
      const x = (i * 397) % 1080, sp = 0.5 + (i % 5) * 0.28, y = 1920 - ((i * 211 + fr * sp) % 1960), s = 3 + (i % 4) * 1.6;
      return <div key={i} style={{position: 'absolute', left: x + Math.sin(fr / 60 + i) * 14, top: y, width: s, height: s, borderRadius: 9, background: i % 3 ? C.gold2 : C.milk, opacity: 0.16 + 0.3 * Math.abs(Math.sin(fr / 45 + i))}} />;
    })}
  </AbsoluteFill>;
};

/** Глитч ТОЛЬКО для графики: цветные копии со сдвигом. */
export const Glitch: React.FC<{amount: number; children: ReactNode; style?: CSSProperties}> = ({amount, children, style}) => {
  const fr = useCurrentFrame();
  if (amount <= 0.01) return <div style={{position: 'relative', ...style}}>{children}</div>;
  const j = Math.sin(Math.floor(fr / 2) * 12.9898) * 14 * amount, k = Math.abs(Math.sin(Math.floor(fr / 3) * 7.1)) * 65;
  return <div style={{position: 'relative', transform: `translateX(${j * 0.4}px)`, ...style}}>
    {children}
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${8 + j}px)`, clipPath: `inset(${k}% -5% ${Math.max(0, 88 - k)}% -5%)`, filter: 'sepia(1) saturate(2.2) brightness(1.15)', opacity: 0.9}}>{children}</div>
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${-8 + j}px)`, clipPath: `inset(${(k + 38) % 85}% -5% ${Math.max(0, 90 - ((k + 38) % 85))}% -5%)`, filter: 'sepia(1) hue-rotate(170deg) saturate(2.5)', opacity: 0.9}}>{children}</div>
  </div>;
};

/** Затемнение верха кадра под типографику. Лицо не затрагивает. */
export const TopShade: React.FC<{o: number}> = ({o}) => <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 760, opacity: o, background: 'linear-gradient(180deg, rgba(10,18,32,.96) 0%, rgba(12,21,37,.93) 45%, rgba(14,25,43,.78) 65%, rgba(15,27,46,.42) 82%, rgba(16,28,48,0) 100%)'}} />;

export const extrude = (n: number, col: string) => Array.from({length: n}, (_, i) => `0 ${i + 1}px 0 ${col}`).join(',') + `, 0 ${n + 8}px 24px rgba(4,9,18,.55)`;
export const goldText: CSSProperties = {color: C.gold2, textShadow: extrude(7, '#8E7142')};
export const milkText: CSSProperties = {color: C.milk, textShadow: extrude(6, '#3B4C6B')};

type I = {size?: number; color: string; p?: number};
const S: React.FC<{size?: number; children: ReactNode; color: string}> = ({size = 64, children, color}) => <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" style={{display: 'block', overflow: 'visible'}}>{children}</svg>;
const dash = (p: number) => ({pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p});
export const Check: React.FC<I> = ({p = 1, ...q}) => <S {...q}><path d="M10 25l10 10 19-22" {...dash(p)} strokeWidth={6} /></S>;
export const Cross: React.FC<I> = ({p = 1, ...q}) => <S {...q}><path d="M12 12l24 24" {...dash(interpolate(p, [0, 0.5], [0, 1], {extrapolateRight: 'clamp'}))} strokeWidth={6.5} /><path d="M36 12L12 36" {...dash(interpolate(p, [0.5, 1], [0, 1], {extrapolateLeft: 'clamp'}))} strokeWidth={6.5} opacity={p > 0.5 ? 1 : 0} /></S>;
/** Поддержка: ладонь держит росток-сердце. */
export const IconSupport: React.FC<I> = ({p = 1, ...q}) => <S {...q}><path d="M6 33h7l6 4h12c3 0 3-5 0-5h-7M31 33l8-4c3-1 5 2 3 4l-10 9H19l-6-3H6" {...dash(p)} /><path d="M24 24c-7-5-10-8-10-12a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 12z" {...dash(p)} transform={`translate(0 ${-2 * Math.sin(p * 6)})`} /></S>;
/** Самостоятельная работа: карандаш и лист. */
export const IconSolo: React.FC<I> = ({p = 1, ...q}) => <S {...q}><path d="M38 26v12a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4h12" {...dash(p)} /><path d="M20 29l2-8L37 6l6 6-15 15-8 2z" {...dash(p)} /></S>;
/** Интеллект: мозг-лампа с лучами. */
export const IconMind: React.FC<I> = ({p = 1, ...q}) => <S {...q}><path d="M18 34c0-5-6-7-6-15a12 12 0 0 1 24 0c0 8-6 10-6 15zM19 40h10M21 45h6" {...dash(p)} /><path d="M24 34V22M19 18l5 4 5-4" {...dash(p)} /><path d="M24 1v2M5 7l2 2M43 7l-2 2M2 21h3M43 21h3" {...dash(p)} /></S>;
export const IconBell: React.FC<I> = ({p = 1, ...q}) => <S {...q}><path d="M12 34V21a12 12 0 0 1 24 0v13l4 4H8zM20 43h8" {...dash(p)} /></S>;
export const Warning: React.FC<{size: number}> = ({size}) => <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block', overflow: 'visible'}}>
  <path d="M50 14L92 86H8z" transform="translate(0 7)" fill="#7E1518" stroke="#7E1518" strokeWidth="14" strokeLinejoin="round" />
  <path d="M50 14L92 86H8z" fill={C.red} stroke={C.red} strokeWidth="14" strokeLinejoin="round" />
  <path d="M50 38v24" stroke="#fff" strokeWidth="9" strokeLinecap="round" /><circle cx="50" cy="78" r="5.6" fill="#fff" />
</svg>;
export const Doc: React.FC<{w?: number}> = ({w = 110}) => <svg width={w} height={w * 1.25} viewBox="0 0 80 100" style={{display: 'block', overflow: 'visible'}}>
  <rect x="5" y="6" width="74" height="94" rx="10" fill="#8E7142" /><rect x="0" y="0" width="74" height="94" rx="10" fill={C.milk} />
  <rect x="12" y="15" width="34" height="8" rx="4" fill={C.gold} />{[34, 47, 60, 73].map((y, i) => <rect key={y} x="12" y={y} width={[50, 42, 50, 30][i]} height="6" rx="3" fill="#9AA7BD" />)}
</svg>;
export const Student: React.FC<{w?: number; tone: string}> = ({w = 110, tone}) => <svg width={w} height={w} viewBox="0 0 100 100" style={{display: 'block'}}><circle cx="50" cy="50" r="47" fill={C.navy2} stroke={tone} strokeWidth="5" /><circle cx="50" cy="39" r="16" fill={tone} /><path d="M20 82c2-20 16-26 30-26s28 6 30 26a46 46 0 0 1-60 0z" fill={tone} /></svg>;
