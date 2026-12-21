import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import {C, FONT_HEAD, goldText} from '../theme';
import {T} from '../timeline';
import {ease, lin, useGlobal} from '../ui/anim';
import {Check} from './Promises';

export const TEACH_START = T.teach;

const paper: React.CSSProperties = {
  position: 'absolute',
  top: 250,
  width: 440,
  height: 530,
  borderRadius: 28,
  padding: '30px 30px',
  boxSizing: 'border-box',
  fontFamily: FONT_HEAD,
};

export const Teachers: React.FC = () => {
  const {t, fps} = useGlobal(TEACH_START);
  const out = lin(t, [T.method - 0.3, T.method], [0, 1]);
  const s1 = spring({frame: (t - (T.teach + 0.15)) * fps, fps, config: {damping: 14, stiffness: 120}});
  const s2 = spring({frame: (t - (T.teach + 0.45)) * fps, fps, config: {damping: 14, stiffness: 120}});
  const focus1 = lin(t, [T.lessonPlan - 0.1, T.lessonPlan + 0.3, T.ourWeek - 0.1, T.ourWeek + 0.3], [0, 1, 1, 0]);
  const focus2 = lin(t, [T.ourWeek - 0.1, T.ourWeek + 0.3], [0, 1]);
  const q = spring({frame: (t - T.noPlan) * fps, fps, config: {damping: 7, stiffness: 160}});
  const rows = ['Мақсат', 'Кіріспе', 'Жаңа тақырып', 'Практика', 'Рефлексия'];
  const days = ['Дс', 'Сс', 'Ср', 'Бс', 'Жм'];
  const divider = lin(t, [T.teach + 0.3, T.teach + 0.9], [0, 1], ease);
  const cap1 = lin(t, [T.lessonPlan + 0.2, T.lessonPlan + 0.7], [0, 1], ease);
  const cap2 = spring({frame: (t - (T.noPlan - 0.2)) * fps, fps, config: {damping: 10, stiffness: 150}});
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      {/* split-screen бөлгіш */}
      <div
        style={{
          position: 'absolute',
          left: 538,
          top: 230,
          width: 4,
          height: 640 * divider,
          background: `linear-gradient(180deg, ${C.gold}, rgba(214,181,122,0))`,
          boxShadow: `0 0 18px ${C.gold}`,
        }}
      />
      {/* 1-карточка: сабақ жоспары */}
      <div
        style={{
          ...paper,
          left: 70,
          background: `linear-gradient(160deg, #FFFDF8, ${C.cream})`,
          transform: `translateX(${(1 - s1) * -600}px) rotate(${-3 + (1 - s1) * -10}deg) scale(${1 + focus1 * 0.05 - focus2 * 0.06})`,
          boxShadow: `0 30px 60px rgba(0,0,0,0.45), 0 0 ${focus1 * 50}px rgba(214,181,122,${focus1 * 0.9})`,
          filter: `brightness(${1 - focus2 * 0.3})`,
        }}
      >
        <div style={{fontWeight: 900, fontSize: 30, color: C.navy, letterSpacing: 2}}>САБАҚ ЖОСПАРЫ</div>
        <div style={{height: 4, width: 90, background: C.gold, margin: '12px 0 18px', borderRadius: 2}} />
        {rows.map((r, i) => {
          const typed = lin(t, [T.lessonPlan + i * 0.35, T.lessonPlan + i * 0.35 + 0.3], [0, 1]);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, height: 58, borderBottom: '2px solid rgba(16,28,48,0.1)'}}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: typed >= 1 ? C.green : 'rgba(16,28,48,0.08)',
                  color: 'white',
                  fontWeight: 900,
                  fontSize: 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {typed >= 1 ? '✓' : ''}
              </div>
              <div style={{fontWeight: 700, fontSize: 25, color: C.navy, whiteSpace: 'nowrap', overflow: 'hidden', width: `${Math.max(0.0001, typed) * 260}px`}}>
                {r}
              </div>
              <div style={{flex: 1, height: 8, borderRadius: 4, background: `rgba(214,181,122,${0.25 + 0.35 * typed})`}} />
            </div>
          );
        })}
        <div style={{position: 'absolute', right: -18, top: -18, opacity: focus1 > 0.1 || t > T.ourWeek ? 1 : 0}}>
          <Check p={lin(t, [T.lessonPlan + 1.6, T.lessonPlan + 2.1], [0, 1])} size={78} />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: -84,
            textAlign: 'center',
            fontWeight: 900,
            fontSize: 36,
            whiteSpace: "nowrap",
            color: C.cream,
            opacity: cap1,
            transform: `translateY(${(1 - cap1) * 20}px)`,
            textShadow: '0 6px 20px rgba(5,10,20,0.8)',
          }}
        >
          Сабаққа жоспар бар.
        </div>
      </div>

      {/* 2-карточка: бос апталық жоспар */}
      <div
        style={{
          ...paper,
          left: 570,
          background: `linear-gradient(160deg, ${C.beige}, #D9C7A8)`,
          transform: `translateX(${(1 - s2) * 600}px) rotate(${3 + (1 - s2) * 10}deg) scale(${1 - focus1 * 0.06 + focus2 * 0.05})`,
          boxShadow: `0 30px 60px rgba(0,0,0,0.45), 0 0 ${focus2 * 50}px rgba(214,181,122,${focus2 * 0.9})`,
          filter: `brightness(${1 - focus1 * 0.3})`,
        }}
      >
        <div style={{fontWeight: 900, fontSize: 30, color: C.navy, letterSpacing: 2}}>МЕНІҢ АПТАМ</div>
        <div style={{height: 4, width: 90, background: C.navy, margin: '12px 0 18px', borderRadius: 2, opacity: 0.5}} />
        {days.map((d, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, height: 58, borderBottom: '2px dashed rgba(16,28,48,0.22)'}}>
            <div style={{fontWeight: 800, fontSize: 24, color: 'rgba(16,28,48,0.55)', width: 44}}>{d}</div>
          </div>
        ))}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 170,
            textAlign: 'center',
            fontWeight: 900,
            fontSize: 220,
            color: C.navy,
            opacity: Math.min(1, q * 1.5) * 0.9,
            transform: `scale(${0.3 + 0.7 * q}) rotate(${(1 - q) * 30 + Math.sin(t * 4) * 4}deg)`,
            textShadow: `0 10px 0 ${C.gold}`,
          }}
        >
          ?
        </div>
        <div
          style={{
            position: 'absolute',
            left: -10,
            right: -10,
            bottom: -84,
            textAlign: 'center',
            fontWeight: 900,
            fontSize: 36,
            whiteSpace: "nowrap",
            opacity: Math.min(1, cap2 * 1.5),
            transform: `scale(${0.6 + 0.4 * cap2})`,
          }}
        >
          <span style={{...goldText, filter: 'drop-shadow(0 6px 16px rgba(5,10,20,0.9))'}}>Өз аптамызға жоқ.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
