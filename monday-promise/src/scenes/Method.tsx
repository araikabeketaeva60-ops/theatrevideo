import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import {C, FONT_HAND, FONT_HEAD, glass, goldText} from '../theme';
import {T} from '../timeline';
import {ease, easeIn, lin, rand, useGlobal} from '../ui/anim';
import {Check} from './Promises';
import {Icon} from './Wednesday';

export const METHOD_START = T.method;

/** Қолжазба анимациясы: мәтін солдан оңға «жазылады», қалам ізімен */
export const Handwrite: React.FC<{
  text: string;
  t: number;
  from: number;
  dur: number;
  size: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({text, t, from, dur, size, color = C.navy, style}) => {
  const p = lin(t, [from, from + dur], [0, 1]);
  return (
    <div style={{position: 'relative', display: 'inline-block', ...style}}>
      <div
        style={{
          fontFamily: FONT_HAND,
          fontWeight: 700,
          fontSize: size,
          color,
          lineHeight: 1.1,
          whiteSpace: 'nowrap',
          clipPath: `inset(-20% ${(1 - p) * 110 - 10}% -20% -5%)`,
        }}
      >
        {text}
      </div>
      {p > 0 && p < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: `${p * 100}%`,
            top: `${30 + Math.sin(p * 60) * 18}%`,
            width: 10,
            height: 10,
            borderRadius: 5,
            background: C.gold,
            boxShadow: `0 0 14px ${C.gold}`,
          }}
        />
      ) : null}
    </div>
  );
};

const Star: React.FC<{p: number; size?: number}> = ({p, size = 80}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `scale(${p}) rotate(${(1 - p) * -140}deg)`, filter: `drop-shadow(0 0 14px ${C.gold})`}}>
    <defs>
      <linearGradient id="stg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFF2CF" />
        <stop offset="100%" stopColor={C.goldDeep} />
      </linearGradient>
    </defs>
    <path d="M50 6 L62 37 L95 38 L69 58 L78 91 L50 72 L22 91 L31 58 L5 38 L38 37 Z" fill="url(#stg)" stroke="#FFF2CF" strokeWidth="2" />
  </svg>
);

const Sparkles: React.FC<{t: number; at: number; cx: number; cy: number; n?: number; spread?: number}> = ({t, at, cx, cy, n = 14, spread = 220}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const p = lin(t, [at + rand(i) * 0.15, at + 0.8 + rand(i) * 0.2], [0, 1]);
      if (p <= 0 || p >= 1) return null;
      const a = rand(i + 3) * Math.PI * 2;
      const r = (0.3 + rand(i + 7) * 0.7) * spread * Math.sqrt(p);
      const s = 8 + rand(i + 1) * 16;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: cx + Math.cos(a) * r - s / 2,
            top: cy + Math.sin(a) * r - s / 2,
            width: s,
            height: s,
            opacity: Math.sin(p * Math.PI),
            background: i % 2 ? C.goldLight : '#FFFFFF',
            clipPath: 'polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%)',
            transform: `rotate(${p * 180}deg)`,
          }}
        />
      );
    })}
  </>
);

// ---------- Мақсат карточкасы ----------
const GoalCard: React.FC<{t: number; fps: number}> = ({t, fps}) => {
  const lt = t - T.method;
  const s = spring({frame: lt * fps, fps, config: {damping: 13, stiffness: 140}});
  const out = lin(t, [T.timer - 0.3, T.timer - 0.05], [0, 1], easeIn);
  const star = spring({frame: (t - 28.55) * fps, fps, config: {damping: 8, stiffness: 170}});
  const float = Math.sin(t * 2.2) * 6;
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        top: 290,
        width: 900,
        perspective: 1400,
        opacity: Math.min(1, s * 1.5) * (1 - out),
        transform: `translateY(${(1 - s) * 120 + float - out * 60}px) scale(${0.8 + 0.2 * s})`,
      }}
    >
      <div
        style={{
          borderRadius: 34,
          padding: '34px 44px 38px',
          background: `linear-gradient(160deg, #FFFDF8, ${C.cream} 60%, ${C.beige})`,
          boxShadow: '0 40px 70px rgba(0,0,0,0.5), inset 0 2px 0 white',
          transform: 'rotateX(8deg) rotateY(-6deg)',
          position: 'relative',
        }}
      >
        <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 27, letterSpacing: 2.5, color: C.goldDeep}}>
          ОСЫ АПТАДАҒЫ МЕНІҢ МАҚСАТЫМ
        </div>
        <div style={{height: 3, width: 120, background: C.gold, margin: '14px 0 16px'}} />
        <Handwrite text="Үлкен уәде бермеймін —" t={t} from={T.method + 0.35} dur={1.0} size={74} />
        <br />
        <Handwrite text="аптаның 3 маңызды ісі" t={t} from={T.method + 1.3} dur={0.95} size={74} color={C.goldDeep} />
        <div style={{position: 'absolute', right: -26, top: -34}}>
          <Star p={star} size={110} />
        </div>
        <div style={{position: 'absolute', right: 40, bottom: 34}}>
          <Check p={lin(t, [28.75, 29.15], [0, 1])} size={70} color={C.gold} />
        </div>
      </div>
      <Sparkles t={t} at={28.55} cx={850} cy={20} />
    </div>
  );
};

