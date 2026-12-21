import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, F} from '../theme';
import {clamp} from '../util';

export const PW = 540; // page width
export const PH = 760; // page height

const half = PW / 2;

const faceBase: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  width: half + 1,
  height: PH,
  overflow: 'hidden',
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
};

/** Clip a 540×760 page node to one half */
const Slice: React.FC<{node: React.ReactNode; offset: number}> = ({node, offset}) => (
  <div style={{position: 'absolute', left: -offset, top: 0, width: PW, height: PH}}>{node}</div>
);

/**
 * A page leaf hinged at the spine (x = 0). Built from two segments so the outer half
 * lags behind and the page bends while it turns (realistic page curl).
 * angle: 0 = lying on the right, 180 = lying on the left.
 */
export const PageLeaf: React.FC<{
  angle: number;
  front: React.ReactNode;
  back: React.ReactNode;
  z: number;
  stiff?: boolean;
  thickness?: number;
}> = ({angle, front, back, z, stiff}) => {
  const s = Math.sin((angle * Math.PI) / 180);
  const curl = stiff ? 0 : s * 28 * (angle < 90 ? 1 : 0.6);
  const shade = clamp(s) * 0.35;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: -PH / 2,
        width: half,
        height: PH,
        transformStyle: 'preserve-3d',
        transformOrigin: '0 50%',
        transform: `translateZ(${z}px) rotateY(${-angle}deg)`,
      }}
    >
      {/* segment A front */}
      <div style={{...faceBase, left: 0}}>
        <Slice node={front} offset={0} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, rgba(0,0,0,${shade * 0.6}), rgba(0,0,0,${shade * 0.2}))`}} />
      </div>
      {/* segment A back */}
      <div style={{...faceBase, left: 0, transform: 'rotateY(180deg)'}}>
        <Slice node={back} offset={half} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(270deg, rgba(0,0,0,${shade * 0.5}), rgba(0,0,0,0))`}} />
      </div>
      {/* segment B (outer half) */}
      <div
        style={{
          position: 'absolute',
          left: half,
          top: 0,
          width: half,
          height: PH,
          transformStyle: 'preserve-3d',
          transformOrigin: '0 50%',
          transform: `rotateY(${-curl}deg)`,
        }}
      >
        <div style={{...faceBase, left: 0}}>
          <Slice node={front} offset={half} />
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, rgba(0,0,0,${shade * 0.2}), rgba(255,255,255,${shade * 0.25}) 60%, rgba(0,0,0,${shade * 0.4}))`}} />
        </div>
        <div style={{...faceBase, left: 0, transform: 'rotateY(180deg)'}}>
          <Slice node={back} offset={0} />
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, rgba(0,0,0,${shade * 0.4}), rgba(0,0,0,0))`}} />
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ page designs */

export const Paper: React.FC<{children?: React.ReactNode; side: 'left' | 'right'}> = ({children, side}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Img src={staticFile('tex/paper.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
    {/* gutter shadow near the spine */}
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          side === 'right'
            ? 'linear-gradient(90deg, rgba(60,40,20,0.38) 0%, rgba(60,40,20,0.1) 7%, rgba(0,0,0,0) 16%)'
            : 'linear-gradient(270deg, rgba(60,40,20,0.38) 0%, rgba(60,40,20,0.1) 7%, rgba(0,0,0,0) 16%)',
      }}
    />
    {children}
  </div>
);

export const Ornament: React.FC<{width?: number; color?: string}> = ({width = 220, color = C.goldDark}) => (
  <svg width={width} height={width * 0.12} viewBox="0 0 200 24">
    <path d="M10 12 H78" stroke={color} strokeWidth="1.2" />
    <path d="M122 12 H190" stroke={color} strokeWidth="1.2" />
    <path
      d="M100 3 C92 3 88 9 92 13 C95 16 99 13 97 10 M100 3 C108 3 112 9 108 13 C105 16 101 13 103 10 M100 21 C92 21 88 15 92 11 M100 21 C108 21 112 15 108 11"
      stroke={color}
      strokeWidth="1.4"
      fill="none"
    />
    <circle cx="100" cy="12" r="2" fill={color} />
    <circle cx="78" cy="12" r="1.8" fill={color} />
    <circle cx="122" cy="12" r="1.8" fill={color} />
  </svg>
);

