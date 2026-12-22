import React from 'react';
import {Easing, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';

export const NAVY = '#101C30', GOLD = '#D6B57A', WHITE = '#FAF7F2', GREEN = '#36C98F', RED = '#FF5050';
export const HEAD = 'Mont', SERIF = 'LoraI', NUM = 'Unb';
export const METAL = 'linear-gradient(172deg,#FFF6DF 4%,#F1D9A6 24%,#D6B57A 44%,#94703A 53%,#E6C88C 61%,#FFF0CC 80%,#B88E4F 98%)';

export const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const out = Easing.out(Easing.cubic), inout = Easing.inOut(Easing.cubic);
export const sp = (f: number, at: number, damping = 13, stiffness = 190, mass = 0.6) =>
  f < at ? 0 : spring({frame: f - at, fps: 30, config: {damping, stiffness, mass}});
/** deterministic pseudo random */
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const shake = (f: number, at: number, amp = 14, len = 10) => {
  if (f < at || f > at + len) return [0, 0];
  const k = amp * (1 - (f - at) / len) ** 2;
  return [Math.sin((f - at) * 2.6 + 1) * k, Math.cos((f - at) * 3.1) * k];
};
export const abs = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});
const SOFT = '0 4px 14px rgba(8,14,26,.65), 0 1px 3px rgba(8,14,26,.6)';