// ---------- 3D таймер 15:00 ----------
const Timer: React.FC<{t: number; fps: number}> = ({t, fps}) => {
  const lt = t - (T.timer - 0.05);
  const s = spring({frame: lt * fps, fps, config: {damping: 12, stiffness: 150}});
  const out = lin(t, [T.three - 0.15, T.three + 0.15], [0, 1], easeIn);
  const ring = lin(t, [T.timer, T.three], [0, 1]);
  const R = 175;
  const circ = 2 * Math.PI * R;
  const orbit = lt * 260;
  return (
    <div
      style={{
        position: 'absolute',
        left: 540 - 220,
        top: 260,
        width: 440,
        height: 440,
        perspective: 1100,
        opacity: Math.min(1, s * 1.5) * (1 - out),
        transform: `scale(${(0.4 + 0.6 * s) * (1 - out * 0.4)}) translateY(${-out * 80}px)`,
      }}
    >
      <div style={{width: '100%', height: '100%', transform: `rotateX(14deg) rotateY(${-16 + Math.sin(t * 1.5) * 4}deg)`, transformStyle: 'preserve-3d'}}>
        {/* қалыңдығы */}
        <div style={{position: 'absolute', inset: 18, borderRadius: '50%', background: '#0A1220', transform: 'translateZ(-24px) translate(10px, 14px)', filter: 'blur(2px)'}} />
        <div
          style={{
            position: 'absolute',
            inset: 18,
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 30%, #2C3F63, ${C.navy} 70%)`,
            border: `6px solid ${C.goldDeep}`,
            boxShadow: '0 40px 60px rgba(0,0,0,0.55), inset 0 6px 14px rgba(255,255,255,0.12)',
          }}
        />
        <svg width="440" height="440" viewBox="0 0 440 440" style={{position: 'absolute', inset: 0}}>
          <circle cx="220" cy="220" r={R} fill="none" stroke="rgba(214,181,122,0.2)" strokeWidth="12" />
          <circle
            cx="220"
            cy="220"
            r={R}
            fill="none"
            stroke="url(#tg)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - ring)}
            transform="rotate(-90 220 220)"
          />
          <defs>
            <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF2CF" />
              <stop offset="100%" stopColor={C.gold} />
            </linearGradient>
          </defs>
          {/* алтын орбита-нүкте */}
          <circle cx={220 + R * Math.cos(((orbit - 90) * Math.PI) / 180)} cy={220 + R * Math.sin(((orbit - 90) * Math.PI) / 180)} r="13" fill="#FFF2CF" style={{filter: `drop-shadow(0 0 10px ${C.gold})`}} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 118, letterSpacing: 2, ...goldText, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.5))'}}>15:00</div>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 30, letterSpacing: 8, color: C.cream, marginTop: -4}}>МИНУТ</div>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: -200,
          right: -200,
          top: 450,
          textAlign: 'center',
          fontFamily: FONT_HEAD,
          fontWeight: 800,
          fontSize: 40,
          color: C.cream,
          textShadow: '0 6px 20px rgba(5,10,20,0.8)',
          opacity: lin(t, [T.timer + 0.3, T.timer + 0.7], [0, 1]),
        }}
      >
        Апта басында
      </div>
    </div>
  );
};

// ---------- Блокнот: аптаның 3 маңызды ісі ----------
const ITEMS = [
  {at: T.work, icon: 'briefcase', label: 'жұмыс', bg: `linear-gradient(135deg, #F3DDA8, ${C.gold})`, ic: C.navy},
  {at: T.family, icon: 'home', label: 'отбасы', bg: `linear-gradient(135deg, #FFF8EC, ${C.beige})`, ic: '#B5523B'},
  {at: T.self, icon: 'tea', label: 'өзім', bg: `linear-gradient(135deg, #D6E5CF, ${C.sage})`, ic: '#3F5E3A'},
];

