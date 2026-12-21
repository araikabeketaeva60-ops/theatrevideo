import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import {C, FONT_HEAD, goldText} from '../theme';
import {T} from '../timeline';
import {clamp, ease, easeIn, lin, rand, useGlobal} from '../ui/anim';

export const PROMISES_START = 2.36;

// ---------- Ортақ: swipe transition және label ----------
const Swipe: React.FC<{t: number; tin: number; tout: number; children: React.ReactNode; fps: number}> = ({
  t,
  tin,
  tout,
  children,
  fps,
}) => {
  if (t < tin - 0.05 || t > tout + 0.2) return null;
  const sIn = spring({frame: (t - tin) * fps, fps, config: {damping: 15, stiffness: 170, mass: 0.7}});
  const out = lin(t, [tout, tout + 0.17], [0, 1], easeIn);
  const x = (1 - sIn) * 900 - out * 1000;
  const skew = (1 - sIn) * -12 + out * 14;
  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${x}px) skewX(${skew}deg)`,
        opacity: Math.min(1, sIn * 2) * (1 - out * 0.6),
        filter: `blur(${Math.abs(1 - sIn) * 10 + out * 12}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Label: React.FC<{text: string; lt: number; fps: number; top: number; gold?: boolean; size?: number}> = ({
  text,
  lt,
  fps,
  top,
  gold,
  size = 74,
}) => {
  const s = spring({frame: lt * fps, fps, config: {damping: 9, stiffness: 190, mass: 0.6}});
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontFamily: FONT_HEAD,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: 2,
        color: C.cream,
        opacity: lt < 0 ? 0 : Math.min(1, s * 1.5),
        transform: `scale(${0.4 + 0.6 * s}) translateY(${(1 - s) * 40}px)`,
        textShadow: '0 8px 26px rgba(5,10,20,0.65)',
      }}
    >
      {text.split(' ').map((w, i) => (
        <span
          key={i}
          style={{
            display: 'inline-block',
            margin: '0 12px',
            ...(gold || i === 0 ? {...goldText, filter: 'drop-shadow(0 6px 14px rgba(5,10,20,0.6))'} : {}),
          }}
        >
          {w}
        </span>
      ))}
    </div>
  );
};

