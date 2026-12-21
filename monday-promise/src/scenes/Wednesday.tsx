import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import {C, FONT_HEAD, glass, goldText} from '../theme';
import {T} from '../timeline';
import {ease, easeIn, lin, useGlobal} from '../ui/anim';

export const WED_START = 5.1;

export const Icon: React.FC<{name: string; size?: number; color?: string}> = ({name, size = 46, color = C.gold}) => {
  const s = {width: size, height: size};
  const st = {stroke: color, strokeWidth: 3.2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (name) {
    case 'clock':
      return (
        <svg viewBox="0 0 48 48" style={s}>
          <circle cx="24" cy="26" r="16" {...st} />
          <path d="M24 17 V26 L30 30 M9 12 L15 7 M39 12 L33 7" {...st} />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 48 48" style={s}>
          <path d="M6 10 C14 8 20 9 24 13 C28 9 34 8 42 10 V38 C34 36 28 37 24 41 C20 37 14 36 6 38 Z M24 13 V41" {...st} />
        </svg>
      );
    case 'laptop':
      return (
        <svg viewBox="0 0 48 48" style={s}>
          <rect x="9" y="10" width="30" height="21" rx="3" {...st} />
          <path d="M4 37 H44 M19 21 L23 25 L30 17" {...st} />
        </svg>
      );
    case 'briefcase':
      return (
        <svg viewBox="0 0 48 48" style={s}>
          <rect x="6" y="15" width="36" height="25" rx="4" {...st} />
          <path d="M18 15 V10 H30 V15 M6 26 H42" {...st} />
        </svg>
      );
    case 'home':
      return (
        <svg viewBox="0 0 48 48" style={s}>
          <path d="M7 22 L24 8 L41 22 M12 18 V40 H36 V18" {...st} />
          <path d="M24 35 C18 30 17 27 19 25 C21 23 23 24 24 26 C25 24 27 23 29 25 C31 27 30 30 24 35 Z" fill={color} stroke="none" />
        </svg>
      );
    case 'tea':
      return (
        <svg viewBox="0 0 48 48" style={s}>
          <path d="M8 20 H34 V30 C34 36 29 40 21 40 C13 40 8 36 8 30 Z M34 23 H38 C42 23 42 31 38 31 H34" {...st} />
          <path d="M16 14 C16 11 19 11 19 8 M24 14 C24 11 27 11 27 8" {...st} />
        </svg>
      );
    case 'comment':
      return (
        <svg viewBox="0 0 48 48" style={s}>
          <path d="M24 7 C34 7 42 14 42 23 C42 32 34 38 24 38 C21 38 18 37.5 15.5 36.5 L7 40 L9.5 32.5 C7.3 30 6 26.6 6 23 C6 14 14 7 24 7 Z" {...st} />
        </svg>
      );
    default:
      return null;
  }
};

const CARDS = [
  {icon: 'clock', text: 'ЕРТЕ\nТҰРАМЫН'},
  {icon: 'book', text: 'КІТАП\nОҚИМЫН'},
  {icon: 'laptop', text: 'ЖОБАМДЫ\nБІТІРЕМІН'},
];
const DAYS = ['ДҮЙСЕНБІ', 'СЕЙСЕНБІ', 'СӘРСЕНБІ'];

const Calendar: React.FC<{t: number; fps: number}> = ({t, fps}) => {
  const lt = t - T.wed;
  const pop = spring({frame: lt * fps, fps, config: {damping: 11, stiffness: 180}});
  const flips = [T.wed + 0.28, T.wed + 0.58];
  const page = t < flips[0] ? 0 : t < flips[1] ? 1 : 2;
  const pageColor = ['#F7F0E3', '#F7F0E3', '#FFF7EA'];
  return (
    <div
      style={{
        position: 'absolute',
        left: 360,
        top: 250,
        width: 360,
        height: 360,
        perspective: 1000,
        opacity: Math.min(1, pop * 2),
        transform: `scale(${0.5 + 0.5 * pop})`,
      }}
    >
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: 'rotateX(12deg) rotateY(-16deg)', filter: 'drop-shadow(0 30px 25px rgba(0,0,0,0.5))'}}>
        {/* негіз */}
        <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: `linear-gradient(160deg, ${C.navy2}, ${C.navy})`, border: `2px solid ${C.gold}`}} />
        {/* беттер */}
        {[2, 1, 0].map((i) => {
          const fl = i < 2 ? lin(t, [flips[i], flips[i] + 0.18], [0, 1], easeIn) : 0;
          if (i < page && fl >= 1) return null;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 16,
                right: 16,
                top: 50,
                bottom: 16,
                borderRadius: 16,
                background: pageColor[i],
                transformOrigin: '50% 0',
                transform: `rotateX(${fl * 110}deg)`,
                opacity: 1 - fl * 0.6,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'inset 0 -6px 0 rgba(0,0,0,0.06)',
                backfaceVisibility: 'hidden',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: 70,
                  marginTop: -2,
                  borderRadius: '16px 16px 0 0',
                  background: i === 2 ? '#C8553D' : C.gold,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_HEAD,
                  fontWeight: 900,
                  fontSize: 38,
                  color: i === 2 ? 'white' : C.navy,
                  letterSpacing: 2,
                  position: 'absolute',
                  top: 0,
                }}
              >
                {DAYS[i]}
              </div>
              <div style={{fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 150, color: C.navy, marginTop: 50, lineHeight: 1}}>
                {i + 1}
              </div>
              <div style={{fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 22, color: '#8A93A6', letterSpacing: 4}}>
                {['АПТА БАСЫ', 'КҮН', 'АПТА ОРТАСЫ'][i]}
              </div>
            </div>
          );
        })}
        {/* сақиналар */}
        {[90, 270].map((x) => (
          <div key={x} style={{position: 'absolute', left: x - 9, top: -18, width: 18, height: 56, borderRadius: 9, background: `linear-gradient(90deg, #8E6B30, ${C.goldLight}, #8E6B30)`}} />
        ))}
      </div>
    </div>
  );
};

