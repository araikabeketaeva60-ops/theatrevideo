import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {PROMPT} from '../timeline';
import {C, F} from '../theme';
import {H, W, clamp, easeInOut, easeOutExpo, rnd, tw} from '../util';
import {FilmGrain, Flash, Vignette} from './CinematicTransitions';
import {FlowInterface, GEN_BTN, PREVIEW, PROMPT_CARD, UI_H, UI_W} from './FlowInterface';
import {HoloParticles, LightBurst, ParticleConverge} from './AIGenerationEffect';
import {SnowFall} from './SnowParticles';
import {KEYWORD_LABELS, KEY_RANGES, PROMPT_TEXT} from './TypewriterPrompt';

const LW = 1060;
const LH = UI_H + 60;
const BD = 700; // base depth
const CPS = PROMPT_TEXT.length / PROMPT.typeDur;

/* ---------------------------------------------------------------- laptop model */
const Keyboard: React.FC<{p: number; typing: boolean}> = ({p, typing}) => {
  const cols = 13;
  const rows = 5;
  const pressed = typing ? [Math.floor(rnd(p * 7) * cols * rows), Math.floor(rnd(p * 13 + 1) * cols * rows)] : [];
  const spacePressed = typing && rnd(p * 3) > 0.8;
  return (
    <div style={{position: 'absolute', left: 75, top: 56, width: 910, height: 380}}>
      {new Array(rows * cols).fill(0).map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const on = pressed.includes(i);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: c * 70,
              top: r * 64,
              width: 62,
              height: 56,
              borderRadius: 9,
              background: on ? '#0a0f18' : 'linear-gradient(180deg, #1d2536, #121927)',
              boxShadow: on
                ? `inset 0 2px 4px rgba(0,0,0,0.8), 0 0 14px rgba(214,181,122,0.6)`
                : 'inset 0 1px 0 rgba(255,255,255,0.08), 0 2px 0 #06090f',
              border: on ? `1px solid ${C.gold}` : '1px solid rgba(255,255,255,0.03)',
            }}
          />
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: 3 * 70,
          top: 5 * 64,
          width: 6 * 70 - 8,
          height: 56,
          borderRadius: 9,
          background: spacePressed ? '#0a0f18' : 'linear-gradient(180deg, #1d2536, #121927)',
          boxShadow: spacePressed ? `0 0 14px rgba(214,181,122,0.6)` : '0 2px 0 #06090f',
        }}
      />
    </div>
  );
};

const LaptopModel: React.FC<{p: number; lid: number; screenOn: number; showBase: number}> = ({p, lid, screenOn, showBase}) => {
  const typing = p > PROMPT.typeStart && p < PROMPT.typeStart + PROMPT.typeDur;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transformStyle: 'preserve-3d'}}>
      {/* floor reflection + shadow */}
      <div
        style={{
          position: 'absolute',
          left: -1400,
          top: 26,
          width: 2800,
          height: 2400,
          transformOrigin: '50% 0',
          transform: 'rotateX(90deg) translateY(-900px)',
          background:
            'radial-gradient(ellipse 30% 22% at 50% 42%, rgba(0,0,0,0.75), rgba(0,0,0,0) 70%), radial-gradient(ellipse 50% 40% at 50% 40%, rgba(214,181,122,0.10), rgba(0,0,0,0) 70%), linear-gradient(rgba(220,236,248,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(220,236,248,0.06) 2px, transparent 2px)',
          backgroundSize: '100% 100%, 100% 100%, 120px 120px, 120px 120px',
          opacity: showBase,
        }}
      />
      {/* base (keyboard deck) */}
      <div
        style={{
          position: 'absolute',
          left: -LW / 2,
          top: 0,
          width: LW,
          height: BD,
          transformOrigin: '50% 0',
          transform: 'rotateX(90deg)',
          borderRadius: '0 0 30px 30px',
          background: 'linear-gradient(180deg, #2b3446 0%, #1b2231 60%, #151b27 100%)',
          boxShadow: 'inset 0 0 0 2px rgba(214,181,122,0.25)',
          opacity: showBase,
        }}
      >
        <Keyboard p={p} typing={typing} />
        <div style={{position: 'absolute', left: LW / 2 - 200, top: 470, width: 400, height: 190, borderRadius: 16, background: 'linear-gradient(180deg, #232c3d, #1a2130)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)'}} />
      </div>
      {/* base front edge */}
      <div
        style={{
          position: 'absolute',
          left: -LW / 2,
          top: 0,
          width: LW,
          height: 24,
          transform: `translateZ(${BD}px)`,
          borderRadius: '0 0 18px 18px',
          background: 'linear-gradient(180deg, #49556d, #1a2130)',
          boxShadow: `0 2px 0 ${C.gold}55`,
          opacity: showBase,
        }}
      />
      {/* lid */}
      <div
        style={{
          position: 'absolute',
          left: -LW / 2,
          top: -LH,
          width: LW,
          height: LH,
          transformOrigin: '50% 100%',
          transform: `rotateX(${lid}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 26,
            background: '#05070c',
            boxShadow: `inset 0 0 0 2px #2a3242, 0 0 0 2px rgba(214,181,122,0.35), 0 0 80px rgba(220,236,248,${0.12 * screenOn})`,
            backfaceVisibility: 'hidden',
          }}
        >
          <div style={{position: 'absolute', left: LW / 2 - 4, top: 12, width: 8, height: 8, borderRadius: 4, background: '#1c2433'}} />
          <div style={{position: 'absolute', left: 30, top: 30, width: UI_W, height: UI_H, overflow: 'hidden', borderRadius: 6, background: '#000'}}>
            <div style={{position: 'absolute', inset: 0, opacity: screenOn}}>
              <FlowInterface p={p} typeStart={PROMPT.typeStart} cps={CPS} click={PROMPT.click} genEnd={PROMPT.genEnd} />
              <Cursor p={p} />
            </div>
            {/* glass reflection */}
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 35%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.05) 100%)'}} />
          </div>
        </div>
        {/* lid back */}
        <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: 'linear-gradient(135deg, #3a4559, #1a2130)', transform: 'rotateY(180deg)', backfaceVisibility: 'hidden'}} />
      </div>
    </div>
  );
};