const Notebook: React.FC<{t: number; fps: number}> = ({t, fps}) => {
  const lt = t - (T.three - 0.1);
  const s = spring({frame: lt * fps, fps, config: {damping: 15, stiffness: 120}});
  const out = lin(t, [T.cta - 0.3, T.cta], [0, 1], easeIn);
  const bonus = spring({frame: (t - (T.bonus - 0.06)) * fps, fps, config: {damping: 7, stiffness: 170}});
  return (
    <div
      style={{
        position: 'absolute',
        left: 80,
        top: 225,
        width: 920,
        height: 680,
        perspective: 1600,
        opacity: Math.min(1, s * 1.6) * (1 - out),
        transform: `translateY(${(1 - s) * 500 - out * 80}px) rotate(${(1 - s) * 8}deg)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 30,
          background: `repeating-linear-gradient(180deg, transparent 0 63px, rgba(16,28,48,0.07) 63px 65px), linear-gradient(170deg, #FFFDF8, ${C.cream})`,
          boxShadow: '0 50px 80px rgba(0,0,0,0.5), inset 0 2px 0 white',
          transform: 'rotateX(10deg)',
          transformOrigin: '50% 100%',
        }}
      >
        {/* спираль */}
        <div style={{position: 'absolute', top: -16, left: 60, right: 60, display: 'flex', justifyContent: 'space-between'}}>
          {Array.from({length: 12}, (_, i) => (
            <div key={i} style={{width: 14, height: 40, borderRadius: 7, background: `linear-gradient(90deg, #8E6B30, ${C.goldLight}, #8E6B30)`}} />
          ))}
        </div>
        {/* сол жақ алтын жиек */}
        <div style={{position: 'absolute', left: 70, top: 0, bottom: 0, width: 3, background: 'rgba(200,85,61,0.35)'}} />
        <div style={{position: 'absolute', left: 100, top: 44}}>
          <Handwrite text="Аптаның 3 маңызды ісі" t={t} from={T.three + 0.1} dur={1.1} size={82} />
          <div
            style={{
              height: 6,
              borderRadius: 3,
              marginTop: 2,
              width: `${lin(t, [T.three + 1.1, T.three + 1.5], [0, 100], ease)}%`,
              background: `linear-gradient(90deg, ${C.gold}, rgba(214,181,122,0.2))`,
            }}
          />
        </div>
        {ITEMS.map((it, i) => {
          const cs = spring({frame: (t - (it.at - 0.08)) * fps, fps, config: {damping: 11, stiffness: 170, mass: 0.7}});
          const fl = Math.sin(t * 2.4 + i * 1.3) * 5;
          if (t < it.at - 0.1) return null;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 100 + (1 - cs) * 60,
                right: 50,
                top: 190 + i * 150,
                height: 124,
                borderRadius: 26,
                background: it.bg,
                boxShadow: `0 ${18 + fl}px ${34}px rgba(16,28,48,0.28), inset 0 2px 0 rgba(255,255,255,0.7)`,
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                padding: '0 30px',
                opacity: Math.min(1, cs * 1.5),
                transform: `translateY(${fl}px) scale(${0.7 + 0.3 * cs}) rotateX(${(1 - cs) * 50}deg) rotateZ(${(i - 1) * 0.8}deg)`,
              }}
            >
              <div
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: 22,
                  background: 'rgba(255,255,255,0.55)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'inset 0 -3px 0 rgba(0,0,0,0.06)',
                }}
              >
                <Icon name={it.icon} size={54} color={it.ic} />
              </div>
              <div style={{fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 50, color: C.navy}}>1 іс</div>
              <div style={{fontFamily: FONT_HEAD, fontWeight: 600, fontSize: 46, color: C.navy, opacity: 0.6}}>—</div>
              <Handwrite text={it.label} t={t} from={it.at + 0.05} dur={0.45} size={70} />
              <div style={{marginLeft: 'auto'}}>
                <Check p={lin(t, [it.at + 0.45, it.at + 0.8], [0, 1])} size={62} color={i === 0 ? C.navy : C.green} />
              </div>
            </div>
          );
        })}
      </div>
      {/* BONUS белгісі */}
      {t > T.bonus - 0.1 ? (
        <div
          style={{
            position: 'absolute',
            right: -18,
            top: 120,
            transform: `rotate(${-14 + (1 - bonus) * 40}deg) scale(${bonus})`,
            padding: '14px 30px',
            borderRadius: 40,
            background: `linear-gradient(135deg, #FFF2CF, ${C.gold} 55%, ${C.goldDeep})`,
            boxShadow: `0 16px 30px rgba(0,0,0,0.4), 0 0 30px rgba(214,181,122,0.8)`,
            fontFamily: FONT_HEAD,
            fontWeight: 900,
            fontSize: 44,
            letterSpacing: 5,
            color: C.navy,
            border: '3px solid #FFF2CF',
          }}
        >
          BONUS
        </div>
      ) : null}
      <Sparkles t={t} at={T.bonus} cx={800} cy={160} n={18} spread={260} />
    </div>
  );
};

export const Method: React.FC = () => {
  const {t, fps} = useGlobal(METHOD_START);
  return (
    <AbsoluteFill>
      {t < T.timer + 0.1 ? <GoalCard t={t} fps={fps} /> : null}
      {t > T.timer - 0.15 && t < T.three + 0.3 ? <Timer t={t} fps={fps} /> : null}
      {t > T.three - 0.15 ? <Notebook t={t} fps={fps} /> : null}
    </AbsoluteFill>
  );
};

export {glass};