export const Wednesday: React.FC = () => {
  const {t, fps} = useGlobal(WED_START);
  const exit = lin(t, [T.decret - 0.16, T.decret], [0, 1]);
  const textLt = t - (T.forgot - 0.08);
  const ts = spring({frame: textLt * fps, fps, config: {damping: 7, stiffness: 150, mass: 0.8}});
  return (
    <AbsoluteFill style={{opacity: 1 - exit}}>
      {/* үш уәде – floating glass карточкалар */}
      <div style={{position: 'absolute', top: 640, left: 60, width: 960, display: 'flex', gap: 22}}>
        {CARDS.map((c, i) => {
          const s = spring({frame: (t - (5.3 + i * 0.06)) * fps, fps, config: {damping: 13, stiffness: 170}});
          const drain = lin(t, [T.wed + 0.1 + i * 0.12, T.wed + 0.7 + i * 0.12], [100, 0], ease);
          const vanishAt = T.wed + 0.55 + i * 0.22;
          const v = lin(t, [vanishAt, vanishAt + 0.3], [0, 1], easeIn);
          const float = Math.sin(t * 3 + i) * 5;
          return (
            <div
              key={i}
              style={{
                ...glass,
                width: 300,
                height: 200,
                borderRadius: 26,
                padding: '20px 22px',
                boxSizing: 'border-box',
                opacity: Math.min(1, s * 1.5) * (1 - v),
                transform: `translateY(${(1 - s) * 80 + float + v * 220}px) rotate(${v * (i - 1 + 0.6) * 25}deg) scale(${(0.7 + 0.3 * s) * (1 - v * 0.3)})`,
                filter: `grayscale(${lin(t, [T.wed, T.wed + 0.4], [0, 0.8])})`,
              }}
            >
              <Icon name={c.icon} size={44} />
              <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 28, color: C.cream, lineHeight: 1.15, marginTop: 8, whiteSpace: 'pre-line'}}>
                {c.text}
              </div>
              <div style={{height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.15)', marginTop: 14, overflow: 'hidden'}}>
                <div style={{width: `${drain}%`, height: '100%', borderRadius: 5, background: `linear-gradient(90deg, ${C.gold}, ${C.goldLight})`}} />
              </div>
            </div>
          );
        })}
      </div>
      {t >= T.wed - 0.02 ? <Calendar t={t} fps={fps} /> : null}
      {/* «Сәрсенбі: бәрі ұмытылды 🙃» */}
      {textLt > 0 ? (
        <div
          style={{
            position: 'absolute',
            top: 650,
            left: 0,
            right: 0,
            textAlign: 'center',
            transform: `rotate(-5deg) scale(${0.3 + 0.7 * ts})`,
            opacity: Math.min(1, ts * 2),
            fontFamily: FONT_HEAD,
            fontWeight: 900,
            textShadow: '0 8px 26px rgba(5,10,20,0.7)',
          }}
        >
          <div style={{fontSize: 70, ...goldText, filter: 'drop-shadow(0 6px 16px rgba(5,10,20,0.7))'}}>Сәрсенбі:</div>
          <div style={{fontSize: 66, color: C.cream, marginTop: -4}}>
            бәрі ұмытылды <span style={{fontFamily: '"Noto Color Emoji"', fontSize: 60}}>🙃</span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