/** mouse pointer inside the UI moving to the Generate button */
const Cursor: React.FC<{p: number}> = ({p}) => {
  const s = PROMPT.click - 18;
  if (p < s || p > PROMPT.click + 20) return null;
  const k = tw(p, s, PROMPT.click - 2, 0, 1, easeInOut);
  const x = interpolate(k, [0, 1], [430, GEN_BTN.x + GEN_BTN.w * 0.62]);
  const y = interpolate(k, [0, 1], [380, GEN_BTN.y + GEN_BTN.h * 0.6]);
  const press = p >= PROMPT.click && p < PROMPT.click + 5 ? 0.85 : 1;
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" style={{position: 'absolute', left: x, top: y, transform: `scale(${press})`, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.6))'}}>
      <path d="M3 2 L3 19 L8 14.5 L11.5 22 L14.5 20.7 L11 13.5 L18 13.5 Z" fill="#fff" stroke="#0b1220" strokeWidth="1.2" />
    </svg>
  );
};

/* ---------------------------------------------------------------- scene */
const uiToWorld = (ux: number, uy: number) => ({x: ux + 30 - LW / 2, y: uy + 30 - LH});

export const PromptScene: React.FC = () => {
  const p = useCurrentFrame();
  const {fps} = useVideoConfig();

  const lid = tw(p, 0, 22, -62, 10, easeOutExpo);
  const screenOn = tw(p, 8, 16, 0, 1);

  // camera targets in UI coordinates
  const cardC = {x: PROMPT_CARD.x + PROMPT_CARD.w / 2, y: PROMPT_CARD.y + PROMPT_CARD.h / 2 + 30};
  const prevC = {x: PREVIEW.x + PREVIEW.w / 2, y: PREVIEW.y + PREVIEW.h / 2};
  const k1 = tw(p, 10, PROMPT.typeStart + 50, 0, 1, easeInOut); // overview → prompt card
  const k2 = tw(p, PROMPT.click - 10, PROMPT.click + 18, 0, 1, easeInOut); // → preview
  const dive = tw(p, PROMPT.portal, 186, 0, 1, (t) => t * t * t);
  const overview = {x: UI_W / 2, y: UI_H / 2 + 260};
  const tx = interpolate(k2, [0, 1], [interpolate(k1, [0, 1], [overview.x, cardC.x]), prevC.x]);
  const ty = interpolate(k2, [0, 1], [interpolate(k1, [0, 1], [overview.y, cardC.y]), prevC.y]);
  const wp = uiToWorld(tx, ty);
  const zoomBase = interpolate(k1, [0, 1], [tw(p, 0, 20, 0.5, 0.66, easeOutExpo), 1.32]) + tw(p, PROMPT.typeStart + 50, PROMPT.click, 0, 0.12);
  const zoom = interpolate(k2, [0, 1], [zoomBase, 1.72]) * Math.pow(9, dive) + tw(p, PROMPT.genEnd - 20, PROMPT.portal, 0, 0.15);
  const yaw = interpolate(k1, [0, 1], [tw(p, 0, 22, 26, 12, easeOutExpo), 3]) * (1 - k2) + k2 * -4 * (1 - dive);
  const tilt = interpolate(k1, [0, 1], [-14, -4]) * (1 - dive);
  const lidFlat = lid * (1 - k2) + k2 * 0; // straighten lid as camera faces the preview
  const rise = tw(p, 0, 22, 260, 0, easeOutExpo);
  const anchorY = 1110;

  // light burst point on screen = preview centre once camera is there; approximated at anchor
  const burstX = W / 2;
  const burstY = anchorY;

  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 60% at 50% 45%, #1B2D4D 0%, ${C.navy} 45%, ${C.navyDeep} 100%)`, overflow: 'hidden'}}>
      <HoloParticles count={50} opacity={0.6} />
      <AbsoluteFill style={{perspective: 2200, perspectiveOrigin: `50% ${anchorY}px`}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            transformStyle: 'preserve-3d',
            transformOrigin: '0 0',
            transform: `translate(${W / 2}px, ${anchorY + rise}px) scale(${zoom}) rotateX(${tilt}deg) rotateY(${yaw}deg) translate(${-wp.x}px, ${-wp.y}px)`,
          }}
        >
          <LaptopModel p={p} lid={lidFlat} screenOn={screenOn} showBase={1 - tw(p, PROMPT.portal - 4, PROMPT.portal + 4, 0, 1)} />
        </div>
      </AbsoluteFill>

      {/* incoming golden letters from the book */}
      <ParticleConverge start={0} dur={22} tx={W / 2} ty={anchorY - 200} count={110} />

      {/* caption: Өлеңнің бейнесі → промпт */}
      <Caption p={p} />

      {/* floating holographic keyword chips */}
      <KeywordChips p={p} />

      <LightBurst at={PROMPT.click + 1} x={burstX} y={burstY} dur={24} />
      <Flash at={PROMPT.click + 1} dur={12} color={C.ice} peak={0.45} y={`${(burstY / H) * 100}%`} />
      <HoloParticles count={40} opacity={tw(p, PROMPT.click, PROMPT.click + 10, 0, 1) * (1 - dive)} area={[150, 500, 780, 1000]} />
      {/* portal: snow pouring out of the screen as we dive in */}
      <SnowFall count={90} seed={12} speed={2.2} wind={3} opacity={tw(p, PROMPT.portal - 6, PROMPT.portal + 8, 0, 1)} streak={2} />
      <Flash at={0} dur={9} color={C.gold} peak={0.7} y="45%" />
      <Flash at={184} dur={8} color={C.ice} peak={0.8} />
      <Vignette strength={0.55} />
      <FilmGrain opacity={0.06} />
    </AbsoluteFill>
  );

  function Caption({p}: {p: number}) {
    const s = spring({frame: p - 12, fps, config: {damping: 14, stiffness: 140}});
    const out = tw(p, PROMPT.click - 6, PROMPT.click + 4, 0, 1);
    return (
      <AbsoluteFill style={{top: 250, height: 140, alignItems: 'center'}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            padding: '20px 40px',
            borderRadius: 999,
            background: 'linear-gradient(135deg, rgba(16,28,48,0.85), rgba(16,28,48,0.6))',
            border: `1.5px solid rgba(214,181,122,0.6)`,
            boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(214,181,122,0.15)',
            transform: `scale(${0.6 + 0.4 * s}) translateY(${(1 - s) * -40}px)`,
            opacity: s * (1 - out),
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 50,
            color: '#fff',
          }}
        >
          <span>Өлеңнің бейнесі</span>
          <svg width="64" height="30" viewBox="0 0 64 30">
            <defs>
              <linearGradient id="ar" x1="0" x2="1">
                <stop offset="0" stopColor="#F1DDAE" />
                <stop offset="1" stopColor="#D6B57A" />
              </linearGradient>
            </defs>
            <path d="M2 15 H54 M42 4 L58 15 L42 26" stroke="url(#ar)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <span style={{color: C.gold}}>промпт</span>
        </div>
      </AbsoluteFill>
    );
  }

  function KeywordChips({p}: {p: number}) {
    const pos = [
      {x: 90, y: 410, r: -5},
      {x: 540, y: 425, r: 4},
      {x: 250, y: 530, r: -2},
      {x: 640, y: 540, r: 4},
      {x: 100, y: 1460, r: -3},
    ];
    const out = tw(p, PROMPT.click + 4, PROMPT.click + 16, 0, 1);
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        {KEY_RANGES.map(([, e], i) => {
          const at = PROMPT.typeStart + e / CPS;
          const s = spring({frame: p - at, fps, config: {damping: 11, stiffness: 160, mass: 0.6}});
          if (p < at) return null;
          const bob = Math.sin((p - at) * 0.12 + i) * 8;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: pos[i].x,
                top: pos[i].y + bob - out * 120,
                transform: `perspective(800px) rotateX(${(1 - s) * 70}deg) rotateZ(${pos[i].r * s}deg) scale(${0.4 + 0.6 * s})`,
                opacity: clamp(s * 1.4) * (1 - out),
                padding: '18px 30px',
                borderRadius: 20,
                background: 'linear-gradient(135deg, rgba(214,181,122,0.30), rgba(16,28,48,0.75))',
                border: `2px solid ${C.gold}`,
                boxShadow: `0 0 30px rgba(214,181,122,0.45), 0 18px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.3)`,
                fontFamily: F.sans,
                fontWeight: 800,
                fontSize: 46,
                color: C.goldLight,
                textShadow: '0 0 18px rgba(214,181,122,0.8)',
                whiteSpace: 'nowrap',
              }}
            >
              {KEYWORD_LABELS[i]}
            </div>
          );
        })}
      </AbsoluteFill>
    );
  }
};
