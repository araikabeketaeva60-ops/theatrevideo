import React from 'react';
import {C, F, GOLD_GRADIENT} from '../theme';
import {clamp, tw} from '../util';
import {TypewriterPrompt} from './TypewriterPrompt';
import {GenerationPreview} from './AIGenerationEffect';

export const UI_W = 1000;
export const UI_H = 625;
/** preview panel rect inside the UI (used by the camera / portal) */
export const PREVIEW = {x: 744, y: 92, w: 222, h: 395};
export const PROMPT_CARD = {x: 196, y: 92, w: 524, h: 395};
export const GEN_BTN = {x: 560, y: 520, w: 160, h: 52};

const Chip: React.FC<{children: React.ReactNode; active?: boolean}> = ({children, active}) => (
  <div
    style={{
      padding: '7px 14px',
      borderRadius: 999,
      fontFamily: F.sans,
      fontWeight: 600,
      fontSize: 13,
      color: active ? C.navy : '#C9D6E8',
      background: active ? C.ice : 'rgba(255,255,255,0.06)',
      border: '1px solid rgba(220,236,248,0.18)',
    }}
  >
    {children}
  </div>
);

const SnowIcon: React.FC<{size?: number; color?: string}> = ({size = 22, color = C.gold}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none">
    {[0, 60, 120].map((r) => (
      <g key={r} transform={`rotate(${r} 12 12)`}>
        <path d="M12 2 V22 M12 5 L9 2.5 M12 5 L15 2.5 M12 19 L9 21.5 M12 19 L15 21.5" />
      </g>
    ))}
  </svg>
);

/**
 * Demonstration UI in the spirit of an AI video tool (built from scratch, not a screen recording).
 * p = local frame of the prompt scene.
 */
