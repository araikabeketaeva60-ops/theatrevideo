import React from 'react';
import {C, FONT_DISPLAY, FONT_UI} from '../theme';

/** The finished, lesson-specific test as a printable worksheet (7-сынып, «Қыз Жібек»). */
export const WORKSHEET_QUESTIONS = [
  {q: '«Қыз Жібек» жырының жанры қандай?', a: ['лиро-эпостық жыр', 'батырлық жыр', 'ертегі']},
  {q: 'Төлеген қалыңдық іздеп қай елге барады?', a: ['Шекті еліне', 'Арғын еліне', 'Найман еліне']},
  {q: 'Жібектің әкесі кім?', a: ['Сырлыбай', 'Базарбай', 'Бекежан']},
  {q: 'Төлегенді өлтірген кім?', a: ['Бекежан', 'Сансызбай', 'Шеге']},
  {q: 'Төлегеннің інісі кім?', a: ['Сансызбай', 'Бекежан', 'Базарбай']},
];

const Chip: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.navy}) => (
  <div
    style={{
      padding: '8px 18px',
      borderRadius: 999,
      background: `${color}14`,
      border: `2px solid ${color}40`,
      color,
      fontWeight: 700,
      fontSize: 25,
      whiteSpace: 'nowrap',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
    }}
  >
    {children}
  </div>
);

export const Worksheet: React.FC<{width: number; height: number; reveal?: number}> = ({width, height, reveal = 1}) => (
  <div
    style={{
      width,
      height,
      background: `linear-gradient(180deg, #FFFDF8 0%, ${C.cream} 100%)`,
      borderRadius: 30,
      padding: '44px 46px',
      boxSizing: 'border-box',
      fontFamily: FONT_UI,
      color: C.navy,
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    {/* gold top rule */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 14, background: `linear-gradient(90deg, ${C.goldDeep}, ${C.goldLight}, ${C.gold})`}} />
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{fontSize: 24, fontWeight: 800, letterSpacing: 3, color: C.goldDeep}}>ТЕСТ · ҚАЗАҚ ӘДЕБИЕТІ</div>
      <div style={{fontSize: 24, fontWeight: 700, color: '#6B7487'}}>№ 1</div>
    </div>
    <div style={{fontFamily: FONT_DISPLAY, fontSize: 54, fontWeight: 900, marginTop: 14, lineHeight: 1.1}}>«Қыз Жібек» жыры</div>
    <div style={{display: 'flex', gap: 12, marginTop: 22, flexWrap: 'wrap'}}>
      <Chip>7-сынып</Chip>
      <Chip color="#B07A1E">Орташа деңгей</Chip>
      <Chip color="#1F7A4D">⏱ 10 минут</Chip>
    </div>
    <div style={{display: 'flex', gap: 24, marginTop: 24, fontSize: 24, color: '#5A6273'}}>
      <div style={{flex: 1.4, borderBottom: '2px dashed #C9CDD6', paddingBottom: 6}}>Аты-жөні:</div>
      <div style={{flex: 1, borderBottom: '2px dashed #C9CDD6', paddingBottom: 6}}>Күні:</div>
    </div>
    <div style={{marginTop: 28}}>
      {WORKSHEET_QUESTIONS.map((x, i) => (
        <div key={i} style={{marginBottom: 22, opacity: Math.min(1, Math.max(0, reveal * 6 - i))}}>
          <div style={{fontSize: 29, fontWeight: 700, lineHeight: 1.3}}>
            <span style={{color: C.goldDeep}}>{i + 1}.</span> {x.q}
          </div>
          <div style={{display: 'flex', gap: 22, marginTop: 8, fontSize: 25, color: '#3A4458'}}>
            {x.a.map((a, k) => (
              <div key={k} style={{display: 'flex', alignItems: 'center', gap: 8}}>
                <div style={{width: 24, height: 24, borderRadius: 12, border: '2.5px solid #9AA3B5'}} />
                {String.fromCharCode(65 + k)}) {a}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);
