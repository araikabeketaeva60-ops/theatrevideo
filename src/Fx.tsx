import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Easing, interpolate, random, staticFile, useCurrentFrame, Img} from 'remotion';

export const C = {gold: '#D6B57A', ivory: '#F5E8D5', burgundy: '#722F37', brown: '#8B5E3C', amber: '#E9B872'};
export const ramp = (f: number, i: number[], o: number[], e = Easing.inOut(Easing.sin)) =>
  interpolate(f, i, o, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

/** Шырша шамдарын еске түсіретін жұмсақ боке: үстіңгі және астыңғы жиекке жиналады. */
export const Bokeh: React.FC<{opacity: number; seed: string; count?: number; full?: boolean}> = ({opacity, seed, count = 34, full}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!;
    c.clearRect(0, 0, 540, 960);
    if (opacity <= 0) return;
    c.globalCompositeOperation = 'lighter';
    const cols = ['233,184,114', '245,222,185', '214,181,122', '226,140,92', '190,84,84'];
    for (let i = 0; i < count; i++) {
      const r = (k: string) => random(seed + k + i);
      const edge = Math.pow(r('e'), 1.9) * 0.36;
      const y0 = full ? r('y') : r('s') < 0.3 ? edge * 0.55 : 1 - edge;
      const x = (r('x') * 1.1 - 0.05) * 540 + Math.sin(f / 70 + r('p') * 7) * 9;
      const y = y0 * 960 - f * 0.05 * (0.5 + r('v')) + Math.cos(f / 90 + r('q') * 7) * 6;
      const R = 9 + Math.pow(r('r'), 2) * 38;
      const tw = 0.62 + 0.38 * Math.sin(f / (16 + r('t') * 26) + r('u') * 7);
      const a = (0.1 + 0.26 * r('a')) * tw;
      const col = cols[Math.floor(r('c') * cols.length)];
      const g = c.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, `rgba(${col},${a * 0.72})`);
      g.addColorStop(0.72, `rgba(${col},${a * 0.8})`);
      g.addColorStop(0.88, `rgba(${col},${a})`);
      g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
    }
  });
  return <canvas ref={ref} width={540} height={960} style={{position: 'absolute', width: 1080, height: 1920, opacity, mixBlendMode: 'screen'}} />;
};

/** Алтын шаң бөлшектері */
export const Dust: React.FC<{opacity: number}> = ({opacity}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!;
    c.clearRect(0, 0, 1080, 1920);
    if (opacity <= 0) return;
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) {
      const r = (k: string) => random('d' + k + i);
      const z = 0.4 + r('z');
      const x = (((r('x') * 1200 + f * 0.35 * z + Math.sin(f / 60 + r('p') * 7) * 26) % 1200) + 1200) % 1200 - 60;
      const y = (((r('y') * 2040 - f * 0.75 * z) % 2040) + 2040) % 2040 - 60;
      const R = 2 + 5 * z * r('r');
      const a = (0.25 + 0.55 * r('a')) * (0.5 + 0.5 * Math.sin(f / (12 + 20 * r('t')) + r('u') * 7));
      const g = c.createRadialGradient(x, y, 0, x, y, R * 2.4);
      g.addColorStop(0, `rgba(255,232,190,${a})`); g.addColorStop(0.35, `rgba(233,184,114,${a * 0.45})`); g.addColorStop(1, 'rgba(233,184,114,0)');
      c.fillStyle = g; c.fillRect(x - R * 2.4, y - R * 2.4, R * 4.8, R * 4.8);
    }
  });
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', opacity, mixBlendMode: 'screen'}} />;
};

/** Light leak: p 0→1 */
export const Leak: React.FC<{p: number; strength?: number}> = ({p, strength = 0.75}) => {
  if (p <= 0 || p >= 1) return null;
  const x = -40 + p * 170;
  return (
    <AbsoluteFill style={{
      mixBlendMode: 'screen', opacity: Math.sin(p * Math.PI) * strength,
      background: `radial-gradient(60% 75% at ${x}% 34%, rgba(255,214,150,.95), rgba(233,150,84,.5) 45%, rgba(114,47,55,.18) 72%, transparent 100%)`,
    }} />
  );
};

/** Алтын жарық сызығы */
export const Sweep: React.FC<{p: number; strength?: number}> = ({p, strength = 0.34}) =>
  p <= 0 || p >= 1 ? null : (
    <AbsoluteFill style={{
      mixBlendMode: 'soft-light', opacity: Math.sin(p * Math.PI) * strength * 2,
      background: `linear-gradient(112deg, transparent ${-30 + p * 130}%, rgba(255,226,170,.95) ${-10 + p * 130}%, transparent ${12 + p * 130}%)`,
    }} />
  );

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.floor(f / 1) % 8;
  return <Img src={staticFile(`stills/grain${i}.png`)} style={{position: 'absolute', width: 1080, height: 1920, opacity: 0.085, mixBlendMode: 'overlay'}} />;
};

type Line = {t: string; size?: number};
/** Blur-reveal мәтін: сөзбе-сөз ашылады */
export const Title: React.FC<{lines: Line[]; from: number; to: number; y: number; size?: number; italic?: boolean; step?: number; color?: string; weight?: number}> =
  ({lines, from, to, y, size = 74, italic = true, step = 4, color = '#FBF1E1', weight = 600}) => {
    const f = useCurrentFrame();
    if (f < from || f > to) return null;
    const out = ramp(f, [to - 14, to], [1, 0]);
    let n = 0;
    return (
      <div style={{position: 'absolute', left: 80, width: 920, top: y, transform: 'translateY(-50%)', textAlign: 'center', opacity: out,
        filter: out < 1 ? `blur(${(1 - out) * 6}px)` : undefined,
        fontFamily: 'Cormorant', fontStyle: italic ? 'italic' : 'normal', fontWeight: weight, color, fontVariantNumeric: 'lining-nums',
        textShadow: '0 2px 6px rgba(28,12,10,.6), 0 0 34px rgba(28,12,10,.75)'}}>
        {lines.map((l, li) => (
          <div key={li} style={{fontSize: l.size ?? size, lineHeight: 1.2, whiteSpace: 'nowrap'}}>
            {l.t.split(' ').map((w, wi, arr) => {
              const p = ramp(f, [from + n * step, from + n * step + 20], [0, 1], Easing.out(Easing.cubic)); n++;
              return <span key={wi} style={{display: 'inline-block', opacity: p, filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined, transform: `translateY(${(1 - p) * 12}px)`, marginRight: wi < arr.length - 1 ? '0.25em' : 0}}>{w}</span>;
            })}
          </div>
        ))}
      </div>
    );
  };