export const FlowInterface: React.FC<{
  p: number;
  typeStart: number;
  cps: number;
  click: number;
  genEnd: number;
}> = ({p, typeStart, cps, click, genEnd}) => {
  const press = p >= click && p < click + 6 ? 0.93 : 1;
  const genP = clamp((p - click - 2) / (genEnd - click - 2));
  const uiIn = tw(p, 4, 18, 0, 1);
  const btnGlow = 0.5 + 0.5 * Math.sin(p * 0.25);
  const typed = p - typeStart;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: UI_W,
        height: UI_H,
        overflow: 'hidden',
        background: 'radial-gradient(ellipse 80% 70% at 70% 0%, #1A2C4A 0%, #0D1728 55%, #080F1C 100%)',
        fontFamily: F.sans,
      }}
    >
      {/* top bar */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 64, display: 'flex', alignItems: 'center', padding: '0 22px', gap: 12, borderBottom: '1px solid rgba(220,236,248,0.08)', opacity: uiIn}}>
        <SnowIcon />
        <div style={{color: '#fff', fontWeight: 700, fontSize: 18, letterSpacing: 0.3}}>AI Video Studio</div>
        <div style={{marginLeft: 8, padding: '4px 10px', borderRadius: 6, background: 'rgba(214,181,122,0.15)', color: C.gold, fontSize: 11, fontWeight: 700, letterSpacing: 1}}>
          ДЕМО ИНТЕРФЕЙС
        </div>
        <div style={{flex: 1}} />
        <div style={{display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.06)', color: '#DCECF8', fontSize: 13, fontWeight: 600}}>
          <div style={{width: 8, height: 8, borderRadius: 4, background: '#7CF0B4', boxShadow: '0 0 8px #7CF0B4'}} /> Model: Veo
        </div>
        <div style={{width: 32, height: 32, borderRadius: 16, background: GOLD_GRADIENT}} />
      </div>

      {/* sidebar */}
      <div style={{position: 'absolute', left: 0, top: 64, bottom: 0, width: 176, padding: '22px 16px', borderRight: '1px solid rgba(220,236,248,0.08)', opacity: uiIn}}>
        {['New scene', 'Projects', 'Library', 'Settings'].map((s, i) => (
          <div
            key={s}
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              marginBottom: 6,
              fontSize: 14,
              fontWeight: 600,
              color: i === 0 ? '#fff' : '#8FA3BF',
              background: i === 0 ? 'rgba(214,181,122,0.14)' : undefined,
              borderLeft: i === 0 ? `3px solid ${C.gold}` : '3px solid transparent',
            }}
          >
            {s}
          </div>
        ))}
        <div style={{marginTop: 26, fontSize: 11, letterSpacing: 1.5, color: '#5F7391', fontWeight: 700}}>RECENT</div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{marginTop: 10, height: 52, borderRadius: 8, background: `linear-gradient(135deg, rgba(220,236,248,${0.1 + i * 0.03}), rgba(16,28,48,0.4))`}} />
        ))}
      </div>

      {/* prompt card */}
      <div
        style={{
          position: 'absolute',
          left: PROMPT_CARD.x,
          top: PROMPT_CARD.y,
          width: PROMPT_CARD.w,
          height: PROMPT_CARD.h,
          borderRadius: 18,
          background: 'linear-gradient(160deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))',
          border: '1px solid rgba(220,236,248,0.14)',
          boxShadow: p > typeStart && p < click + 4 ? `0 0 0 2px rgba(214,181,122,0.45), 0 0 30px rgba(214,181,122,0.15)` : undefined,
          padding: '18px 20px',
          opacity: uiIn,
          transform: `translateY(${(1 - uiIn) * 20}px)`,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, letterSpacing: 2, color: C.gold, fontWeight: 700, marginBottom: 10}}>
          <div style={{width: 6, height: 6, borderRadius: 3, background: C.gold}} /> PROMPT
        </div>
        <TypewriterPrompt t={typed} cps={cps} fontSize={15.2} lineHeight={1.6} />
        {/* digital scanning over the prompt once Generate is pressed */}
        {genP > 0 && genP < 1 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${(genP * 2.2 % 1) * 100}%`,
              height: 3,
              background: `linear-gradient(90deg, rgba(220,236,248,0), ${C.ice}, rgba(220,236,248,0))`,
              boxShadow: `0 0 18px 4px rgba(220,236,248,0.6)`,
            }}
          />
        )}
      </div>

      {/* settings row */}
      <div style={{position: 'absolute', left: PROMPT_CARD.x, top: 508, display: 'flex', gap: 8, opacity: uiIn}}>
        <Chip active>Text → Video</Chip>
        <Chip>9:16</Chip>
        <Chip>8 s</Chip>
        <Chip>1080p</Chip>
      </div>

      {/* Generate button */}
      <div
        style={{
          position: 'absolute',
          left: GEN_BTN.x,
          top: GEN_BTN.y,
          width: GEN_BTN.w,
          height: GEN_BTN.h,
          borderRadius: 14,
          background: GOLD_GRADIENT,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          color: C.navy,
          fontWeight: 800,
          fontSize: 17,
          transform: `scale(${press})`,
          boxShadow: `0 8px 30px rgba(214,181,122,${0.35 + 0.35 * btnGlow}), inset 0 1px 0 rgba(255,255,255,0.6)`,
          opacity: uiIn,
        }}
      >
        <span style={{fontSize: 18}}>✦</span> Generate
      </div>
      {/* click ripple */}
      {p >= click && p < click + 16 && (
        <div
          style={{
            position: 'absolute',
            left: GEN_BTN.x + GEN_BTN.w / 2 - 100,
            top: GEN_BTN.y + GEN_BTN.h / 2 - 100,
            width: 200,
            height: 200,
            borderRadius: 100,
            border: `3px solid ${C.goldLight}`,
            transform: `scale(${0.2 + ((p - click) / 16) * 1.4})`,
            opacity: 1 - (p - click) / 16,
          }}
        />
      )}

      {/* preview / generation panel */}
      <div
        style={{
          position: 'absolute',
          left: PREVIEW.x,
          top: PREVIEW.y,
          width: PREVIEW.w,
          height: PREVIEW.h,
          borderRadius: 16,
          overflow: 'hidden',
          border: genP > 0 ? `1.5px solid rgba(214,181,122,0.7)` : '1.5px dashed rgba(220,236,248,0.25)',
          background: 'rgba(255,255,255,0.03)',
          opacity: uiIn,
        }}
      >
        <GenerationPreview p={p} click={click} genEnd={genEnd} />
      </div>
      <div style={{position: 'absolute', left: PREVIEW.x, top: PREVIEW.y + PREVIEW.h + 22, width: PREVIEW.w, textAlign: 'center', fontSize: 13, fontWeight: 600, color: '#8FA3BF', opacity: uiIn}}>
        {genP <= 0 ? 'Preview · 9:16' : genP < 1 ? `Generating… ${Math.round(genP * 100)}%` : 'Ready ✓'}
      </div>
    </div>
  );
};
