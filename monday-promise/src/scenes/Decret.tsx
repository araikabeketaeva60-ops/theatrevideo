import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT_HEAD, glass, goldText} from '../theme';
import {T} from '../timeline';
import {ease, easeInOut, lin, useGlobal} from '../ui/anim';

export const DECRET_START = T.decret;

// Жоспар карточкалары: «бір сағатта өзгеруі мүмкін» – орындары ауысады
const PLANS = [
  {time: '09:00', text: 'Жұмыс', color: C.gold},
  {time: '11:00', text: 'Кітап', color: C.beige},
  {time: '15:00', text: 'Жоба', color: C.sage},
];
// әр сәттегі реттілік (индекстер)
const ORDERS: [number, number[]][] = [
  [0, [0, 1, 2]],
  [13.3, [1, 0, 2]],
  [14.6, [2, 1, 0]],
  [15.9, [1, 2, 0]],
  [16.9, [0, 2, 1]],
];

const slotOf = (t: number, idx: number) => {
  // ағымдағы және алдыңғы реттілік арасындағы тегіс ауысу
  let k = 0;
  for (let i = 0; i < ORDERS.length; i++) if (t >= ORDERS[i][0]) k = i;
  const cur = ORDERS[k][1].indexOf(idx);
  if (k === 0) return cur;
  const prev = ORDERS[k - 1][1].indexOf(idx);
  const p = lin(t, [ORDERS[k][0], ORDERS[k][0] + 0.45], [0, 1], easeInOut);
  return prev + (cur - prev) * p;
};

export const Decret: React.FC = () => {
  const {t} = useGlobal(DECRET_START);
  const lt = t - T.decret;
  const inP = lin(lt, [0.1, 0.9], [0, 1], ease);
  const out = lin(t, [T.teach - 0.35, T.teach], [0, 1]);
  const title = lin(t, [T.hour + 0.4, T.hour + 1.4], [0, 1], ease); // жұмсақ fade-in
  const hourRot = lt * 40; // уақыт тез өтіп жатыр
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      {/* минималистік виджет: сағат + күнтізбе + жоспар карточкалары (оң жақ шет) */}
      <div
        style={{
          ...glass,
          position: 'absolute',
          left: 600,
          top: 250,
          width: 400,
          borderRadius: 32,
          padding: 26,
          boxSizing: 'border-box',
          opacity: inP,
          transform: `translateX(${(1 - inP) * 120}px) perspective(1200px) rotateY(-10deg)`,
        }}
      >
        <div style={{display: 'flex', gap: 22, alignItems: 'center'}}>
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke={C.gold} strokeWidth="4" />
            {Array.from({length: 12}, (_, i) => (
              <rect key={i} x="58.5" y="10" width="3" height={i % 3 ? 6 : 11} fill={C.beige} transform={`rotate(${i * 30} 60 60)`} />
            ))}
            <rect x="57" y="32" width="6" height="30" rx="3" fill={C.cream} transform={`rotate(${hourRot} 60 60)`} />
            <rect x="58" y="18" width="4" height="44" rx="2" fill={C.gold} transform={`rotate(${hourRot * 12} 60 60)`} />
            <circle cx="60" cy="60" r="5" fill={C.gold} />
          </svg>
          <div>
            <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 24, color: C.gold, letterSpacing: 3}}>АПТА</div>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 22px)', gap: 6, marginTop: 10}}>
              {Array.from({length: 21}, (_, i) => {
                const active = Math.floor(lt * 1.6) % 21 === i;
                return (
                  <div
                    key={i}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      background: active ? C.gold : 'rgba(247,240,227,0.18)',
                      boxShadow: active ? `0 0 12px ${C.gold}` : 'none',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
        <div style={{position: 'relative', height: 3 * 78, marginTop: 22}}>
          {PLANS.map((p, i) => {
            const s = slotOf(t, i);
            const moving = Math.abs(s - Math.round(s)) > 0.02;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: moving ? 14 : 0,
                  right: moving ? -14 : 0,
                  top: s * 78,
                  height: 64,
                  borderRadius: 18,
                  background: 'rgba(247,240,227,0.1)',
                  border: `1.5px solid ${p.color}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '0 18px',
                  fontFamily: FONT_HEAD,
                  boxShadow: moving ? '0 18px 30px rgba(0,0,0,0.45)' : 'none',
                  transform: `rotate(${moving ? (i - 1) * 2.5 : 0}deg)`,
                  zIndex: moving ? 2 : 1,
                }}
              >
                <div style={{width: 12, height: 12, borderRadius: 6, background: p.color}} />
                <div style={{fontWeight: 800, fontSize: 24, color: C.beige}}>{p.time}</div>
                <div style={{fontWeight: 700, fontSize: 26, color: C.cream}}>{p.text}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* «Декреттегі жоспар = шартты жоспар» */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 300,
          width: 500,
          opacity: title,
          transform: `translateY(${(1 - title) * 30}px)`,
          filter: `blur(${(1 - title) * 10}px)`,
          fontFamily: FONT_HEAD,
          textShadow: '0 6px 24px rgba(5,10,20,0.7)',
        }}
      >
        <div style={{fontWeight: 800, fontSize: 58, color: C.cream, lineHeight: 1.08}}>Декреттегі жоспар</div>
        <div style={{fontWeight: 900, fontSize: 96, color: C.gold, lineHeight: 1, margin: '6px 0'}}>=</div>
        <div style={{fontWeight: 900, fontSize: 64, lineHeight: 1.05, ...goldText, filter: 'drop-shadow(0 6px 16px rgba(5,10,20,0.7))'}}>
          шартты жоспар
        </div>
        <div
          style={{
            height: 5,
            marginTop: 14,
            borderRadius: 3,
            width: `${lin(t, [T.hour + 1.2, T.hour + 2.0], [0, 100], ease)}%`,
            background: `linear-gradient(90deg, ${C.gold}, rgba(214,181,122,0))`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
