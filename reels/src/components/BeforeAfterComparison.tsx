import React from 'react';
import {AbsoluteFill, interpolate, spring} from 'remotion';
import {C, FONT_DISPLAY, FONT_UI, FPS, clamp} from '../theme';
import {CUE, PROMPT_1} from '../cues';
import {Worksheet} from './Worksheet';
import {PAPER} from './TestPaperTransformation';
import {SweepText} from './SweepText';

const PANEL = {w: 465, h: 790, y: 470};

const Badge: React.FC<{ok: boolean; s: number}> = ({ok, s}) => (
  <div
    style={{
      position: 'absolute',
      left: '50%',
      bottom: -52,
      width: 116,
      height: 116,
      marginLeft: -58,
      borderRadius: 58,
      background: ok ? `radial-gradient(circle at 35% 30%, #6BF0A8, ${C.green} 55%, #1E9E5B)` : `radial-gradient(circle at 35% 30%, #FF8A95, ${C.red} 55%, #B8202F)`,
      border: '6px solid #fff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transform: `scale(${s})`,
      boxShadow: `0 14px 30px rgba(0,0,0,0.5), 0 0 40px ${ok ? 'rgba(61,220,132,0.6)' : 'rgba(255,77,94,0.6)'}`,
    }}
  >
    <svg width={62} height={62} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
      {ok ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
    </svg>
  </div>
);

const Pill: React.FC<{text: string; color: string}> = ({text, color}) => (
  <div
    style={{
      alignSelf: 'center',
      padding: '10px 30px',
      borderRadius: 999,
      background: `${color}22`,
      border: `2.5px solid ${color}`,
      color: '#fff',
      fontFamily: FONT_DISPLAY,
      fontWeight: 900,
      fontSize: 40,
      letterSpacing: 2,
      boxShadow: `0 0 24px ${color}55`,
    }}
  >
    {text}
  </div>
);

export const BeforeAfterComparison: React.FC<{frame: number}> = ({frame}) => {
  if (frame < CUE.compare - 1 || frame > CUE.resultOut + 12) return null;
  const lf = frame - CUE.compare;
  const left = spring({frame: lf - 2, fps: FPS, config: {damping: 15, stiffness: 140}});
  const right = spring({frame: lf - 8, fps: FPS, config: {damping: 15, stiffness: 140}});
  const title = spring({frame: lf - 10, fps: FPS, config: {damping: 12, stiffness: 150}});
  const bad = spring({frame: lf - 12, fps: FPS, config: {damping: 8, stiffness: 220}});
  const good = spring({frame: lf - 18, fps: FPS, config: {damping: 8, stiffness: 220}});
  const exit = interpolate(frame, [CUE.resultOut - 2, CUE.resultOut + 10], [0, 1], clamp);
  const sweep = interpolate(lf, [22, 44], [-0.3, 1.3], clamp);

  return (
    <AbsoluteFill style={{opacity: 1 - exit, pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'rgba(10,19,34,0.78)', opacity: Math.min(1, lf / 8)}} />
      {/* title */}
      <div
        style={{
          position: 'absolute',
          top: 214,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: FONT_DISPLAY,
          fontWeight: 900,
          fontSize: 82,
          lineHeight: 1.08,
          color: C.goldLight,
          transform: `scale(${0.7 + 0.3 * title})`,
          opacity: Math.min(1, title * 1.5),
          textShadow: '0 0 40px rgba(214,181,122,0.55), 0 8px 24px rgba(0,0,0,0.6)',
        }}
      >
        <SweepText sweep={sweep}>БІР СӨЙЛЕМ —</SweepText>
        <br />
        <SweepText sweep={sweep} style={{color: '#fff'}}>
          БАСҚА НӘТИЖЕ
        </SweepText>
      </div>

      {/* BEFORE */}
      <div
        style={{
          position: 'absolute',
          left: 50,
          top: PANEL.y,
          width: PANEL.w,
          height: PANEL.h,
          transform: `translateX(${(1 - left) * -520}px) rotateY(${(1 - left) * 30}deg)`,
          opacity: left,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 34,
            background: C.gptBg,
            border: '2.5px solid rgba(255,77,94,0.65)',
            padding: '30px 26px 78px',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            fontFamily: FONT_UI,
            color: C.gptText,
            boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
            filter: 'saturate(0.6)',
          }}
        >
          <Pill text="БҰРЫН" color={C.red} />
          <div style={{alignSelf: 'flex-end', background: C.gptSurface, borderRadius: 24, padding: '12px 20px', fontSize: 25}}>{PROMPT_1}</div>
          <div style={{fontSize: 25, lineHeight: 1.5, color: C.gptMuted}}>
            1. Зат есім дегеніміз не?
            <br />
            2. Қазақстанның астанасы…
            <br />
            3. 15 × 4 неге тең?
            <br />
            4. Фотосинтез дегеніміз…
            <br />
            5. Абай Құнанбаев кім?
          </div>
          <div style={{marginTop: 'auto', fontSize: 27, fontWeight: 700, color: '#FF9AA4', textAlign: 'center', lineHeight: 1.3}}>
            Кез келген сыныпқа
            <br />
            жалпы сұрақтар
          </div>
        </div>
        <Badge ok={false} s={bad} />
      </div>

      {/* AFTER */}
      <div
        style={{
          position: 'absolute',
          left: 565,
          top: PANEL.y,
          width: PANEL.w,
          height: PANEL.h,
          transform: `translateX(${(1 - right) * 520}px) rotateY(${(1 - right) * -30}deg)`,
          opacity: right,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 34,
            background: 'linear-gradient(160deg, #1B2A44, #101C30)',
            border: `2.5px solid ${C.gold}`,
            padding: '30px 22px 78px',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            boxShadow: '0 30px 60px rgba(0,0,0,0.5), 0 0 50px rgba(214,181,122,0.35)',
            overflow: 'hidden',
          }}
        >
          <Pill text="ҚАЗІР" color={C.green} />
          <div style={{width: PAPER.w * 0.49, height: PAPER.h * 0.49 + 20, alignSelf: 'center', position: 'relative'}}>
            <div style={{transform: 'scale(0.49)', transformOrigin: '0 0', position: 'absolute', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', borderRadius: 30}}>
              <Worksheet width={PAPER.w} height={PAPER.h} />
            </div>
          </div>
          <div style={{marginTop: 'auto', fontSize: 27, fontWeight: 700, color: C.goldLight, textAlign: 'center', fontFamily: FONT_UI, lineHeight: 1.3}}>
            Дәл менің сабағыма
            <br />
            арналған тест
          </div>
        </div>
        <Badge ok s={good} />
      </div>
    </AbsoluteFill>
  );
};