/** Truly extruded text: stacked translateZ slices, metallic face, moving light sweep. */
export const Text3D: React.FC<{text: string; size: number; at: number; font?: string; depth?: number; ry?: number; rx?: number; face?: string; side?: [number, number, number]; from?: number; weight?: number; sweepAt?: number}> =
({text, size, at, font = HEAD, depth = 16, ry = 0, rx = 0, face = METAL, side = [122, 86, 38], from = 1.9, weight = 900, sweepAt}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = sp(f, at, 11, 210, 0.55), t = f - at;
  const scale = from + (1 - from) * s;
  const wob = Math.sin(t / 11) * 7;
  const step = size / 230;
  const sw = ip(t, [(sweepAt ?? 4), (sweepAt ?? 4) + 15], [-60, 160]);
  const base: React.CSSProperties = {fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.16, letterSpacing: '-0.025em', whiteSpace: 'nowrap', padding: '0 .06em .04em'};
  return (
    <div style={{perspective: 1500, opacity: ip(t, [0, 2], [0, 1])}}>
      <div style={{position: 'relative', display: 'inline-block', transformStyle: 'preserve-3d', transform: `scale(${scale}) rotateY(${ry + wob + (1 - s) * -40}deg) rotateX(${rx + (1 - s) * 25}deg)`}}>
        <div style={{...base, position: 'absolute', inset: 0, color: 'rgba(5,10,20,.75)', transform: `translate3d(${size * .03}px,${size * .06}px,${-depth * step - 2}px)`, filter: `blur(${size * .045}px)`}}>{text}</div>
        {Array.from({length: depth}, (_, i) => {
          const k = i / depth;
          return <div key={i} style={{...base, position: 'absolute', inset: 0, transform: `translate3d(${(depth - i) * step * .28}px,${(depth - i) * step * .5}px,${-(depth - i) * step}px)`, color: `rgb(${side.map((c) => Math.round(c * (0.42 + 0.62 * k))).join(',')})`}}>{text}</div>;
        })}
        <div style={{...base, position: 'relative', backgroundImage: face, WebkitBackgroundClip: 'text', color: 'transparent'}}>{text}</div>
        <div style={{...base, position: 'absolute', inset: 0, transform: 'translateZ(.5px)', backgroundImage: `linear-gradient(105deg,transparent ${sw - 16}%,rgba(255,255,255,.95) ${sw}%,transparent ${sw + 16}%)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>{text}</div>
      </div>
    </div>
  );
};

/** Mask reveal: the word rises out of an invisible slot. */
export const Reveal: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; dy?: number}> = ({at, children, style, dy = 115}) => {
  const f = useCurrentFrame(), s = sp(f, at, 16, 190, 0.6);
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', padding: '.12em .05em .2em', margin: '-.12em -.05em -.2em', verticalAlign: 'bottom'}}>
      <span style={{display: 'inline-block', transform: `translateY(${(1 - s) * dy}%) rotate(${(1 - s) * 5}deg)`, opacity: f < at ? 0 : 1, ...style}}>{children}</span>
    </span>
  );
};

export const Head: React.FC<{size: number; color?: string; shadow?: boolean; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = WHITE, shadow = true, children, style}) => (
  <div style={{fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.025em', color, textAlign: 'center', whiteSpace: 'nowrap', textShadow: shadow ? SOFT : undefined, ...style}}>{children}</div>
);

export type W = [string, number, boolean?];
/** Word-synced editorial caption: serif italic, spoken word swells, key words turn gold and get an underline. */
export const Caption: React.FC<{words: W[]; until: number; y: number; size?: number; color?: string}> = ({words, until, y, size = 58, color = WHITE}) => {
  const f = useCurrentFrame();
  if (f < words[0][1] || f >= until) return null;
  const o = ip(f, [until - 4, until], [1, 0]);
  return (
    <div style={abs({left: 60, right: 60, top: y, textAlign: 'center', opacity: o, fontFamily: SERIF, fontWeight: 600, fontSize: size, lineHeight: 1.25, color, textShadow: SOFT})}>
      {words.map(([w, at, hi], i) => {
        const next = words[i + 1]?.[1] ?? until, active = f >= at && f < next, s = sp(f, at, 12, 220, .5);
        return (
          <span key={i} style={{display: 'inline-block', position: 'relative', margin: '0 .13em', opacity: s, color: hi ? '#F0D29B' : undefined, fontWeight: hi ? 700 : 600,
            transform: `translateY(${(1 - s) * 26}px) scale(${active ? 1.07 : 1})`, filter: `blur(${(1 - Math.min(1, s)) * 6}px)`}}>
            {w}
            {hi && <span style={abs({left: 0, bottom: 0, height: 5, borderRadius: 3, background: GOLD, width: `${ip(f, [at + 2, at + 9], [0, 100], out)}%`})} />}
          </span>
        );
      })}
    </div>
  );
};

export const Chip: React.FC<{n: string; at: number; until: number; dark?: boolean}> = ({n, at, until}) => {
  const f = useCurrentFrame(); if (f < at || f >= until) return null;
  const s = sp(f, at);
  return (
    <div style={abs({right: 90, top: 250, padding: '14px 30px', borderRadius: 60, background: 'rgba(16,28,48,.82)', border: `2px solid ${GOLD}`, boxShadow: '0 12px 34px rgba(8,14,26,.4)', transform: `translateX(${(1 - s) * 260}px)`, opacity: ip(f, [until - 4, until], [1, 0]), fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: GOLD, letterSpacing: '.04em'})}>
      {n}<span style={{opacity: .6, fontWeight: 600}}> / 03</span>
    </div>
  );
};

export const Sheet: React.FC<{w: number; h: number; ink?: number; tint?: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({w, h, ink = 1, tint, children, style}) => (
  <div style={{position: 'relative', width: w, height: h, borderRadius: 6, background: 'linear-gradient(155deg,#fff 0%,#FAF7F2 55%,#E9E3D9 100%)', boxShadow: '0 26px 50px rgba(4,9,18,.5), 0 3px 8px rgba(4,9,18,.35)', ...style}}>
    <div style={abs({inset: 0, borderRadius: 6, background: 'repeating-linear-gradient(transparent 0 43px,rgba(60,90,140,.13) 43px 45px)', margin: '26px 0'})} />
    {ink > 0 && <Img src={staticFile('bardy.png')} style={abs({left: '15%', width: '70%', top: '50%', transform: 'translateY(-50%)', clipPath: `inset(-10% ${100 - ink * 100}% -10% 0)`, filter: tint})} />}
    {children}
  </div>
);

export const Marker: React.FC<{x: number; y: number; color?: string; scale?: number}> = ({x, y, color = '#22262c', scale = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(38) scale(${scale})`}>
    <g transform="translate(26 14)" opacity=".22"><rect x="-17" y="-330" width="34" height="310" rx="14" /></g>
    <path d="M-5 -3 Q0 5 5 -3 L10 -34 L-10 -34 Z" fill={color} />
    <path d="M-11 -32 H11 L18 -76 H-18 Z" fill="#e9e6e0" />
    <rect x="-20" y="-330" width="40" height="258" rx="7" fill="#f8f6f1" /><rect x="-20" y="-330" width="12" height="258" rx="6" fill="#d5d1c8" />
    <rect x="-20" y="-250" width="40" height="86" fill={color} /><rect x="-21" y="-352" width="42" height="34" rx="8" fill={color} />
  </g>
);

export const Check: React.FC<{at: number; size: number}> = ({at, size}) => {
  const f = useCurrentFrame(); if (f < at) return null; const s = sp(f, at, 9, 230, .5);
  return (
    <svg width={size} height={size} viewBox="-60 -60 120 120" style={{overflow: 'visible', transform: `scale(${s})`}}>
      <circle r={50 + ip(f, [at, at + 12], [0, 46], out)} fill="none" stroke={GREEN} strokeWidth="5" opacity={ip(f, [at, at + 12], [.9, 0])} />
      <circle r="50" fill={GREEN} stroke="#fff" strokeWidth="6" />
      <path d="M-22 2 L-6 19 L25 -17" fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="70" strokeDashoffset={ip(f, [at + 2, at + 8], [70, 0])} />
    </svg>
  );
};

export const Lock: React.FC<{at: number; shut: number; size: number}> = ({at, shut, size}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at, 11, 200, .6), c = sp(f, shut, 14, 420, .4), k = f >= shut ? 1 + .1 * Math.exp(-(f - shut) / 3) : 1;
  return (
    <svg width={size} height={size * 1.2} viewBox="-100 -140 200 240" style={{overflow: 'visible', transform: `scale(${s * k}) rotate(${(1 - s) * -25}deg)`, filter: 'drop-shadow(0 16px 18px rgba(8,14,26,.45))'}}>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stopColor="#FFF3D3" /><stop offset=".4" stopColor="#D6B57A" /><stop offset=".56" stopColor="#9A7439" /><stop offset=".72" stopColor="#EBCF96" /><stop offset="1" stopColor="#B48A4A" /></linearGradient>
        <linearGradient id="ls" x1="0" x2="1"><stop offset="0" stopColor="#8d99ab" /><stop offset=".35" stopColor="#fff" /><stop offset="1" stopColor="#76839a" /></linearGradient>
      </defs>
      <g transform={`translate(0 ${(1 - c) * -34})`}><path d="M-46 -8 V-58 A46 46 0 0 1 46 -58 V-8" fill="none" stroke="#4d5a70" strokeWidth="27" transform="translate(6 6)" /><path d="M-46 -8 V-58 A46 46 0 0 1 46 -58 V-8" fill="none" stroke="url(#ls)" strokeWidth="24" /></g>
      {[10, 8, 6, 4, 2].map((d) => <rect key={d} x={-78 + d} y={-20 + d} width="156" height="118" rx="22" fill="#6d4f22" />)}
      <rect x="-78" y="-20" width="156" height="118" rx="22" fill="url(#lg)" /><rect x="-70" y="-13" width="140" height="104" rx="17" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2.5" />
      <circle cy="30" r="14" fill={NAVY} /><path d="M-6 34 L-10 66 H10 L6 34 Z" fill={NAVY} />
    </svg>
  );
};

export const Pupil: React.FC<{lit: number; hand: boolean; dim: number}> = ({lit, hand, dim}) => (
  <svg viewBox="0 0 80 92" width="100%" style={{overflow: 'visible', filter: lit > .05 ? `drop-shadow(0 0 ${14 * lit}px rgba(240,205,140,.95))` : undefined}}>
    <g fill={lit > .5 ? '#F3D698' : WHITE} opacity={lit > .5 ? 1 : .82 - .55 * dim}>
      <circle cx="40" cy="36" r="16" /><path d="M10 92 C10 66 24 57 40 57 C56 57 70 66 70 92 Z" />
      {hand && <path d="M61 78 L70 24" stroke="#F3D698" strokeWidth="12" strokeLinecap="round" transform={`translate(0 ${(1 - lit) * 60})`} opacity={lit} />}
    </g>
  </svg>
);
