import React from 'react';
import {AbsoluteFill, interpolate, spring} from 'remotion';
import {C, FPS, clamp} from '../theme';
import {CUE} from '../cues';
import {Worksheet} from './Worksheet';
import {GptLogo} from './ChatGPTInterface';

export const PAPER = {w: 860, h: 900, y: 410};

/**
 * 3D Paper Transformation: ChatGPT's dark answer block lifts off the chat, flips around its
 * vertical axis and lands as a cream, print-ready worksheet. Then a gold flash + check stamp.
 * Hands over to BeforeAfterComparison at CUE.compare.
 */
export const TestPaperTransformation: React.FC<{frame: number; from: {x: number; y: number; w: number; h: number}}> = ({frame, from}) => {
  if (frame < CUE.paper - 1 || frame > CUE.compare + 14) return null;
  const lf = frame - CUE.paper;
  const t = spring({frame: lf, fps: FPS, config: {damping: 17, stiffness: 95, mass: 1}});
  const flip = interpolate(t, [0, 1], [0, 180]);
  const lift = Math.sin(Math.min(1, t) * Math.PI); // arc in depth
  const cx = interpolate(t, [0, 1], [from.x + from.w / 2, 540]);
  const cy = interpolate(t, [0, 1], [from.y + from.h / 2, PAPER.y + PAPER.h / 2]);
  const w = interpolate(t, [0, 1], [from.w, PAPER.w]);
  const h = interpolate(t, [0, 1], [from.h, PAPER.h]);
  const scale = 1 + 0.12 * lift;
  const done = frame - CUE.paperDone;
  const flash = interpolate(done, [0, 3, 16], [0, 0.55, 0], clamp);
  const stamp = spring({frame: done - 2, fps: FPS, config: {damping: 8, stiffness: 220}});
  const exit = interpolate(frame, [CUE.compare, CUE.compare + 12], [0, 1], clamp);
  // during the hand-over the paper glides to the "ҚАЗІР" slot of the comparison
  const toX = interpolate(exit, [0, 1], [0, 797 - 540]);
  const toY = interpolate(exit, [0, 1], [0, 857 - (PAPER.y + PAPER.h / 2)]);
  const toS = interpolate(exit, [0, 1], [1, 0.49]);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* golden flash */}
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, rgba(240,217,168,${flash}) 0%, rgba(214,181,122,${flash * 0.4}) 35%, rgba(0,0,0,0) 70%)`}} />
      <div
        style={{
          position: 'absolute',
          left: cx - w / 2,
          top: cy - h / 2,
          width: w,
          height: h,
          perspective: 2200,
          transform: `translate(${toX}px, ${toY}px) scale(${scale * toS})`,
          opacity: 1 - interpolate(exit, [0.85, 1], [0, 1], clamp),
        }}
      >
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${flip}deg) rotateX(${lift * 12}deg)`}}>
          {/* front: the chat answer */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backfaceVisibility: 'hidden',
              background: C.gptSurface,
              borderRadius: 30,
              border: '2px solid rgba(214,181,122,0.6)',
              padding: 30,
              boxSizing: 'border-box',
              color: C.gptText,
              fontFamily: "'Inter', sans-serif",
              fontSize: 30,
              boxShadow: `0 ${30 + 40 * lift}px ${60 + 60 * lift}px rgba(0,0,0,0.6)`,
              overflow: 'hidden',
            }}
          >
            <div style={{display: 'flex', gap: 14, alignItems: 'center', fontWeight: 650}}>
              <GptLogo size={34} /> Тест дайын ✅
            </div>
            {['7-сынып · «Қыз Жібек» жыры', 'Деңгейі: орташа · 10 минут', '1. Жырдың жанры қандай?', '2. Төлеген қай елге барады?'].map((l, i) => (
              <div key={i} style={{marginTop: 12, color: i < 2 ? C.goldLight : C.gptText}}>
                {l}
              </div>
            ))}
          </div>
          {/* back: the worksheet */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              borderRadius: 30,
              boxShadow: `0 ${30 + 40 * lift}px ${70 + 60 * lift}px rgba(0,0,0,0.55), 0 0 ${60 * Math.max(0, flash)}px rgba(240,217,168,0.9)`,
              overflow: 'hidden',
            }}
          >
            <div style={{transform: `scale(${w / PAPER.w}, ${h / PAPER.h})`, transformOrigin: '0 0'}}>
              <Worksheet width={PAPER.w} height={PAPER.h} reveal={interpolate(t, [0.5, 1], [0, 1], clamp)} />
            </div>
          </div>
        </div>
        {/* green check stamp */}
        {done >= 0 && (
          <div
            style={{
              position: 'absolute',
              left: -70,
              top: -66,
              width: 128,
              height: 128,
              borderRadius: 64,
              background: `radial-gradient(circle at 35% 30%, #6BF0A8, ${C.green} 55%, #1E9E5B)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${stamp}) rotate(${(1 - stamp) * -40}deg)`,
              boxShadow: '0 16px 40px rgba(0,0,0,0.45), 0 0 40px rgba(61,220,132,0.6)',
              border: '6px solid #fff',
            }}
          >
            <svg width={72} height={72} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
