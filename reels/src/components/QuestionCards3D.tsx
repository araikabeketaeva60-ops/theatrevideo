import React from 'react';
import {AbsoluteFill, interpolate, spring} from 'remotion';
import {C, FONT_DISPLAY, FPS, clamp} from '../theme';
import {CUE} from '../cues';

/* ---------------- 3D icons (SVG + CSS 3D) ---------------- */

const BookIcon: React.FC<{frame: number}> = ({frame}) => {
  const open = 0.5 + 0.5 * Math.sin(frame / 10);
  return (
    <div style={{width: 150, height: 150, perspective: 500, transformStyle: 'preserve-3d', transform: 'rotateX(28deg) rotateZ(-8deg)'}}>
      <svg width={150} height={150} viewBox="0 0 100 100" style={{position: 'absolute', filter: 'drop-shadow(0 12px 14px rgba(0,0,0,0.5))'}}>
        <defs>
          <linearGradient id="pgL" x1="0" x2="1">
            <stop offset="0" stopColor="#E9D6AE" />
            <stop offset="1" stopColor="#FFF8EA" />
          </linearGradient>
          <linearGradient id="pgR" x1="0" x2="1">
            <stop offset="0" stopColor="#FFF8EA" />
            <stop offset="1" stopColor="#E3CD9F" />
          </linearGradient>
          <linearGradient id="cover" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#E2C48A" />
            <stop offset="1" stopColor="#A9823F" />
          </linearGradient>
        </defs>
        <path d="M6 30 Q28 22 50 32 Q72 22 94 30 L94 82 Q72 74 50 84 Q28 74 6 82 Z" fill="url(#cover)" />
        <path d="M10 26 Q30 18 50 28 L50 78 Q30 68 10 76 Z" fill="url(#pgL)" />
        <path d="M50 28 Q70 18 90 26 L90 76 Q70 68 50 78 Z" fill="url(#pgR)" />
        {[36, 44, 52, 60].map((y) => (
          <g key={y} stroke="#C9A96A" strokeWidth="1.6" strokeLinecap="round">
            <path d={`M16 ${y} Q30 ${y - 5} 44 ${y + 1}`} fill="none" />
            <path d={`M56 ${y + 1} Q70 ${y - 5} 84 ${y}`} fill="none" />
          </g>
        ))}
      </svg>
      {/* turning page */}
      <div
        style={{
          position: 'absolute',
          left: 75,
          top: 36,
          width: 60,
          height: 76,
          background: 'linear-gradient(90deg, #FFF8EA, #EBD7AE)',
          borderRadius: '2px 10px 10px 2px',
          transformOrigin: '0 50%',
          transform: `rotateY(${-170 * open}deg)`,
          opacity: 0.9,
          boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
        }}
      />
    </div>
  );
};

const ChartIcon: React.FC<{frame: number; appear: number}> = ({frame, appear}) => {
  const bars = [0.42, 0.7, 1];
  return (
    <div style={{width: 150, height: 150, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 14, transform: 'rotateX(18deg) rotateY(-24deg)', transformStyle: 'preserve-3d'}}>
      {bars.map((h, i) => {
        const g = interpolate(appear, [i * 0.18, 0.5 + i * 0.18], [0, 1], clamp);
        const hh = 128 * h * g + Math.sin((frame + i * 9) / 9) * 3 * g;
        return (
          <div key={i} style={{position: 'relative', width: 32, height: hh, transformStyle: 'preserve-3d'}}>
            {/* front */}
            <div style={{position: 'absolute', inset: 0, borderRadius: 4, background: i === 2 ? `linear-gradient(180deg, ${C.goldLight}, ${C.goldDeep})` : 'linear-gradient(180deg, #7FA6E8, #3B5E9E)'}} />
            {/* side */}
            <div style={{position: 'absolute', top: 0, left: 32, width: 14, height: '100%', background: i === 2 ? '#8E6D33' : '#2A4373', transform: 'skewY(-40deg)', transformOrigin: '0 0'}} />
            {/* top */}
            <div style={{position: 'absolute', top: -12, left: 0, width: 32, height: 12, background: i === 2 ? '#FFF1CF' : '#B5CCF3', transform: 'skewX(-50deg)', transformOrigin: '0 100%'}} />
          </div>
        );
      })}
    </div>
  );
};

