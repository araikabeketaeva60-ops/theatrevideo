import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {H, W, clamp, rnd} from '../util';

/** The preview tile inside the UI: idle placeholder → AI loading → image resolving from noise */
export const GenerationPreview: React.FC<{p: number; click: number; genEnd: number}> = ({p, click, genEnd}) => {
  const g = clamp((p - click - 2) / (genEnd - click - 2));
  if (p < click + 2) {
    return (
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="rgba(220,236,248,0.35)" strokeWidth="1.4">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M10 9.5 L15 12 L10 14.5 Z" fill="rgba(220,236,248,0.35)" />
        </svg>
      </div>
    );
  }
  const ring = (p - click) * 14;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* diffusion noise */}
      <div
        style={{
          position: 'absolute',
          inset: -20,
          backgroundImage: `url(${staticFile('tex/grain.png')})`,
          backgroundSize: '160px 160px',
          backgroundPosition: `${Math.floor(rnd(p) * 160)}px ${Math.floor(rnd(p + 9) * 160)}px`,
          filter: 'contrast(2) brightness(1.4)',
          opacity: 1 - g * 0.9,
          backgroundColor: '#2a3d5c',
        }}
      />
      <Img
        src={staticFile('veo_first.jpg')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.15 + 0.85 * g,
          filter: `blur(${(1 - g) * 22}px) saturate(${0.4 + 0.6 * g})`,
          transform: `scale(${1.15 - 0.15 * g})`,
        }}
      />
      {/* pixel reveal grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'linear-gradient(rgba(220,236,248,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(220,236,248,0.12) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
          opacity: (1 - g) * 0.9,
        }}
      />
      {/* scan line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: `${((p - click) * 4.5) % 110 - 5}%`,
          height: 30,
          background: 'linear-gradient(180deg, rgba(220,236,248,0), rgba(220,236,248,0.55), rgba(220,236,248,0))',
          opacity: 1 - g,
        }}
      />
      {/* loader ring */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 86,
          height: 86,
          marginLeft: -43,
          marginTop: -43,
          borderRadius: 43,
          background: `conic-gradient(from ${ring}deg, rgba(214,181,122,0) 0deg, ${C.gold} 200deg, ${C.ice} 300deg, rgba(214,181,122,0) 360deg)`,
          WebkitMaskImage: 'radial-gradient(circle, transparent 34px, #000 35px)',
          maskImage: 'radial-gradient(circle, transparent 34px, #000 35px)',
          opacity: clamp((1 - g) * 3),
          filter: `drop-shadow(0 0 8px ${C.gold})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '50%',
          marginTop: -10,
          textAlign: 'center',
          color: '#fff',
          fontWeight: 800,
          fontSize: 17,
          opacity: clamp((1 - g) * 3),
          fontFamily: 'Montserrat',
        }}
      >
        {Math.round(g * 100)}%
      </div>
    </div>
  );
};

/** Golden/icy light burst + rays emitted from a screen point */
export const LightBurst: React.FC<{at: number; x: number; y: number; dur?: number}> = ({at, x, y, dur = 22}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > dur) return null;
  const k = t / dur;
  const o = Math.pow(1 - k, 1.5);
  const r = 200 + k * 1400;
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: x - r,
          top: y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(255,255,255,${o}) 0%, rgba(241,221,174,${o * 0.9}) 18%, rgba(220,236,248,${o * 0.6}) 38%, rgba(16,28,48,0) 70%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `repeating-conic-gradient(from ${t * 2}deg at ${x}px ${y}px, rgba(241,221,174,${0.5 * o}) 0deg, rgba(0,0,0,0) 3deg, rgba(0,0,0,0) 9deg, rgba(220,236,248,${0.4 * o}) 12deg, rgba(0,0,0,0) 15deg, rgba(0,0,0,0) 22deg)`,
          WebkitMaskImage: `radial-gradient(circle at ${x}px ${y}px, #000 0%, transparent ${30 + k * 50}%)`,
          maskImage: `radial-gradient(circle at ${x}px ${y}px, #000 0%, transparent ${30 + k * 50}%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x - r * 0.6,
          top: y - r * 0.6,
          width: r * 1.2,
          height: r * 1.2,
          borderRadius: '50%',
          border: `${4 * o + 1}px solid rgba(220,236,248,${o})`,
          boxShadow: `0 0 40px rgba(220,236,248,${o}), inset 0 0 40px rgba(214,181,122,${o})`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Rising holographic particles (small squares / dots, ice + gold) */
export const HoloParticles: React.FC<{count?: number; opacity?: number; area?: [number, number, number, number]}> = ({
  count = 60,
  opacity = 1,
  area = [0, 0, W, H],
}) => {
  const f = useCurrentFrame();
  const parts = useMemo(() => new Array(count).fill(0).map((_, i) => ({x: rnd(i * 3 + 1), y: rnd(i * 5 + 2), s: rnd(i * 7 + 3), g: rnd(i * 11) > 0.6})), [count]);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      {parts.map((p, i) => {
        const y = area[1] + (((p.y * area[3] - f * (1 + p.s * 3)) % area[3]) + area[3]) % area[3];
        const x = area[0] + p.x * area[2] + Math.sin(f * 0.05 + i) * 12;
        const s = 3 + p.s * 6;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.12 + i));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: p.s > 0.5 ? 2 : s,
              background: p.g ? C.gold : C.ice,
              boxShadow: `0 0 ${s * 2.5}px ${p.g ? C.gold : C.ice}`,
              opacity: tw * 0.8,
              transform: `rotate(${f * 3 + i * 20}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Golden particles that stream in and converge onto a point (book letters → laptop) */
export const ParticleConverge: React.FC<{start: number; dur: number; tx: number; ty: number; count?: number}> = ({start, dur, tx, ty, count = 120}) => {
  const f = useCurrentFrame();
  const t = (f - start) / dur;
  if (t < 0 || t > 1) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(count).fill(0).map((_, i) => {
        const d = rnd(i * 13 + 5) * 0.35;
        const k = clamp((t - d) / (1 - d));
        if (k <= 0 || k >= 1) return null;
        const e = k * k * (3 - 2 * k);
        const sx = rnd(i * 7) * W * 1.4 - W * 0.2;
        const sy = -150 + rnd(i * 3) * 900;
        const cx = sx + (tx - sx) * e + Math.sin(k * 6 + i) * 60 * (1 - e);
        const cy = sy + (ty - sy) * e;
        const s = 3 + rnd(i) * 7;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: cx,
              top: cy,
              width: s,
              height: s,
              borderRadius: s,
              background: C.goldLight,
              boxShadow: `0 0 ${s * 3}px ${C.gold}`,
              opacity: Math.sin(k * Math.PI),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