/** filler "text" lines for pages that are just turning */
export const TextLines: React.FC<{seed: number; side: 'left' | 'right'; title?: string}> = ({seed, side, title}) => (
  <Paper side={side}>
    <div style={{position: 'absolute', left: 64, right: 56, top: 90}}>
      {title && (
        <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 40, color: '#3b2a18', textAlign: 'center', marginBottom: 26}}>{title}</div>
      )}
      {new Array(title ? 13 : 17).fill(0).map((_, i) => {
        const w = 55 + ((seed * 37 + i * 53) % 45);
        return (
          <div
            key={i}
            style={{
              height: 9,
              width: `${i % 4 === 3 ? w * 0.5 : w}%`,
              background: 'rgba(60,45,30,0.32)',
              borderRadius: 4,
              marginBottom: 22,
            }}
          />
        );
      })}
    </div>
    <div style={{position: 'absolute', bottom: 34, width: '100%', textAlign: 'center', fontFamily: F.serif, fontSize: 20, color: '#6b5a44'}}>
      {40 + seed}
    </div>
  </Paper>
);

export const TitlePage: React.FC = () => (
  <Paper side="right">
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
      <div style={{fontFamily: F.serif, fontSize: 22, letterSpacing: 6, color: '#6b5a44'}}>ҚАЗАҚ ӘДЕБИЕТІНІҢ КЛАССИГІ</div>
      <Ornament width={240} />
      <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 92, letterSpacing: 14, color: '#2a1d10'}}>АБАЙ</div>
      <div style={{fontFamily: F.serif, fontWeight: 600, fontSize: 34, letterSpacing: 10, color: '#5a4630'}}>ӨЛЕҢДЕР</div>
      <Ornament width={240} />
    </div>
  </Paper>
);

/** Left page: engraved-style winter steppe illustration in gold ink */
export const IllustrationPage: React.FC = () => (
  <Paper side="left">
    <svg viewBox="0 0 540 760" width={540} height={760} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="gink" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#B08A4E" />
          <stop offset="1" stopColor="#7A5A2C" />
        </linearGradient>
      </defs>
      <rect x="60" y="110" width="420" height="470" rx="6" fill="none" stroke="url(#gink)" strokeWidth="2" />
      <rect x="70" y="120" width="400" height="450" rx="4" fill="none" stroke="url(#gink)" strokeWidth="0.8" />
      {/* moon */}
      <circle cx="370" cy="200" r="34" fill="none" stroke="url(#gink)" strokeWidth="1.6" />
      <circle cx="370" cy="200" r="26" fill="rgba(176,138,78,0.12)" />
      {/* mountains */}
      <path d="M70 380 L150 290 L195 330 L260 250 L330 330 L380 295 L470 380" fill="none" stroke="url(#gink)" strokeWidth="1.8" />
      <path d="M150 290 L162 312 L172 304 M260 250 L274 276 L286 266 M380 295 L392 312" fill="none" stroke="url(#gink)" strokeWidth="1.2" />
      {/* steppe hatching */}
      {new Array(14).fill(0).map((_, i) => (
        <path key={i} d={`M${80 + i * 8} ${420 + i * 10} Q 270 ${405 + i * 11} ${460 - i * 6} ${425 + i * 10}`} fill="none" stroke="url(#gink)" strokeWidth="0.7" opacity={0.6} />
      ))}
      {/* yurt */}
      <path d="M215 470 L215 438 Q 250 405 285 438 L285 470 Z" fill="rgba(176,138,78,0.15)" stroke="url(#gink)" strokeWidth="1.6" />
      <path d="M240 470 L240 448 L260 448 L260 470 M215 438 L285 438" fill="none" stroke="url(#gink)" strokeWidth="1.2" />
      {/* snowflakes */}
      {[
        [120, 170, 10],
        [200, 150, 7],
        [300, 175, 8],
        [440, 260, 9],
        [110, 250, 6],
        [420, 150, 6],
      ].map(([x, y, r], i) => (
        <g key={i} stroke="url(#gink)" strokeWidth="1.1">
          <path d={`M${x - r} ${y} H${x + r} M${x} ${y - r} V${y + r} M${x - r * 0.7} ${y - r * 0.7} L${x + r * 0.7} ${y + r * 0.7} M${x - r * 0.7} ${y + r * 0.7} L${x + r * 0.7} ${y - r * 0.7}`} />
        </g>
      ))}
    </svg>
    <div style={{position: 'absolute', top: 610, width: '100%', textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 24, color: '#6b5a44'}}>
      Қазақ даласындағы қыс
    </div>
    <div style={{position: 'absolute', bottom: 34, width: '100%', textAlign: 'center', fontFamily: F.serif, fontSize: 20, color: '#6b5a44'}}>46</div>
  </Paper>
);