const ClockIcon: React.FC<{frame: number}> = ({frame}) => {
  const spinY = (frame * 6) % 360; // the clock spins around its vertical axis
  const minute = frame * 12;
  const hour = frame * 1.6;
  return (
    <div style={{width: 150, height: 150, perspective: 600, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: 128, height: 128, transformStyle: 'preserve-3d', transform: `rotateY(${Math.sin((spinY * Math.PI) / 180) * 38}deg) rotateX(10deg)`}}>
        {/* rim depth */}
        {[6, 4, 2].map((z) => (
          <div key={z} style={{position: 'absolute', inset: 0, borderRadius: '50%', background: '#8E6D33', transform: `translateZ(-${z * 2}px)`}} />
        ))}
        <svg width={128} height={128} viewBox="0 0 100 100" style={{position: 'absolute', inset: 0}}>
          <defs>
            <radialGradient id="face" cx="0.4" cy="0.35">
              <stop offset="0" stopColor="#FFFDF7" />
              <stop offset="1" stopColor="#EADBB9" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="47" fill={C.gold} />
          <circle cx="50" cy="50" r="40" fill="url(#face)" />
          {Array.from({length: 12}).map((_, i) => (
            <line key={i} x1="50" y1="14" x2="50" y2={i % 3 === 0 ? 21 : 18} stroke="#5B4520" strokeWidth={i % 3 === 0 ? 3 : 1.6} transform={`rotate(${i * 30} 50 50)`} strokeLinecap="round" />
          ))}
          <line x1="50" y1="50" x2="50" y2="30" stroke={C.navy} strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${hour} 50 50)`} />
          <line x1="50" y1="50" x2="50" y2="20" stroke={C.navy} strokeWidth="3" strokeLinecap="round" transform={`rotate(${minute} 50 50)`} />
          <circle cx="50" cy="50" r="4" fill={C.red} />
        </svg>
      </div>
    </div>
  );
};

/* ---------------- Cards ---------------- */

export const QUESTIONS = [
  {n: '01', text: 'ҚАЙ ТАҚЫРЫП?', at: () => CUE.q1, icon: 'book'},
  {n: '02', text: 'ҚАНДАЙ ДЕҢГЕЙ?', at: () => CUE.q2, icon: 'chart'},
  {n: '03', text: 'НЕШЕ МИНУТ?', at: () => CUE.q3, icon: 'clock'},
] as const;

const SLOT_Y = [520, 790, 1060];
const CW = 940;
const CH = 236;

/**
 * Each question bursts out of the ChatGPT answer as a 3D card (flip + spring bounce + depth
 * shadow + golden light sweep). On "Мен жауап беремін" they fly back into the chat.
 * `origin(i)` gives the screen position of the matching list item inside the UI.
 */
export const QuestionCards3D: React.FC<{frame: number; origin: (i: number) => {x: number; y: number}}> = ({frame, origin}) => {
  if (frame < CUE.q1 - 1 || frame > CUE.merge + 20) return null;
  return (
    <AbsoluteFill style={{perspective: 1800, pointerEvents: 'none'}}>
      {QUESTIONS.map((q, i) => {
        const lf = frame - q.at();
        if (lf < 0) return null;
        const s = spring({frame: lf, fps: FPS, config: {damping: 11, stiffness: 150, mass: 0.8}});
        const flip = spring({frame: lf, fps: FPS, config: {damping: 13, stiffness: 120}});
        const o = origin(i);
        const back = spring({frame: frame - (CUE.merge + i * 3), fps: FPS, config: {damping: 16, stiffness: 160}});
        const backing = frame >= CUE.merge + i * 3;
        const tx = interpolate(s, [0, 1], [o.x - 540, 0]);
        const ty = interpolate(s, [0, 1], [o.y - (SLOT_Y[i] + CH / 2), 0]);
        const bx = backing ? interpolate(back, [0, 1], [0, 760 - 540]) : 0;
        const by = backing ? interpolate(back, [0, 1], [0, 1180 - (SLOT_Y[i] + CH / 2)]) : 0;
        const scale = interpolate(s, [0, 1], [0.35, 1]) * (backing ? interpolate(back, [0, 1], [1, 0.12]) : 1);
        const op = Math.min(1, s * 2.5) * (backing ? interpolate(back, [0, 0.8], [1, 0], clamp) : 1);
        const sweep = interpolate(lf, [10, 30], [-0.3, 1.3], clamp);
        const idle = Math.sin((frame + i * 17) / 16);
        return (
          <div
            key={q.n}
            style={{
              position: 'absolute',
              left: 540 - CW / 2,
              top: SLOT_Y[i],
              width: CW,
              height: CH,
              transformStyle: 'preserve-3d',
              transform: `translate(${tx + bx}px, ${ty + by}px) scale(${scale}) rotateX(${(1 - flip) * -110 + idle * 3}deg) rotateY(${idle * 4}deg)`,
              opacity: op,
            }}
          >
            {/* depth shadow + thickness */}
            <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: '#070D18', transform: 'translateZ(-30px) translateY(16px)', filter: 'blur(14px)', opacity: 0.8}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: C.goldDeep, transform: 'translateZ(-10px)'}} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 40,
                background: `linear-gradient(135deg, #22355A 0%, ${C.navy} 60%, #0C1526 100%)`,
                border: `2.5px solid rgba(214,181,122,0.75)`,
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.18), 0 0 50px rgba(214,181,122,0.25)',
                display: 'flex',
                alignItems: 'center',
                padding: '0 40px',
                gap: 32,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 900,
                  fontSize: 96,
                  color: 'transparent',
                  WebkitTextStroke: `3px ${C.gold}`,
                  width: 140,
                  textShadow: '0 0 30px rgba(214,181,122,0.35)',
                }}
              >
                {q.n}
              </div>
              <div style={{flex: 1, fontFamily: FONT_DISPLAY, fontWeight: 900, fontSize: 56, color: '#fff', letterSpacing: 0.5, lineHeight: 1.05}}>
                {q.text}
              </div>
              <div style={{width: 160, display: 'flex', justifyContent: 'center'}}>
                {q.icon === 'book' && <BookIcon frame={frame} />}
                {q.icon === 'chart' && <ChartIcon frame={frame} appear={interpolate(lf, [4, 26], [0, 1], clamp)} />}
                {q.icon === 'clock' && <ClockIcon frame={frame} />}
              </div>
              {/* golden light sweep */}
              <div
                style={{
                  position: 'absolute',
                  top: -40,
                  bottom: -40,
                  left: `${sweep * 100}%`,
                  width: 160,
                  transform: 'skewX(-22deg)',
                  background: 'linear-gradient(90deg, rgba(240,217,168,0), rgba(240,217,168,0.45), rgba(255,255,255,0.7), rgba(240,217,168,0.45), rgba(240,217,168,0))',
                  mixBlendMode: 'screen',
                }}
              />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
