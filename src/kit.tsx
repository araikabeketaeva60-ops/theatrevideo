import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, random, spring, staticFile, useCurrentFrame, continueRender, delayRender} from 'remotion';
import meta from './meta.json';
export const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ip = (f: number, a: number[], b: number[], e?: (x: number) => number) => interpolate(f, a, b, {...cl, easing: e});
export const io = Easing.inOut(Easing.cubic), oc = Easing.out(Easing.cubic);
export const sp = (f: number, d = 11) => spring({frame: f, fps: 30, config: {damping: d, stiffness: 120}});
if (typeof document !== 'undefined') {
  for (const [n, u] of [['Lob', 'Lobster.ttf'], ['Kur', 'Kurale.ttf']]) {
    const h = delayRender('font ' + n); const f = new FontFace(n, `url(${staticFile('fonts/' + u)})`);
    f.load().then(() => { document.fonts.add(f); continueRender(h); });
  }
}
const M = meta as Record<string, {n: number; w: number; h: number; foot: number; top: number}>;
/** Кейіпкер: t — цикл саны, x/y — аяқ нүктесі, h — сурет биіктігі */
export const Ch: React.FC<{c: string; t: number; x: number; y: number; h: number; flip?: boolean; o?: number; sh?: number; s?: number; r?: number; glow?: number}> = ({c, t, x, y, h, flip, o = 1, sh = .38, s = 1, r = 0, glow = 0}) => {
  const m = M[c]; if (!m || o <= 0 || s <= 0.01) return null;
  const k = Math.floor((((t % 1) + 1) % 1) * m.n) % m.n; const w = h * m.w / m.h;
  return <div style={{position: 'absolute', left: x - w / 2, top: y - h * m.foot, width: w, height: h, opacity: o, transform: `scale(${s}) rotate(${r}deg)`, transformOrigin: `50% ${m.foot * 100}%`}}>
    {sh > 0 && <div style={{position: 'absolute', left: '20%', width: '60%', top: `${m.foot * 100 - 3.2}%`, height: '6%', borderRadius: '50%', background: `radial-gradient(closest-side, rgba(20,20,60,${sh}), rgba(20,20,60,0))`}}/>}
    <Img src={staticFile(`ch/${c}/${String(k).padStart(3, '0')}.webp`)} style={{position: 'absolute', width: '100%', height: '100%', transform: flip ? 'scaleX(-1)' : undefined, filter: glow ? `drop-shadow(0 0 ${glow}px rgba(255,214,120,.9))` : undefined}}/>
  </div>;
};
/** Сиқырлы шаңнан пайда болу / шаңға айналу */
export const Magic: React.FC<{c: string; f: number; a: number; b: number; period?: number; x: number; y: number; h: number; flip?: boolean; sh?: number}> = ({c, f, a, b, period = 45, x, y, h, flip, sh}) => {
  if (f < a - 4 || f > b + 34) return null;
  const s = sp(f - a) * ip(f, [b, b + 12], [1, .55]), o = ip(f, [a, a + 8], [0, 1]) * ip(f, [b, b + 12], [1, 0]);
  return <><Ch c={c} t={f / period} x={x} y={y} h={h} flip={flip} o={o} s={s} sh={sh} glow={Math.max(0, 26 * (1 - Math.abs(f - a - 6) / 18), 26 * (1 - Math.abs(f - b - 4) / 14))}/>
    <Burst f={f - a} x={x} y={y - h * .4} n={46} R={h * .55}/><Burst f={f - b} x={x} y={y - h * .4} n={60} R={h * .62} up/></>;
};
type D = (g: CanvasRenderingContext2D, f: number) => void;
export const Cv: React.FC<{draw: D; f?: number; blend?: string; style?: React.CSSProperties; w?: number; h?: number}> = ({draw, f, blend, style, w = 1920, h = 1080}) => {
  const r = useRef<HTMLCanvasElement>(null); const cf = useCurrentFrame(); const F = f ?? cf;
  useLayoutEffect(() => { const g = r.current!.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); draw(g, F); });
  return <canvas ref={r} width={w} height={h} style={{position: 'absolute', left: 0, top: 0, mixBlendMode: blend as any, pointerEvents: 'none', ...style}}/>;
};
const R = (s: string | number) => random(s);
export const star = (g: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, c = '255,226,150') => {
  if (a <= 0 || r <= 0) return; g.fillStyle = `rgba(${c},${a * .35})`; g.beginPath(); g.arc(x, y, r * .75, 0, 7); g.fill();
  g.fillStyle = `rgba(255,250,228,${a})`; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * .16 : r * 1.5; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.fill();
};
export const flake = (g: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, a: number) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = `rgba(240,248,255,${a})`; g.lineWidth = r * .1; g.lineCap = 'round';
  for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(r, 0); for (const q of [.45, .72]) { g.moveTo(r * q, 0); g.lineTo(r * (q + .2), r * .2); g.moveTo(r * q, 0); g.lineTo(r * (q + .2), -r * .2); } g.stroke(); } g.restore();
};
/** Қар: үш тереңдік қабаты, параллакс */
export const Snow: React.FC<{n?: number; big?: number; a?: number; wind?: number; seed?: string; wide?: boolean}> = ({wide, n = 130, big = 5, a = .8, wind = .6, seed = 's'}) => <Cv draw={(g, f) => {
  for (let i = 0; i < n; i++) { const d = R(seed + i), z = .35 + d * d * 1.5, r = 1.1 + z * 2.1; const y = ((R(seed + 'y' + i) * 1140 + f * z * 2.5) % 1140) - 30, x = ((R(seed + 'x' + i) * 2000 + f * wind * z + Math.sin(f / 38 + i) * 16 * z) % 2000 + 2000) % 2000 - 40; g.fillStyle = `rgba(245,250,255,${a * (.35 + d * .55)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (let i = 0; i < big; i++) { const y = ((R(seed + 'by' + i) * 1300 + f * (1.7 + R(i) * 1.3)) % 1300) - 100, u = R(seed + 'bx' + i), x = (wide ? u * 1920 : i % 2 ? 30 + u * 330 : 1560 + u * 330) + Math.sin(f / 50 + i * 2) * 30; flake(g, x, y, 15 + R('r' + i) * 20, f / 70 + i, a * .6); }
}}/>;
/** Алтын шаң */
export const Dust: React.FC<{n?: number; a?: number; seed?: string}> = ({n = 46, a = .8, seed = 'd'}) => <Cv draw={(g, f) => {
  for (let i = 0; i < n; i++) { const v = .4 + R(seed + 'v' + i), y = 1100 - ((R(seed + i) * 1150 + f * v) % 1150), x = R(seed + 'x' + i) * 1920 + Math.sin(f / 45 + i * 1.7) * 40, tw = .5 + .5 * Math.sin(f / (6 + R(i) * 9) + i); star(g, x, y, 2.5 + 6 * R(seed + 'r' + i) * tw, a * tw); }
}}/>;
export const Burst: React.FC<{f: number; x: number; y: number; n?: number; R?: number; up?: boolean}> = ({f, x, y, n = 60, R: rad = 300, up}) => {
  if (f < 0 || f > 36) return null; const z = Math.ceil(rad * 2.6);
  return <Cv f={f} w={z} h={z} style={{left: x - z / 2, top: y - z / 2}} draw={(g) => { const t = f / 36, e = 1 - Math.pow(1 - t, 3); for (let i = 0; i < n; i++) { const a = R('ba' + i) * 6.283, d = rad * (.25 + .95 * R('bd' + i)) * e; star(g, z / 2 + Math.cos(a) * d, z / 2 + Math.sin(a) * d + (up ? -90 * e : 60 * t * t), (3 + 9 * R('br' + i)) * (1 - t * .7), (1 - t) * 1.1); } }}/>;
};
export const Confetti: React.FC<{f: number}> = ({f}) => <Cv f={f} draw={(g) => { const C = ['#ffd76a', '#f5b73a', '#fff1c0', '#e98f2c', '#fff']; for (let i = 0; i < 210; i++) { const st = R('ct' + i) * 90, t = f - st; if (t < 0) continue; const y = -40 + ((t * (3 + 3.4 * R('cv' + i)))) % 1180, x = R('cx' + i) * 1920 + Math.sin(t / 18 + i) * 34, w = 7 + 9 * R('cw' + i); g.save(); g.translate(x, y); g.rotate(t / 14 + i); g.scale(1, Math.cos(t / 6 + i)); g.fillStyle = C[i % 5]; g.fillRect(-w / 2, -w * .3, w, w * .6); g.restore(); } }}/>;
/** Жаңа жылдық шамдар */
export const Lights: React.FC<{y?: number; o?: number}> = ({y = 0, o = 1}) => <Cv style={{opacity: o}} h={200} draw={(g, f) => { const C = ['255,196,84', '255,92,92', '96,200,255', '140,236,140', '232,130,255']; const p = (x: number) => y + 22 + 46 * Math.abs(Math.sin(x / 1920 * Math.PI * 5)); g.strokeStyle = 'rgba(24,60,50,.9)'; g.lineWidth = 4; g.beginPath(); for (let x = -10; x < 1940; x += 12) g.lineTo(x, p(x)); g.stroke();
  for (let i = 0; i < 33; i++) { const x = i * 60 + 10, yy = p(x) + 12, c = C[i % 5], a = .45 + .55 * Math.pow(.5 + .5 * Math.sin(f / 9 + i * 2.1), 2); const gr = g.createRadialGradient(x, yy, 0, x, yy, 42); gr.addColorStop(0, `rgba(${c},${a * .75})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - 42, yy - 42, 84, 84); g.fillStyle = `rgba(${c},${.6 + .4 * a})`; g.beginPath(); g.ellipse(x, yy, 7, 10, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,255,255,${a * .8})`; g.beginPath(); g.arc(x - 2, yy - 3, 2.4, 0, 7); g.fill(); } }}/>;
export const Plate: React.FC<{p: 'A' | 'B' | 'C'; blur?: boolean; z0?: number; z1?: number; dur: number; dx?: number; tint?: string}> = ({p, blur = true, z0 = 1.06, z1 = 1.16, dur, dx = 30, tint}) => { const f = useCurrentFrame(); const k = f / dur;
  return <AbsoluteFill><Img src={staticFile(`sc/plate${p}${blur ? '_b' : ''}.jpg`)} style={{width: 1920, height: 1080, transform: `translateX(${dx * (k - .5)}px) scale(${z0 + (z1 - z0) * k})`}}/>{tint && <AbsoluteFill style={{background: tint}}/>}</AbsoluteFill>; };
/** Алдыңғы қардың төбешігі — тереңдік беретін қабат */
export const Drift: React.FC<{h?: number}> = ({h = 120}) => { const f = useCurrentFrame(); return <svg width={2000} height={h + 60} viewBox={`0 0 2000 ${h + 60}`} style={{position: 'absolute', left: -40 + Math.sin(f / 90) * 14, bottom: -10}}><defs><linearGradient id="dr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f8ff"/><stop offset="1" stopColor="#8fa4dc"/></linearGradient></defs><path d={`M0 ${h * .55} C 250 ${h * .1},460 ${h * .75},760 ${h * .5} S 1300 ${h * .7},1500 ${h * .38} S 1850 ${h * .2},2000 ${h * .5} V${h + 60} H0Z`} fill="url(#dr)"/></svg>; };
export const V: React.FC<{n: string; style?: React.CSSProperties; from?: number}> = ({n, style, from = 0}) => <OffthreadVideo muted src={staticFile(`v/${n}.mp4`)} trimBefore={from} style={{width: '100%', height: '100%', objectFit: 'cover', ...style}}/>;
/** Алтын арка — 3D камерамен тербеледі */
export const Arch: React.FC<{children: React.ReactNode; x: number; w: number; h: number; tilt?: number; round?: boolean}> = ({children, x, w, h, tilt = 1, round}) => { const f = useCurrentFrame(); const top = 1080 - h - 34, br = round ? '50%' : `${w / 2}px ${w / 2}px 26px 26px / ${w * .30}px ${w * .30}px 26px 26px`; const b = 15;
  return <div style={{position: 'absolute', left: x - w / 2, top, width: w, height: h, transform: `perspective(2200px) rotateY(${tilt * (2.6 * Math.sin(f / 70))}deg) rotateX(${.8 * Math.sin(f / 53)}deg)`}}>
    <div style={{position: 'absolute', inset: -b, borderRadius: br, background: `linear-gradient(${115 + 25 * Math.sin(f / 40)}deg,#8a5310,#ffe9a0 18%,#d6922a 34%,#fff3c4 50%,#c47f1d 66%,#ffe08a 82%,#8a5310)`, boxShadow: '0 0 60px rgba(255,200,100,.55), 0 26px 60px rgba(8,8,40,.6)'}}/>
    <div style={{position: 'absolute', inset: -4, borderRadius: br, background: '#7a1626'}}/>
    <div style={{position: 'absolute', inset: 0, borderRadius: br, overflow: 'hidden', background: '#223'}}>{children}<div style={{position: 'absolute', inset: 0, borderRadius: br, boxShadow: 'inset 0 0 50px rgba(20,10,40,.5)'}}/></div>
    <Cv w={w + 80} h={h + 80} style={{left: -40, top: -40}} draw={(g, F) => { const W = w / 2 + 8; for (let i = 0; i < 26; i++) { const q = i / 25; let px, py; if (round) { const a = q * 6.283; px = 40 + w / 2 + Math.cos(a) * W; py = 40 + h / 2 + Math.sin(a) * (h / 2 + 8); } else { const a = Math.PI + q * Math.PI; px = 40 + w / 2 + Math.cos(a) * W; py = 40 + w * .30 + Math.sin(a) * (w * .30 + 8); } const tw = .5 + .5 * Math.sin(F / 7 + i * 2.4); star(g, px, py, 4 + 7 * tw, .4 + .6 * tw); } }}/>
  </div>; };
/** Видеоны орманға жұмсақ «сіңіру» */
export const Melt: React.FC<{children: React.ReactNode; x?: number; w: number; h?: number; z0?: number; z1?: number; dur: number; oy?: number}> = ({children, x = 960, w, h = 1080, z0 = 1.02, z1 = 1.1, dur, oy = 40}) => { const f = useCurrentFrame(); const m = 'linear-gradient(90deg,transparent 0,#000 15%,#000 85%,transparent 100%)';
  return <div style={{position: 'absolute', left: x - w / 2, top: 0, width: w, height: h, overflow: 'hidden', WebkitMaskImage: m, maskImage: m}}><div style={{width: '100%', height: '100%', transform: `scale(${ip(f, [0, dur], [z0, z1])})`, transformOrigin: `50% ${oy}%`}}>{children}</div></div>; };
export const Vig: React.FC<{a?: number}> = ({a = .5}) => <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, rgba(255,214,150,.06) 0, transparent 45%, rgba(10,8,50,${a}) 100%)`}}/>;
export const Rays: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => { const f = useCurrentFrame(); if (o <= 0) return null; return <AbsoluteFill style={{opacity: o, mixBlendMode: 'screen', background: `repeating-conic-gradient(from ${f * .22}deg at ${x}px ${y}px, rgba(255,214,130,.34) 0deg, rgba(255,214,130,0) 7deg, rgba(255,214,130,0) 13deg, rgba(255,214,130,.34) 20deg)`, WebkitMaskImage: `radial-gradient(circle at ${x}px ${y}px,#000 0,transparent 1000px)`}}/>; };
/** Көлемді алтын мәтін (canvas: рендерде сенімді) */
export const Gold: React.FC<{f: number; text: string; y: number; size: number; out?: number; font?: string}> = ({f, text, y, size, out = 1e9, font = 'Lob'}) => { if (f < 0 || f > out + 16) return null;
  const H = Math.ceil(size * 2.2), top = y - Math.round(size * .4), ex = Math.max(3, Math.round(size / 17));
  return <Cv f={f} h={H} style={{top, opacity: ip(f, [out, out + 14], [1, 0]), transform: `scale(${1 + f * .0004}) translateY(${ip(f, [out, out + 14], [0, -24])}px)`}} draw={(g) => {
    g.font = `${size}px ${font}`; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; const W = text.split(' '), sp_ = size * .27, w = W.map((q) => g.measureText(q).width); const tot = w.reduce((a, b) => a + b, 0) + sp_ * (W.length - 1); let x = 960 - tot / 2; const base = H * .66;
    const sh = -300 + (f * 26) % 3000;
    W.forEach((q, i) => { const t = f - i * 5, s = sp(t, 13); const cx = x + w[i] / 2; x += w[i] + sp_; if (t <= 0) return; g.save(); g.globalAlpha = ip(t, [0, 7], [0, 1]); g.translate(cx, base + (1 - s) * 60); g.scale(.7 + .3 * s, .7 + .3 * s);
      g.save(); g.shadowColor = 'rgba(10,5,40,.8)'; g.shadowBlur = 24; g.shadowOffsetY = ex + 8; g.fillStyle = '#5c2d05'; g.fillText(q, 0, 0); g.shadowColor = 'rgba(255,190,80,.75)'; g.shadowBlur = 26 + 10 * Math.sin(f / 11); g.shadowOffsetY = 0; g.fillText(q, 0, 0); g.restore();
      for (let k = ex; k >= 1; k--) { g.fillStyle = k > ex * .6 ? '#5c2d05' : '#9a5a12'; g.fillText(q, 0, k); }
      const gr = g.createLinearGradient(0, -size * .78, 0, size * .22); gr.addColorStop(0, '#fff6cf'); gr.addColorStop(.38, '#ffd768'); gr.addColorStop(.62, '#e79a26'); gr.addColorStop(1, '#ffe59a'); g.fillStyle = gr; g.fillText(q, 0, 0);
      const l = sh - cx, sg = g.createLinearGradient(l - 90, -20, l + 90, 20); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.95)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillText(q, 0, 0); g.restore(); }); }}/>; };
/** Сахналық ауысулар: әрқайсысы бөлек */
export const Enter: React.FC<{kind: string; children: React.ReactNode; d?: number}> = ({kind, children, d = 17}) => { const f = useCurrentFrame(); const t = ip(f, [0, d], [0, 1], Easing.inOut(Easing.quad)); let st: React.CSSProperties = {}, ov: React.ReactNode = null;
  if (kind === 'cut' || f > d + 24) return <AbsoluteFill>{children}</AbsoluteFill>;
  const run = f <= d;
  if (kind === 'portal') { const r = t * 1180; if (run) st = {clipPath: `circle(${r}px at 960px 540px)`}; ov = <Cv blend="screen" draw={(g) => { if (!run) return; for (let k = 0; k < 4; k++) { g.strokeStyle = `rgba(255,${200 + k * 14},${110 + k * 40},${.55 - k * .08})`; g.lineWidth = 34 - k * 9; g.beginPath(); g.arc(960, 540, r, 0, 7); g.stroke(); } for (let i = 0; i < 90; i++) { const a = R('p' + i) * 6.283 + f * .07; star(g, 960 + Math.cos(a) * (r + 50 * (R('q' + i) - .4)), 540 + Math.sin(a) * (r + 50 * (R('q' + i) - .4)), 6 + 12 * R('s' + i), .9); } }}/>; }
  if (kind === 'burst') { const r = t * 2300; const pts = Array.from({length: 16}, (_, i) => { const a = i * Math.PI / 8 - Math.PI / 2 + t * .7, k = i % 2 ? r * .5 : r; return `${960 + Math.cos(a) * k}px ${540 + Math.sin(a) * k}px`; }); if (run) st = {clipPath: `polygon(${pts.join(',')})`}; ov = <><AbsoluteFill style={{background: 'radial-gradient(circle,rgba(255,244,205,.95),rgba(255,190,80,.35) 45%,transparent 75%)', opacity: ip(f, [0, d * .45, d + 8], [0, .8, 0])}}/><Burst f={f} x={960} y={540} n={120} R={860}/></>; }
  if (kind === 'light') { const x = -20 + t * 150; if (run) st = {WebkitMaskImage: `linear-gradient(100deg,#000 ${x - 14}%,transparent ${x}%)`}; ov = run ? <><AbsoluteFill style={{mixBlendMode: 'screen', background: `linear-gradient(100deg,transparent ${x - 22}%,rgba(255,226,150,.9) ${x - 7}%,#fffbe6 ${x - 5}%,rgba(255,200,100,.5) ${x}%,transparent ${x + 8}%)`}}/><Cv draw={(g) => { for (let i = 0; i < 70; i++) { const y = R('ly' + i) * 1080; star(g, (x - 5) / 100 * 1920 * 1.06 + 190 - y * .18 - R('lx' + i) * 240, y, 4 + 11 * R('lr' + i), .9); } }}/></> : null; }
  if (kind === 'snow') { st = {opacity: ip(f, [d * .35, d * .65], [0, 1])}; const a = ip(f, [0, d * .5, d + 20], [0, 1, 0]); ov = <><AbsoluteFill style={{background: 'radial-gradient(circle,rgba(255,255,255,.95),rgba(190,215,255,.8))', opacity: a * .92}}/><Cv style={{opacity: Math.min(1, a * 1.6)}} draw={(g) => { for (let i = 0; i < 70; i++) { const q = R('z' + i) * 6.283 + f * .09, r = 120 + R('zr' + i) * 1000 + f * 9; flake(g, 960 + Math.cos(q) * r, 540 + Math.sin(q) * r * .7, 14 + 46 * R('zs' + i), f / 14 + i, .95); } }}/></>; }
  if (kind === 'mist') { st = {opacity: t}; const a = ip(f, [0, d * .6, d + 24], [0, .85, 0]); ov = <AbsoluteFill style={{opacity: a, background: `radial-gradient(circle at ${30 + f}% 60%,rgba(190,120,255,.95),transparent 55%),radial-gradient(circle at ${76 - f}% 35%,rgba(120,80,230,.95),transparent 60%),rgba(110,70,190,.5)`}}/>; }
  if (kind === 'page') { const e = ip(f, [0, d + 9], [0, 1], Easing.inOut(Easing.sin)); st = {opacity: e > .5 ? 1 : 0}; const rot = 100 - e * 200; ov = e < 1 ? <AbsoluteFill style={{perspective: 2600}}><div style={{position: 'absolute', left: e < .5 ? 0 : 0, top: -40, width: 1960, height: 1160, transformOrigin: '0% 50%', transform: `rotateY(${e < .5 ? -(100 - e * 200) : 0}deg) translateX(${e >= .5 ? -io((e - .5) * 2) * 2050 : 0}px) skewY(${e >= .5 ? -(e - .5) * 7 : 0}deg)`, background: 'linear-gradient(90deg,#d8bd85,#fbf0d2 12%,#fff8e4 60%,#e6cf9d 97%,#b98f4c)', boxShadow: '40px 0 90px rgba(20,10,30,.7)'}}><Img src={staticFile('sc/orn.png')} style={{position: 'absolute', left: 60, top: 60, width: 1840, height: 1040, opacity: .75}}/></div></AbsoluteFill> : null; }
  if (kind === 'fade') st = {opacity: t};
  return <><AbsoluteFill style={st}>{children}</AbsoluteFill>{ov}</>; };