// ---------- 1. Оятқыш сағат + күннің шығуы ----------
const FlipDigit: React.FC<{from: string; to: string; lt: number; delay: number}> = ({from, to, lt, delay}) => {
  const p = lin(lt, [0.22 + delay, 0.36 + delay], [0, 1], ease);
  const showTo = p > 0.5;
  const changed = from !== to;
  const rot = showTo ? -90 + (p - 0.5) * 180 : p * 180; // flip: 0→90, -90→0
  return (
    <div
      style={{
        width: 70,
        height: 96,
        borderRadius: 14,
        background: 'linear-gradient(180deg, #22355A 0%, #1A2A45 49%, #101C30 51%, #15243D 100%)',
        boxShadow: '0 10px 24px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.15)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        perspective: 300,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <span
        style={{
          fontFamily: FONT_HEAD,
          fontWeight: 800,
          fontSize: 70,
          ...goldText,
          display: 'inline-block',
          transform: changed ? `rotateX(${rot}deg)` : 'none',
        }}
      >
        {changed ? (showTo ? to : from) : to}
      </span>
      <div style={{position: 'absolute', left: 0, right: 0, top: 47, height: 2, background: 'rgba(0,0,0,0.5)'}} />
    </div>
  );
};

const AlarmClock: React.FC<{lt: number; fps: number}> = ({lt, fps}) => {
  const minute = lin(lt, [0, 0.32], [-90, 0], ease);
  const hour = lin(lt, [0, 0.32], [172.5, 180], ease);
  const ring = lt > 0.12 && lt < 0.95;
  const shake = ring ? Math.sin(lt * 95) * 4.5 : 0;
  const hop = ring ? Math.abs(Math.sin(lt * 47)) * -6 : 0;
  const sun = lin(lt, [0, 0.7], [1, 0], ease);
  const pop = spring({frame: lt * fps, fps, config: {damping: 11, stiffness: 170}});
  return (
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 420}}>
      {/* күннің шығуы */}
      <div style={{position: 'absolute', left: 190, width: 700, top: 0, height: 330, overflow: 'hidden'}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 60 + sun * 260,
            height: 700,
            background: `repeating-conic-gradient(from ${lt * 20}deg at 50% 50%, rgba(255,214,150,0.28) 0deg 6deg, rgba(255,214,150,0) 6deg 18deg)`,
            maskImage: 'radial-gradient(circle at 50% 50%, black 10%, transparent 62%)',
            WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 10%, transparent 62%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 200,
            width: 300,
            height: 300,
            top: 180 + sun * 230,
            borderRadius: '50%',
            background: 'radial-gradient(circle, #FFF1C9 0%, #FFD08A 38%, #F2A65A 62%, rgba(242,166,90,0) 72%)',
            filter: 'blur(1px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 40,
            right: 40,
            bottom: 0,
            height: 3,
            background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`,
          }}
        />
      </div>
      {/* 3D сағат */}
      <div style={{position: 'absolute', left: 390, top: 20, width: 300, height: 330, perspective: 900}}>
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `translateY(${hop}px) rotate(${shake}deg) rotateY(-18deg) rotateX(6deg) scale(${0.5 + 0.5 * pop})`,
            transformOrigin: '50% 90%',
            filter: 'drop-shadow(0 26px 22px rgba(0,0,0,0.5))',
          }}
        >
          <svg viewBox="0 0 300 330" width={300} height={330}>
            <defs>
              <radialGradient id="face" cx="40%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#FFFBF2" />
                <stop offset="70%" stopColor={C.cream} />
                <stop offset="100%" stopColor={C.beige} />
              </radialGradient>
              <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F7E2B0" />
                <stop offset="50%" stopColor={C.gold} />
                <stop offset="100%" stopColor="#8E6B30" />
              </linearGradient>
              <linearGradient id="bellG" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FCE9BF" />
                <stop offset="100%" stopColor="#9C7635" />
              </linearGradient>
            </defs>
            {/* қоңыраулар */}
            <g transform={`rotate(${ring ? Math.sin(lt * 120) * 10 : 0} 150 60)`}>
              <path d="M40 78 A52 52 0 0 1 120 24 Z" fill="url(#bellG)" />
              <path d="M260 78 A52 52 0 0 0 180 24 Z" fill="url(#bellG)" />
              <rect x="144" y="18" width="12" height="40" rx="6" fill={C.goldDeep} />
            </g>
            {/* аяқтары */}
            <rect x="70" y="285" width="16" height="40" rx="8" fill={C.goldDeep} transform="rotate(25 78 300)" />
            <rect x="214" y="285" width="16" height="40" rx="8" fill={C.goldDeep} transform="rotate(-25 222 300)" />
            {/* қалыңдық (3D) */}
            <circle cx="160" cy="184" r="124" fill="#6B4F22" />
            <circle cx="150" cy="180" r="124" fill="url(#rim)" />
            <circle cx="150" cy="180" r="104" fill="url(#face)" />
            {Array.from({length: 12}, (_, i) => (
              <rect
                key={i}
                x="147"
                y="84"
                width="6"
                height={i % 3 === 0 ? 18 : 10}
                rx="3"
                fill={i % 3 === 0 ? C.navy : '#8A93A6'}
                transform={`rotate(${i * 30} 150 180)`}
              />
            ))}
            <rect x="145" y="120" width="10" height="66" rx="5" fill={C.navy} transform={`rotate(${hour} 150 180)`} />
            <rect x="146.5" y="96" width="7" height="90" rx="3.5" fill={C.goldDeep} transform={`rotate(${minute} 150 180)`} />
            <circle cx="150" cy="180" r="9" fill={C.gold} stroke={C.navy} strokeWidth="3" />
            {/* шыны жылтыры */}
            <path d="M80 130 A90 90 0 0 1 190 92" stroke="white" strokeOpacity="0.6" strokeWidth="8" fill="none" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      {/* 06:00 flip */}
      <div
        style={{
          position: 'absolute',
          top: 362,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 10,
          opacity: lin(lt, [0.05, 0.2], [0, 1]),
          transform: `translateY(${lin(lt, [0.05, 0.25], [20, 0], ease)}px)`,
        }}
      >
        <FlipDigit from="0" to="0" lt={lt} delay={0} />
        <FlipDigit from="5" to="6" lt={lt} delay={0} />
        <div style={{fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 70, color: C.gold, lineHeight: '96px'}}>:</div>
        <FlipDigit from="5" to="0" lt={lt} delay={0.05} />
        <FlipDigit from="9" to="0" lt={lt} delay={0.1} />
      </div>
    </div>
  );
};

// ---------- 2. Ашылатын 3D кітап ----------
const Book: React.FC<{lt: number; fps: number}> = ({lt, fps}) => {
  const open = lin(lt, [0.08, 0.45], [0, 1], ease);
  const pop = spring({frame: lt * fps, fps, config: {damping: 12, stiffness: 170}});
  const W = 230;
  const H = 300;
  const page = (i: number) => lin(lt, [0.3 + i * 0.12, 0.62 + i * 0.12], [0, 1], ease);
  return (
    <div style={{position: 'absolute', top: 150, left: 0, right: 0, height: 420, perspective: 1300}}>
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 40,
          width: W,
          height: H,
          transformStyle: 'preserve-3d',
          transform: `rotateX(28deg) rotateZ(-4deg) scale(${0.55 + 0.45 * pop}) translateX(${-open * 0}px)`,
          transformOrigin: '0 50%',
        }}
      >
        {/* көлеңке */}
        <div
          style={{
            position: 'absolute',
            left: -W - 20,
            top: H - 10,
            width: 2 * W + 40,
            height: 50,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(0,0,0,0.5), transparent 70%)',
            transform: 'translateZ(-30px)',
          }}
        />
        {/* оң жақ парақтар блогы */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '4px 10px 10px 4px',
            background: 'repeating-linear-gradient(180deg, #FBF6EC 0 22px, #EDE2CF 22px 24px)',
            boxShadow: 'inset 14px 0 18px rgba(0,0,0,0.18), 6px 8px 0 #D9C9AC, 10px 12px 0 #1A2A45',
          }}
        />
        {/* айналатын парақтар */}
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '4px 10px 10px 4px',
              background: `linear-gradient(90deg, #EFE5D2, #FFFDF7 ${30 + i * 10}%)`,
              transformOrigin: '0 50%',
              transform: `rotateY(${-page(i) * 172}deg) translateZ(${3 - i}px)`,
              boxShadow: '0 0 6px rgba(0,0,0,0.1)',
              opacity: open > 0.6 ? 1 : 0,
            }}
          />
        ))}
        {/* мұқаба */}
        <div
          style={{
            position: 'absolute',
            inset: -6,
            borderRadius: '6px 14px 14px 6px',
            background: `linear-gradient(135deg, ${C.navy2}, ${C.navy})`,
            border: `3px solid ${C.gold}`,
            transformOrigin: '6px 50%',
            transform: `rotateY(${-open * 168}deg) translateZ(6px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            backfaceVisibility: 'visible',
          }}
        >
          {open < 0.5 ? (
            <>
              <div style={{width: 120, height: 3, background: C.gold}} />
              <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 30, color: C.gold, letterSpacing: 6}}>КІТАП</div>
              <div style={{width: 120, height: 3, background: C.gold}} />
            </>
          ) : null}
        </div>
      </div>
      {/* алтын бөлшектер */}
      {Array.from({length: 18}, (_, i) => {
        const st = 0.3 + rand(i) * 0.35;
        const p = lin(lt, [st, st + 0.7], [0, 1]);
        if (p <= 0 || p >= 1) return null;
        const x = 540 + (rand(i + 9) - 0.3) * 360 * p;
        const y = 260 - p * (180 + rand(i + 3) * 200);
        const s = 6 + rand(i + 5) * 10;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: i % 3 === 0 ? 2 : '50%',
              transform: `rotate(${p * 360}deg)`,
              background: i % 2 ? C.goldLight : C.gold,
              boxShadow: `0 0 12px ${C.gold}`,
              opacity: Math.sin(p * Math.PI),
            }}
          />
        );
      })}
    </div>
  );
};

// ---------- 3. Ноутбук: тапсырмалар және progress bar ----------
export const Check: React.FC<{p: number; size?: number; color?: string; stroke?: string}> = ({
  p,
  size = 60,
  color = C.green,
  stroke = 'white',
}) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{transform: `scale(${Math.min(1, p * 1.6)})`}}>
    <circle cx="30" cy="30" r="28" fill={color} />
    <path
      d="M17 31 L26 40 L44 21"
      stroke={stroke}
      strokeWidth="6"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="44"
      strokeDashoffset={44 * (1 - lin(p, [0.3, 1], [0, 1]))}
    />
  </svg>
);

const Laptop: React.FC<{lt: number; fps: number}> = ({lt, fps}) => {
  const lid = lin(lt, [0, 0.28], [80, -6], ease);
  const prog = lin(lt, [0.14, 0.6], [0, 100]);
  const ok = spring({frame: (lt - 0.6) * fps, fps, config: {damping: 9, stiffness: 200}});
  const tasks = ['Жоспар', 'Дизайн', 'Тапсыру'];
  return (
    <div style={{position: 'absolute', top: 30, left: 0, right: 0, height: 460, perspective: 1200}}>
      <div style={{position: 'absolute', left: 260, width: 560, top: 30, height: 420, transformStyle: 'preserve-3d', transform: 'rotateX(8deg) rotateY(-10deg)'}}>
        {/* экран */}
        <div
          style={{
            position: 'absolute',
            left: 30,
            width: 500,
            top: 0,
            height: 320,
            borderRadius: 22,
            background: 'linear-gradient(160deg, #2B3B57, #0C1526)',
            padding: 14,
            transformOrigin: '50% 100%',
            transform: `rotateX(${lid}deg)`,
            boxShadow: '0 30px 50px rgba(0,0,0,0.45)',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 12,
              background: `linear-gradient(160deg, ${C.cream}, ${C.beige})`,
              padding: '18px 24px',
              boxSizing: 'border-box',
              fontFamily: FONT_HEAD,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{fontWeight: 800, fontSize: 24, color: C.navy, letterSpacing: 3}}>МЕНІҢ ЖОБАМ</div>
            {tasks.map((tk, i) => {
              const done = prog > 25 + i * 30;
              return (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 12}}>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 7,
                      border: `3px solid ${C.navy}`,
                      background: done ? C.green : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: 18,
                      fontWeight: 900,
                    }}
                  >
                    {done ? '✓' : ''}
                  </div>
                  <div style={{fontWeight: 700, fontSize: 24, color: C.navy, textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.6 : 1}}>
                    {tk}
                  </div>
                </div>
              );
            })}
            <div style={{position: 'absolute', left: 24, right: 24, bottom: 22}}>
              <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 22, color: C.navy}}>
                <span>Прогресс</span>
                <span>{Math.round(prog)}%</span>
              </div>
              <div style={{height: 16, borderRadius: 8, background: 'rgba(16,28,48,0.15)', marginTop: 6, overflow: 'hidden'}}>
                <div
                  style={{
                    width: `${prog}%`,
                    height: '100%',
                    borderRadius: 8,
                    background: `linear-gradient(90deg, ${C.gold}, ${prog >= 100 ? C.green : C.goldLight})`,
                  }}
                />
              </div>
            </div>
            <div style={{position: 'absolute', right: 20, top: 16, opacity: lt > 0.6 ? 1 : 0}}>
              <Check p={ok} size={70} />
            </div>
          </div>
        </div>
        {/* негізі */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: 560,
            top: 318,
            height: 34,
            background: 'linear-gradient(180deg, #C9CED8, #7E8696)',
            clipPath: 'polygon(4% 0, 96% 0, 100% 70%, 98% 100%, 2% 100%, 0 70%)',
            boxShadow: '0 20px 30px rgba(0,0,0,0.5)',
          }}
        />
        <div style={{position: 'absolute', left: 30, right: 30, top: 360, height: 40, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.45), transparent 70%)'}} />
      </div>
    </div>
  );
};

// ---------- Эпизод ----------
export const Promises: React.FC = () => {
  const {t, fps} = useGlobal(PROMISES_START);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 230, left: 0, width: 1080, height: 660}}>
        <Swipe t={t} tin={T.early - 0.12} tout={T.book - 0.12} fps={fps}>
          <AlarmClock lt={t - (T.early - 0.12)} fps={fps} />
          <Label text="ЕРТЕ ТҰРАМЫН" lt={t - T.early} fps={fps} top={480} />
        </Swipe>
        <Swipe t={t} tin={T.book - 0.1} tout={T.project - 0.12} fps={fps}>
          <Label text="КІТАП ОҚИМЫН" lt={t - T.book} fps={fps} top={40} />
          <Book lt={t - (T.book - 0.1)} fps={fps} />
        </Swipe>
        <Swipe t={t} tin={T.project - 0.1} tout={5.3} fps={fps}>
          <Laptop lt={t - (T.project - 0.1)} fps={fps} />
          <Label text="ЖОБАМДЫ БІТІРЕМІН" lt={t - T.project} fps={fps} top={505} size={64} />
        </Swipe>
      </div>
    </AbsoluteFill>
  );
};

export {clamp};