export const POEM = [
  'Ақ киімді, денелі, ақ сақалды,',
  'Соқыр, мылқау, танымас тірі жанды.',
  'Үсті-басы ақ қырау, түсі суық,',
  'Басқан жері сықырлап, келіп қалды.',
];

/** Right page with the poem. write: 0..1 reveal, hl: 0..1 highlight of first line */
export const PoemPage: React.FC<{write: number; hl: number; fade?: number}> = ({write, hl, fade = 0}) => (
  <Paper side="right">
    <div style={{position: 'absolute', top: 70, width: '100%', textAlign: 'center', fontFamily: F.serif, fontSize: 18, letterSpacing: 5, color: '#7a6548'}}>
      АБАЙ ҚҰНАНБАЙҰЛЫ
    </div>
    <div style={{position: 'absolute', top: 128, width: '100%', textAlign: 'center', fontFamily: F.serif, fontWeight: 700, fontSize: 70, color: '#2a1d10'}}>Қыс</div>
    <div style={{position: 'absolute', top: 222, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <Ornament width={210} />
    </div>
    <div style={{position: 'absolute', left: 44, right: 30, top: 282}}>
      {POEM.map((l, i) => {
        const p = clamp(write * 4 - i);
        const isHl = i === 0;
        return (
          <div key={i} style={{position: 'relative', height: 58, opacity: isHl ? 1 - fade : 1 - fade * 0.6}}>
            {isHl && hl > 0 && (
              <div style={{position: 'absolute', left: -18, top: -4, width: 500, height: 52, borderRadius: 26, background: 'radial-gradient(ellipse at center, rgba(244,214,150,0.55), rgba(244,214,150,0) 70%)', opacity: hl}} />
            )}
            <div
              style={{
                fontFamily: F.serif,
                fontWeight: 600,
                fontSize: 29.5,
                whiteSpace: 'nowrap',
                color: isHl ? mix('#2a1d10', '#9A7436', hl) : '#2a1d10',
                textShadow: isHl && hl > 0 ? `0 0 ${14 * hl}px rgba(214,181,122,${0.9 * hl})` : undefined,
                clipPath: `inset(-20px ${100 - p * 100}% -20px 0)`,
              }}
            >
              {l}
            </div>
            {/* ink nib glow at the writing edge */}
            {p > 0 && p < 1 && (
              <div
                style={{
                  position: 'absolute',
                  top: 6,
                  left: `${p * 95}%`,
                  width: 14,
                  height: 30,
                  borderRadius: 10,
                  background: 'radial-gradient(circle, rgba(255,225,160,0.95), rgba(214,181,122,0))',
                }}
              />
            )}
            {isHl && (
              <svg width={470} height={14} style={{position: 'absolute', left: -4, top: 42}} viewBox="0 0 470 14">
                <path
                  d="M2 8 C 120 3, 300 12, 466 6"
                  stroke="#C9A25E"
                  strokeWidth="3.2"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray="480"
                  strokeDashoffset={480 * (1 - hl)}
                  style={{filter: 'drop-shadow(0 0 6px rgba(214,181,122,0.9))'}}
                />
              </svg>
            )}
          </div>
        );
      })}
    </div>
    <div style={{position: 'absolute', bottom: 34, width: '100%', textAlign: 'center', fontFamily: F.serif, fontSize: 20, color: '#6b5a44'}}>47</div>
  </Paper>
);

function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}
