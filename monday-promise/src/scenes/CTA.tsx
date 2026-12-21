import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import {C, FONT_BODY, FONT_HEAD, goldText} from '../theme';
import {DURATION_SEC, T} from '../timeline';
import {ease, lin, useGlobal} from '../ui/anim';
import {Icon} from './Wednesday';

export const CTA_START = T.cta - 0.1;

const QUESTION: {w: string; at: number; line: number; gold?: boolean}[] = [
  {w: 'СІЗДІҢ', at: 43.96, line: 0},
  {w: 'ОСЫ', at: 44.48, line: 0},
  {w: 'АПТАДАҒЫ', at: 44.7, line: 0},
  {w: 'БІР', at: 45.05, line: 1},
  {w: 'УӘДЕҢІЗ', at: 46.1, line: 1, gold: true},
  {w: 'ҚАНДАЙ?', at: 46.6, line: 2},
];
const SIZES = [62, 100, 84];
const TYPED = 'Менің осы аптадағы мақсатым…';

export const CTA: React.FC = () => {
  const {t, fps} = useGlobal(CTA_START);
  const endFade = lin(t, [DURATION_SEC - 0.33, DURATION_SEC - 0.02], [0, 1]);
  const win = spring({frame: (t - (T.comment - 0.02)) * fps, fps, config: {damping: 11, stiffness: 150, mass: 0.8}});
  const typedN = Math.floor(lin(t, [T.write - 0.02, T.send - 0.04], [0, TYPED.length]));
  const sent = t >= T.send;
  const sentP = spring({frame: (t - T.send) * fps, fps, config: {damping: 13, stiffness: 160}});
  const pulse = 1 + 0.1 * Math.max(0, Math.sin((t - T.comment) * 9));
  const cursorOn = Math.floor(t * 3.4) % 2 === 0;
  const bottom = spring({frame: (t - (T.comment - 0.05)) * fps, fps, config: {damping: 12, stiffness: 140}});
  const arrowY = Math.abs(Math.sin((t - T.comment) * 5)) * 18;
  return (
    <AbsoluteFill style={{opacity: 1 - endFade}}>
      {/* сұрақ */}
      <div style={{position: 'absolute', top: 255, left: 40, right: 40, textAlign: 'center', fontFamily: FONT_HEAD, fontWeight: 900}}>
        {[0, 1, 2].map((line) => (
          <div key={line} style={{fontSize: SIZES[line], lineHeight: 1.08, marginTop: line === 1 ? 6 : 0, color: C.cream, textShadow: '0 8px 26px rgba(5,10,20,0.7)'}}>
            {QUESTION.filter((q) => q.line === line).map((q, i) => {
              const s = spring({frame: (t - (q.at - 0.05)) * fps, fps, config: {damping: 12, stiffness: 190, mass: 0.6}});
              const blur = lin(t, [q.at - 0.05, q.at + 0.15], [10, 0]);
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    margin: '0 12px',
                    opacity: t < q.at - 0.06 ? 0 : Math.min(1, s * 1.5),
                    transform: `translateY(${(1 - s) * 50}px) scale(${0.7 + 0.3 * s})`,
                    filter: `blur(${blur}px)`,
                    ...(q.gold ? {...goldText, filter: `blur(${blur}px) drop-shadow(0 6px 16px rgba(5,10,20,0.7))`} : {}),
                  }}
                >
                  {q.w}
                </span>
              );
            })}
          </div>
        ))}
      </div>

      {/* Instagram стиліндегі пікір терезесі */}
      {t > T.comment - 0.05 ? (
        <div
          style={{
            position: 'absolute',
            left: 90,
            width: 900,
            top: 610,
            borderRadius: 34,
            background: 'linear-gradient(170deg, rgba(26,42,69,0.92), rgba(16,28,48,0.9))',
            border: '1.5px solid rgba(214,181,122,0.5)',
            boxShadow: '0 40px 70px rgba(0,0,0,0.5)',
            padding: '22px 28px 24px',
            boxSizing: 'border-box',
            opacity: Math.min(1, win * 1.6),
            transform: `translateY(${(1 - win) * 160}px) scale(${0.85 + 0.15 * win})`,
            fontFamily: FONT_BODY,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            {/* 3D comment bubble */}
            <div
              style={{
                width: 70,
                height: 70,
                borderRadius: 22,
                background: `linear-gradient(145deg, #FFF2CF, ${C.gold} 60%, ${C.goldDeep})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${pulse}) rotate(-6deg)`,
                boxShadow: `0 10px 20px rgba(0,0,0,0.35), 0 0 ${20 * (pulse - 1) * 10}px rgba(214,181,122,0.6)`,
              }}
            >
              <Icon name="comment" size={44} color={C.navy} />
            </div>
            <div style={{fontWeight: 800, fontSize: 36, color: C.cream}}>Пікірлер</div>
            <div style={{marginLeft: 'auto', width: 60, height: 6, borderRadius: 3, background: 'rgba(247,240,227,0.25)'}} />
          </div>
          {/* жіберілген пікір */}
          <div style={{height: sent ? 92 * sentP : 0, overflow: 'hidden', marginTop: 12}}>
            <div style={{display: 'flex', gap: 14, alignItems: 'center', opacity: sentP, transform: `translateY(${(1 - sentP) * 60}px)`}}>
              <div style={{width: 58, height: 58, borderRadius: 29, background: `linear-gradient(135deg, ${C.gold}, ${C.sage})`}} />
              <div>
                <div style={{fontWeight: 800, fontSize: 24, color: C.gold}}>сіз</div>
                <div style={{fontWeight: 600, fontSize: 30, color: C.cream}}>{TYPED}</div>
              </div>
              <div style={{marginLeft: 'auto', fontSize: 34, color: '#E2574C', transform: `scale(${lin(t, [T.send + 0.3, T.send + 0.5], [0, 1], ease)})`}}>♥</div>
            </div>
          </div>
          {/* енгізу жолағы */}
          <div
            style={{
              marginTop: 14,
              height: 76,
              borderRadius: 38,
              border: '2px solid rgba(247,240,227,0.3)',
              display: 'flex',
              alignItems: 'center',
              padding: '0 12px 0 26px',
              gap: 10,
            }}
          >
            <div style={{fontWeight: 600, fontSize: 31, color: sent ? 'rgba(247,240,227,0.45)' : C.cream, whiteSpace: 'nowrap', overflow: 'hidden'}}>
              {sent ? 'Пікір қосу…' : TYPED.slice(0, typedN) || ''}
            </div>
            <div style={{width: 3, height: 40, background: C.gold, opacity: cursorOn ? 1 : 0}} />
            <div
              style={{
                marginLeft: 'auto',
                width: 56,
                height: 56,
                borderRadius: 28,
                background: typedN > 0 && !sent ? C.gold : 'rgba(214,181,122,0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${t > T.send - 0.06 && t < T.send + 0.12 ? 0.85 : 1})`,
              }}
            >
              <svg width="30" height="30" viewBox="0 0 30 30">
                <path d="M4 15 L26 5 L19 26 L15 17 Z" fill={C.navy} />
              </svg>
            </div>
          </div>
        </div>
      ) : null}

      {/* төменгі CTA: «Пікірге жазып кетіңіз ↓» */}
      {t > T.comment - 0.1 ? (
        <div
          style={{
            position: 'absolute',
            left: 60,
            right: 120,
            top: 1400,
            textAlign: 'center',
            opacity: Math.min(1, bottom * 1.6),
            transform: `translateY(${(1 - bottom) * 40}px)`,
          }}
        >
          <div style={{fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 60, color: C.cream, textShadow: '0 6px 22px rgba(5,10,20,0.85)'}}>
            <span style={{...goldText, filter: 'drop-shadow(0 6px 16px rgba(5,10,20,0.8))'}}>Пікірге</span> жазып кетіңіз
          </div>
          <svg width="70" height="80" viewBox="0 0 70 80" style={{marginTop: 6, transform: `translateY(${arrowY}px)`, filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.6))'}}>
            <path d="M35 6 V62 M12 42 L35 68 L58 42" stroke={C.gold} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
