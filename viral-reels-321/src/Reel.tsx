import React from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import C from './cues.json';
import T from './timeline.json';
import './fonts';
import {abs, Caption, Check, Chip, GOLD, GREEN, Head, HEAD, inout, ip, Lock, Marker, METAL, NAVY, NUM, out, Pupil, RED, Reveal, rnd, SERIF, shake, Sheet, sp, Text3D, WHITE, W} from './ui';

const S = (sec: number) => Math.round(sec * T.fps);
const hasPerson = (f: number) => f < 182 || (f >= 427 && f < 591);
const pad = (n: number) => String(n).padStart(4, '0');

/* ------------------------------------------------------------------ camera */
const cam = (f: number) => {
  let s = 1.04, x = 0, y = 0;
  if (f < C.three) s = ip(f, [0, 9, C.three], [1.22, 1.04, 1.08], out);
  else if (f < C.ask27) s = 1.07 + .08 * sp(f, C.three, 9, 260, .5);
  else if (f < C.notKnow - 1) s = 1.02 + .13 * sp(f, C.ask27, 9, 260, .5);
  else if (f < C.paper) s = ip(f, [C.notKnow - 1, C.paper], [1.03, 1.2], Easing.inOut(Easing.quad));
  else if (f < C.d3) s = ip(f, [C.step3, C.d3], [1.02, 1.09], inout);
  else if (f < C.drop) { const k = f >= C.d1 ? C.d1 : f >= C.d2 ? C.d2 : C.d3; s = 1.04 + (k === C.d1 ? .1 : k === C.d2 ? .07 : .04) + .07 * Math.exp(-(f - k) / 4); }
  else if (f < C.table) s = ip(f, [C.drop, C.drop + 12, C.table], [1.26, 1.04, 1.08], out);
  else if (f < C.cards[0]) s = ip(f, [C.any, C.any + 8, C.cards[0]], [1.2, 1.05, 1.1], out);
  else if (f < C.cta) s = ip(f, [C.cards[0], C.cta], [1.14, 1.05]);
  else s = ip(f, [C.cta, C.cta + 8, C.loop, T.frames], [1.2, 1.05, 1.11, 1.22], f > C.loop ? Easing.in(Easing.cubic) : out);
  for (const [a, k] of [[0, 14], [C.three, 13], [C.ask27, 20], [C.afraid, 12], [C.d3, 16], [C.d2, 20], [C.d1, 24], [C.drop, 28]]) {
    const [dx, dy] = shake(f, a, k, 9); x += dx; y += dy;
  }
  return {s, x, y};
};
const camStyle = (f: number): React.CSSProperties => { const c = cam(f); return {transformOrigin: '400px 300px', transform: `translate(${c.x}px,${c.y}px) scale(${c.s})`}; };
const vid: React.CSSProperties = {width: 1080, height: 1920, display: 'block'};

const Talk: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill style={camStyle(f)}><OffthreadVideo muted src={staticFile('talk.mp4')} style={vid} /></AbsoluteFill>; };
const Person: React.FC = () => { const f = useCurrentFrame(); return hasPerson(f) ? <AbsoluteFill style={camStyle(f)}><Img src={staticFile(`person/${pad(f)}.webp`)} style={vid} /></AbsoluteFill> : null; };
/** legibility ramp under the lower-third typography + vignette */
const Shade: React.FC<{k?: number}> = ({k = 1}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg,rgba(16,28,48,.0) 46%,rgba(16,28,48,${.7 * k}) 58%,rgba(16,28,48,${.9 * k}) 76%,rgba(13,22,39,${.97 * k}) 100%)`}} />
);

/* ------------------------------------------------------------------ 1 HOOK */
const Hook: React.FC = () => {
  const f = useCurrentFrame(); if (f >= C.notKnow - 1) return null;
  const lit = sp(f, C.three, 14, 160, .6), gone = ip(f, [C.notKnow - 5, C.notKnow - 1], [1, 0]);
  const ask = f >= C.ask27, three = [4, 16, 27];
  return (
    <AbsoluteFill style={{opacity: gone}}>
      <Caption y={1000} size={50} until={C.three - 10} words={[['Сіздің', -9], ['сыныпта', 6], ['да', 18]]} />
      {f >= C.three - 10 && <Caption y={1000} size={50} until={C.ask27 - 1} words={[['сол', S(.8)], ['баяғы', S(1.14)], ['үш', S(1.62), true], ['оқушы', S(1.86)], ['ғана', S(2.2)]]} />}
      <Caption y={1000} size={50} until={C.notKnow - 1} words={[['қол', C.ask27], ['көтереді', S(2.8), true], ['ме?', S(3.2)]]} />
      {f < C.three && <div style={abs({left: 0, right: 0, top: 1072, textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, opacity: ip(f, [C.three - 3, C.three], [1, 0]), transform: `translateX(${ip(f, [C.three - 4, C.three], [0, -160])}px)`})}>
        <Text3D text="30" at={-5} size={190} font={NUM} depth={12} /><Head size={104}><Reveal at={-7}>ОҚУШЫ.</Reveal></Head></div>}
      {f >= C.three && !ask && <div style={abs({left: 0, right: 0, top: 1072, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26})}>
        <Text3D text="3" at={C.three} size={210} font={NUM} depth={12} from={3} /><Head size={128} color="#F0D29B"><Reveal at={C.three + 2}>ҚОЛ.</Reveal></Head></div>}
      {ask && <div style={abs({left: 0, right: 0, top: 1068, textAlign: 'center'})}>
        <Head size={62}><Reveal at={C.ask27}>ҚАЛҒАН</Reveal></Head>
        <div style={{marginTop: -8, display: 'flex', justifyContent: 'center'}}><Text3D text="27-СІ ШЕ?" at={C.ask27 + 1} size={158} depth={13} from={2.8} /></div></div>}
      <div style={abs({left: 180, width: 720, top: 1326, display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gap: '8px 13px'})}>
        {Array.from({length: 30}, (_, i) => {
          const h = three.includes(i), a = sp(f, -12 + (i % 10) * .9 + Math.floor(i / 10) * 1.6, 12, 220, .5);
          const jolt = ask && !h ? Math.sin((f - C.ask27) * 1.3 + i) * 5 * Math.exp(-(f - C.ask27) / 6) : 0;
          return <div key={i} style={{transform: `translateY(${(1 - a) * 60 + jolt}px) scale(${a * (h ? 1 + .16 * lit : 1)})`, opacity: a}}><Pupil lit={h ? lit : 0} hand={h} dim={h ? 0 : lit - (ask ? .55 * sp(f, C.ask27) : 0)} /></div>;
        })}
      </div>
    </AbsoluteFill>
  );
};
/** Big golden "3" that stands BEHIND the speaker (real depth via the cut-out). */
const HookDepth: React.FC = () => {
  const f = useCurrentFrame(); if (f < C.three || f >= C.ask27) return null;
  return <div style={abs({left: 655, top: 270, opacity: ip(f, [C.ask27 - 4, C.ask27], [1, 0])})}><Text3D text="3" at={C.three} size={440} font={NUM} depth={26} ry={-16} from={.3} /></div>;
};

/* --------------------------------------------------------------- 2 PROBLEM */
const Shatter: React.FC<{text: string; at: number; size: number}> = ({text, at, size}) => {
  const f = useCurrentFrame(), t = Math.max(0, f - at), cols = 9, rows = 3;
  if (t > 16) return null;
  if (t === 0) return <Head size={size}>{text}</Head>;
  return <div style={{position: 'relative'}}><Head size={size} style={{visibility: 'hidden'}}>{text}</Head>
    {Array.from({length: cols * rows}, (_, i) => {
      const c = i % cols, r = Math.floor(i / cols), k = out(Math.min(1, t / 16));
      const x0 = c / cols * 100, x1 = (c + 1) / cols * 100, y0 = r / rows * 100, y1 = (r + 1) / rows * 100, j = (rnd(i) - .5) * 5;
      return <div key={i} style={abs({inset: 0, clipPath: `polygon(${x0 + j}% ${y0}%,${x1 + j}% ${y0}%,${x1 - j}% ${y1}%,${x0 - j}% ${y1}%)`, transformOrigin: `${(x0 + x1) / 2}% 50%`, transform: `translate(${((c - 4) * 46 + (rnd(i + 9) - .5) * 160) * k}px,${((r - 1) * 90 + (rnd(i + 30) - .3) * 170) * k * (1 + t / 20)}px) rotate(${(rnd(i + 50) - .5) * 130 * k}deg)`, opacity: 1 - k, filter: `blur(${k * 4}px)`})}><Head size={size}>{text}</Head></div>;
    })}</div>;
};
const Problem: React.FC = () => {
  const f = useCurrentFrame(); if (f < C.notKnow - 1 || f >= C.paper) return null;
  const s = sp(f, C.afraid, 9, 240, .55), beat = 1 + .02 * Math.max(0, Math.sin((f - C.afraid) / 3)) ** 4;
  return (
    <AbsoluteFill>
      <Caption y={1018} size={64} until={C.shatter} words={[['Қалғандары', C.notKnow - 1]]} />
      {f >= C.notKnow + 10 && <div style={abs({left: 0, right: 0, top: 1120})}>
        <div style={{transform: `scale(${1.5 - .5 * sp(f, C.notKnow + 10, 15, 220, .5)})`, opacity: ip(f, [C.notKnow + 10, C.notKnow + 13], [0, 1])}}><Shatter text="БІЛМЕЙДІ ЕМЕС" at={C.shatter} size={104} /></div></div>}
      <Caption y={1018} size={64} until={C.paper} words={[['олар', C.shatter]]} />
      <div style={abs({left: 0, right: 0, top: 1110, textAlign: 'center'})}><Head size={98}><Reveal at={C.fear - 6}>ҚАТЕЛЕСУДЕН</Reveal></Head></div>
      {f >= C.afraid && <div style={abs({left: 0, right: 0, top: 1218, display: 'flex', justifyContent: 'center', transform: `scale(${beat})`})}>
        <Text3D text="ҚОРҚАДЫ" at={C.afraid} size={158} depth={13} from={2.2} face="linear-gradient(172deg,#FFD9D2 2%,#FF7A72 24%,#FF5050 48%,#C92F36 56%,#FF6A66 72%,#FF9A90 98%)" side={[120, 22, 30]} /></div>}
      {f >= C.afraid && <div style={abs({left: 190, top: 1452, height: 12, borderRadius: 6, width: 700 * Math.min(1, s), background: RED, boxShadow: '0 0 26px rgba(255,80,80,.8)'})} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- 3 STEP 1: handwriting */
const WORDS = [ // x1,y1,x2,y2,stroke width,start,end  (photo coordinates)
  [-20, 405, 140, 445, 190, 182, 188], [215, 500, 485, 560, 150, 188, 199], [560, 610, 1050, 715, 140, 200, 214], [275, 690, 670, 760, 170, 215, C.writeEnd],
] as const;
const Paper: React.FC = () => {
  const f = useCurrentFrame(); if (f < C.paper || f >= C.answer) return null;
  const z = ip(f, [C.paper, C.writeEnd - 6, C.strike + 1, C.answer], [1.0, 1.05, 1.5, 1.56], inout);
  const k = ip(f, [C.writeEnd - 6, C.strike + 1], [0, 1], inout), [sx, sy] = shake(f, C.strike + 6, 9, 8);
  const px = 540 + (490 - 540) * k, py = 640 + (725 - 640) * k, ty = 640 + 20 * k;
  const w = WORDS.find((q) => f >= q[5] && f <= q[6]);
  let pen: [number, number] | null = null, col = '#22262c';
  if (w) { const p = (f - w[5]) / (w[6] - w[5]); pen = [w[0] + (w[2] - w[0]) * p, w[1] + (w[3] - w[1]) * p + Math.sin(f * 2.3) * 32]; }
  const st = ip(f, [C.strike, C.strike + 6], [0, 1], inout), ci = ip(f, [C.circle, C.circle + 11], [0, 1], inout);
  if (f >= C.strike - 3 && f < C.circle - 1) { pen = [285 + 415 * st, 662 + 128 * st]; col = '#E01F2D'; }
  if (f >= C.circle - 1 && f <= C.circle + 12) { const a = -2.4 + ci * 6.5; pen = [480 + 250 * Math.cos(a), 728 + 128 * Math.sin(a) + 62 * Math.cos(a)]; col = '#E01F2D'; }
  const ramp = Math.abs(ip(f - .5, [C.writeEnd - 6, C.strike + 1], [0, 1], inout) - ip(f + .5, [C.writeEnd - 6, C.strike + 1], [0, 1], inout));
  return (
    <AbsoluteFill style={{background: NAVY, overflow: 'hidden'}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${540 + sx}px,${ty + sy}px) scale(${z}) rotate(${-9 * k}deg) translate(${-px}px,${-py}px)`, filter: ramp > .02 ? `blur(${ramp * 26}px)` : undefined}}>
        <Img src={staticFile('plate.jpg')} style={abs({inset: 0, width: 1080, height: 1920, filter: 'brightness(1.08) contrast(1.05) saturate(.9)'})} />
        <svg width="1080" height="1920" style={abs({inset: 0, overflow: 'visible', mixBlendMode: 'multiply'})}>
          <defs>
            <mask id="mw" maskUnits="userSpaceOnUse" x="-100" y="0" width="1300" height="1920">{WORDS.map((q, i) => f >= q[5] ? <line key={i} x1={q[0]} y1={q[1]} x2={q[0] + (q[2] - q[0]) * ip(f, [q[5], q[6]], [0, 1])} y2={q[1] + (q[3] - q[1]) * ip(f, [q[5], q[6]], [0, 1])} stroke="#fff" strokeWidth={q[4]} /> : null)}</mask>
            <clipPath id="cs"><rect x="0" y="600" width={270 + 450 * st} height="300" /></clipPath>
          </defs>
          <image href={staticFile('ink_black.png')} width="1080" height="1920" mask="url(#mw)" />
          <image href={staticFile('ink_strike.png')} width="1080" height="1920" clipPath="url(#cs)" />
          <path d="M300 618 C410 566 690 640 740 748 C772 836 640 872 480 846 C310 820 206 750 236 682 C262 622 380 594 520 622" fill="none" stroke="#E01F2D" strokeWidth="9" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - ci} opacity={ci > 0 ? .92 : 0} />
        </svg>
        {pen && <svg width="1080" height="1920" style={abs({inset: 0, overflow: 'visible'})}><Marker x={pen[0]} y={pen[1]} color={col} scale={1.05} /></svg>}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(16,28,48,.35) 0%,rgba(16,28,48,0) 22%,rgba(250,247,242,0) 48%,rgba(250,247,242,.55) 60%,rgba(250,247,242,.4) 76%,rgba(16,28,48,.25) 100%)'}} />
      <div style={abs({left: 0, right: 0, top: 1090, textAlign: 'center'})}>
        <Head size={92} color={NAVY} shadow={false}><Reveal at={C.deliberate}>ӘДЕЙІ</Reveal></Head>
        <div style={{position: 'relative', display: 'inline-block', marginTop: 4}}>
          <div style={abs({left: -26, right: -26, top: 12, bottom: 6, background: `linear-gradient(100deg,${GOLD},#EBD2A0 45%,${GOLD})`, borderRadius: '14px 34px 18px 30px', transform: `rotate(-1.2deg) scaleX(${ip(f, [C.mistake - 2, C.mistake + 7], [0, 1], out)})`, transformOrigin: '0 50%', boxShadow: '0 16px 34px rgba(110,78,30,.3)'})} />
          <Head size={112} color={NAVY} shadow={false} style={{position: 'relative', clipPath: `inset(-20% ${ip(f, [C.mistake, C.mistake + 9], [100, -5], out)}% -20% 0)`}}>ҚАТЕЛЕСІҢІЗ!</Head>
        </div>
        <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 50, color: NAVY, marginTop: 26, opacity: ip(f, [C.mistake + 10, C.mistake + 16], [0, 1]), transform: `translateY(${ip(f, [C.mistake + 10, C.mistake + 18], [24, 0], out)}px)`}}>Тақтаға әдейі бір қате жазыңыз</div>
      </div>
      <Chip n="01" at={C.paper + 3} until={C.answer} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 4 STEP 2: secret */
const Secret: React.FC = () => {
  const f = useCurrentFrame(); if (f < C.answer || f >= C.step3) return null;
  const e = sp(f, C.answer, 15, 170, .7), k = ip(f, [C.flip, C.flip + 14], [0, 1], inout), back = k > .5;
  const glow = ip(f, [C.lockShut, C.lockShut + 6], [0, 1]), puls = .75 + .25 * Math.sin(f / 5);
  const lift = Math.sin(k * Math.PI), hush = 384, sway = back ? Math.sin((f - C.flip) / 9) * 5 : 0;
  const push = ip(f, [C.lockShut, C.step3], [1, 1.035]) + .045 * (f >= hush ? Math.exp(-(f - hush) / 5) : 0) + .06 * (f >= C.lockShut ? Math.exp(-(f - C.lockShut) / 4) : 0);
  return (
    <AbsoluteFill style={{background: NAVY, overflow: 'hidden', transform: `scale(${push})`}}>
      <Img src={staticFile('plate.jpg')} style={abs({inset: -80, width: 1240, height: 2080, filter: 'blur(26px) brightness(.42) saturate(.8)', transform: `scale(${1.1 + f / 9000})`})} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%,rgba(36,58,96,.5),rgba(16,28,48,.94) 72%)'}} />
      {k < 1 && <div style={abs({left: 110, top: 210, width: 860, height: 770, borderRadius: 44, overflow: 'hidden', border: `3px solid ${GOLD}`, boxShadow: '0 40px 90px rgba(3,8,18,.6)', transform: `translateY(${(1 - e) * -500 - k * 1150}px) scale(${.9 + .1 * e})`, filter: k > 0 ? `blur(${lift * 8}px)` : undefined})}>
        <div style={{transformOrigin: '0 0', transform: `translate(-4px,-4px) scale(${ip(f, [C.answer, C.flip], [.81, .85])})`}}><OffthreadVideo muted src={staticFile('talk.mp4')} style={vid} /></div></div>}
      <Caption y={1000} size={56} until={C.flip} words={([['Оқушылар', 263], ['қатені', 286, true], ['тауып,', 301]] as W[])} />
      {f >= 317 && <AbsoluteFill><Caption y={1075} size={56} until={C.flip} words={([['қағазға', 317], ['жазсын', 332, true]] as W[])} /></AbsoluteFill>}
      <div style={abs({left: 0, right: 0, top: ip(k, [0, 1], [1180, 430]), display: 'flex', justifyContent: 'center', perspective: 1700})}>
        <div style={{position: 'relative', transform: `translateY(${(1 - e) * 700 - lift * 60}px) rotate(${ip(k, [0, 1], [-4, 2])}deg) scale(${ip(k, [0, 1], [1, 1.32])}) rotateY(${k * 180 + sway}deg)`}}>
          <div style={{borderRadius: 8, boxShadow: `0 0 0 ${5 * glow}px ${GOLD}, 0 0 ${70 * glow * puls}px rgba(236,205,140,${.75 * glow})`}}>
            <Sheet w={560} h={360} ink={back ? 0 : ip(f, [C.write2, C.write2 + 22], [0, 1])}>{back && <div style={abs({inset: 0, borderRadius: 6, background: 'linear-gradient(200deg,#fff,#F1ECE3 60%,#DED6C8)'})} />}</Sheet>
          </div>
          {!back && f >= C.write2 - 3 && f < C.write2 + 25 && <svg style={abs({inset: 0, width: 560, height: 360, overflow: 'visible'})}><Marker x={78 + 400 * ip(f, [C.write2, C.write2 + 22], [0, 1])} y={190 + Math.sin(f * 2.2) * 46} color="#1f3d6e" scale={.9} /></svg>}
        </div>
      </div>
      <div style={abs({left: 0, right: 0, top: 545, display: 'flex', justifyContent: 'center'})}><Lock at={C.lock} shut={C.lockShut} size={215} /></div>
      {f >= C.flip && <>
        <div style={abs({left: 0, right: 0, top: 985, textAlign: 'center'})}><Head size={92}><Reveal at={C.flip + 8}>ЖАУАП</Reveal>{' '}<Reveal at={C.flip + 12}>ӘЗІРГЕ</Reveal></Head></div>
        <div style={abs({left: 0, right: 0, top: 1088, display: 'flex', justifyContent: 'center'})}><Text3D text="ҚҰПИЯ" at={C.lockShut} size={212} depth={16} sweepAt={26} /></div>
        <div style={abs({left: 0, right: 0, top: 1392, display: 'flex', justifyContent: 'center'})}><div style={{opacity: ip(f, [C.lockShut + 12, C.lockShut + 18], [0, 1]), transform: `translateY(${ip(f, [C.lockShut + 12, C.lockShut + 20], [30, 0], out)}px)`, padding: '18px 38px', borderRadius: 60, background: 'rgba(250,247,242,.12)', border: '1.5px solid rgba(250,247,242,.32)', backdropFilter: 'blur(14px)', fontFamily: SERIF, fontWeight: 600, fontSize: 45, color: WHITE}}>Әр оқушы қатені қағазға жазады</div></div>
      </>}
      <Caption y={1494} size={52} until={C.step3} words={[['ешкімге', 379], ['көрсетпесін', S(13.2), true]]} />
      <Chip n="02" at={C.answer + 4} until={C.step3} />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------- 5 STEP 3: countdown */
const Rays: React.FC = () => {
  const f = useCurrentFrame(); if (f < C.d3 || f >= C.table) return null;
  const k = f >= C.drop ? C.drop : f >= C.d1 ? C.d1 : f >= C.d2 ? C.d2 : C.d3, t = f - k, p = Math.exp(-t / 9);
  const R = 260 + ip(t, [0, 16], [0, 900], out);
  return (
    <AbsoluteFill>
      <div style={abs({left: 400 - 1500, top: 460 - 1500, width: 3000, height: 3000, opacity: .22 + .55 * p, transform: `rotate(${f * .6}deg)`, background: 'repeating-conic-gradient(rgba(240,210,150,.55) 0 4deg,transparent 4deg 15deg)', maskImage: 'radial-gradient(circle,#000 12%,transparent 46%)'})} />
      <div style={abs({left: 400 - R, top: 460 - R, width: 2 * R, height: 2 * R, borderRadius: '50%', border: `${ip(t, [0, 16], [26, 2])}px solid rgba(246,220,165,${p})`})} />
    </AbsoluteFill>
  );
};
const Digit: React.FC<{n: string; at: number; end: number}> = ({n, at, end}) => {
  const f = useCurrentFrame(); if (f < at || f >= end) return null;
  const x = ip(f, [end - 3, end], [0, 1]);
  return <div style={abs({left: 0, right: 0, top: 890, display: 'flex', justifyContent: 'center', opacity: 1 - x, transform: `scale(${1 + x * .9})`, filter: x ? `blur(${x * 14}px)` : undefined})}><Text3D text={n} at={at} size={600} font={NUM} depth={30} from={2.4} ry={n === '2' ? 10 : -10} sweepAt={3} /></div>;
};
const RISE = [[935, 760, 3], [985, 1130, 5], [95, 1180, -5], [235, 1450, -4], [430, 1425, 2], [625, 1455, -2], [820, 1430, 4]];
const Together: React.FC = () => {
  const f = useCurrentFrame(); if (f < C.step3 || f >= C.table) return null;
  return (
    <AbsoluteFill>
      <Caption y={1040} size={72} until={C.d3 - 2} words={[['Одан', C.step3], ['кейін…', C.step3 + 10]]} />
      <Digit n="3" at={C.d3} end={C.d2} /><Digit n="2" at={C.d2} end={C.d1} /><Digit n="1" at={C.d1} end={C.drop} />
      {f >= C.drop && RISE.map(([x, y, r], i) => {
        const s = sp(f, C.drop + 1 + i * 1.6, 12, 120, .8), sway = Math.sin(f / 6 + i * 1.7) * 3;
        return <div key={i} style={abs({left: x - 125, top: y + (1 - s) * 1300, transform: `rotate(${r + sway * .6 + (1 - s) * 14}deg) scale(.76)`, transformOrigin: '50% 160%'})}>
          <svg width="250" height="1300" style={abs({left: 0, top: 130, overflow: 'visible'})}><defs><linearGradient id="arm" x1="0" x2="1"><stop offset="0" stopColor="#3C5C93" /><stop offset=".45" stopColor="#223A63" /><stop offset="1" stopColor="#14233F" /></linearGradient></defs><path d="M88 120 L78 1300 H172 L162 120 Z" fill="url(#arm)" /><rect x="84" y="104" width="82" height="26" rx="8" fill={GOLD} /><path d="M94 108 C90 60 84 34 92 14 C100 2 150 2 158 14 C166 34 160 60 156 108 Z" fill="#E3B796" /></svg>
          <Sheet w={250} h={165} ink={1} tint={i % 3 === 1 ? 'hue-rotate(140deg) saturate(1.4)' : i % 3 === 2 ? 'grayscale(1) brightness(.6)' : undefined} />
        </div>;
      })}
      {f >= C.drop && <div style={abs({left: 0, right: 0, top: 1030, display: 'flex', flexDirection: 'column', alignItems: 'center'})}>
        <Text3D text="БӘРІ" at={C.drop} size={180} depth={15} from={2.4} /><div style={{marginTop: -52}}><Text3D text="БІРГЕ!" at={C.drop + 3} size={180} depth={15} from={2.4} /></div></div>}
      <Caption y={985} size={50} until={C.table} words={[['қағаздарын', S(18.1)], ['жоғары', S(18.42), true]]} />
      {f >= C.drop && f < C.drop + 9 && <AbsoluteFill style={{background: 'radial-gradient(circle at 45% 45%,#fff,#FFE9BE 55%,rgba(214,181,122,.7))', opacity: ip(f, [C.drop, C.drop + 9], [.92, 0], out)}} />}
      <Chip n="03" at={C.step3 + 3} until={C.drop} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- 6 RESULT */
const DESK = [[70, 250, -7], [570, 225, 5], [325, 480, -2], [60, 715, 6], [585, 705, -5]];
const Result: React.FC = () => {
  const f = useCurrentFrame(); if (f < C.table || f >= C.any) return null;
  const five = f >= C.five, up = sp(f, C.five, 16, 150, .7), pr = ip(f, [C.five, C.fiveEnd - 6], [0, 1]), done = f >= C.fiveEnd - 6;
  const [sx, sy] = shake(f, C.five, 16, 9);
  return (
    <AbsoluteFill style={{background: NAVY, overflow: 'hidden', transform: `translate(${sx}px,${sy}px)`}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 34%,#2A416B 0%,#182947 42%,#0D1729 88%)'}} />
      <AbsoluteFill style={{opacity: .5, background: 'repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0 2px,transparent 2px 216px),repeating-linear-gradient(92deg,rgba(0,0,0,.08) 0 3px,transparent 3px 41px)'}} />
      <div style={abs({inset: 0, transformOrigin: '50% 30%', transform: `translateY(${-150 * up}px) scale(${1.03 - .27 * up + (f - C.table) * .0006})`})}>
        {DESK.map(([x, y, r], i) => {
          const s = sp(f, C.table - 3 + i * 1.5, 14, 190, .6), c = C.checks[i], hot = ip(f, [c, c + 3, c + 12], [0, 1, .35]);
          return <div key={i} style={abs({left: x, top: y, transform: `translateY(${(1 - s) * (i % 2 ? -900 : 900)}px) rotate(${r + (1 - s) * 30}deg) scale(${1 + .07 * hot})`, opacity: f >= C.table ? 1 : 0})}>
            <div style={{borderRadius: 8, boxShadow: `0 0 0 ${6 * hot}px ${GREEN}, 0 0 ${60 * hot}px rgba(54,201,143,.75)`}}><Sheet w={430} h={272} tint={i % 3 === 1 ? 'hue-rotate(140deg) saturate(1.4)' : i % 3 === 2 ? 'grayscale(1) brightness(.6)' : undefined} /></div>
            <div style={abs({right: -26, top: -34})}><Check at={c} size={112} /></div>
          </div>;
        })}
      </div>
      {!five && <div style={abs({left: 0, right: 0, top: 1110, textAlign: 'center', opacity: ip(f, [C.five - 3, C.five], [1, 0])})}>
        <Head size={92}><Reveal at={C.table}>ЕШКІМ</Reveal>{' '}<Reveal at={C.table + 2}><span style={{color: '#F0D29B'}}>ТАСАДА</span></Reveal></Head>
        <Head size={112}><Reveal at={C.table + 5}>ҚАЛМАЙДЫ</Reveal></Head></div>}
      {five && <>
        <div style={abs({left: 0, right: 0, top: 800, textAlign: 'center'})}><Head size={84}><Reveal at={C.five + 2}>БҮКІЛ СЫНЫП</Reveal></Head></div>
        <svg width="1080" height="600" viewBox="-540 -300 1080 600" style={abs({left: 0, top: 880, overflow: 'visible'})}>
          <g transform={`scale(${up})`}>
            <rect x="-24" y="-268" width="48" height="36" rx="9" fill={GOLD} /><rect x="-13" y="-238" width="26" height="24" fill="#94703A" />
            <circle r="214" fill="rgba(13,22,39,.72)" stroke="rgba(250,247,242,.2)" strokeWidth="16" />
            <circle r="214" fill="none" stroke={done ? GREEN : GOLD} strokeWidth="16" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - pr} transform="rotate(-90)" />
            {Array.from({length: 60}, (_, i) => <line key={i} y1={-196} y2={i % 12 ? -186 : -172} stroke={WHITE} strokeOpacity={i / 60 <= pr ? .95 : .3} strokeWidth={i % 12 ? 3 : 7} transform={`rotate(${i * 6})`} />)}
            <g transform={`rotate(${pr * 360})`}><line y1="30" y2="-190" stroke={RED} strokeWidth="6" strokeLinecap="round" /></g>
          </g>
        </svg>
        <div style={abs({left: 0, right: 0, top: 985, display: 'flex', justifyContent: 'center'})}><Text3D text="5" at={C.five} size={340} font={NUM} depth={24} from={2.6} /></div>
        <div style={abs({left: 0, right: 0, top: 1402, textAlign: 'center'})}><Head size={84} color="#F0D29B"><Reveal at={C.five + 6}>СЕКУНДТА</Reveal></Head></div>
        <div style={abs({left: 190, top: 1520, width: 700, height: 20, borderRadius: 12, background: 'rgba(250,247,242,.16)', overflow: 'hidden'})}><div style={{height: '100%', width: `${pr * 100}%`, borderRadius: 12, background: `linear-gradient(90deg,#1F9E6D,${GREEN} 70%,#A9F5D4)`}} /></div>
        <Caption y={1552} size={46} until={C.any} words={[['оқушылардың', S(20.36)], ['барлығын', S(21.0), true], ['көресіз', S(21.5)]]} />
      </>}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- 7 SUBJECTS + CTA */
const Glyph: React.FC<{k: number; at: number}> = ({k, at}) => {
  const f = useCurrentFrame(), d = ip(f, [at + 3, at + 16], [1, 0], inout), p = {fill: 'none', stroke: '#F0D29B', strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: d};
  return <svg width="124" height="124" viewBox="0 0 100 100">
    {k === 0 && <><path {...p} d="M10 56 L22 50 L36 82 L54 18 H92" /><path {...p} d="M60 42 L82 72 M82 42 L60 72" /></>}
    {k === 1 && <><path {...p} d="M22 22 H78 Q88 22 88 32 V78 Q88 88 78 88 H22 Q12 88 12 78 V32 Q12 22 22 22 Z" /><path {...p} d="M12 42 H88 M32 12 V28 M68 12 V28" /><circle cx="64" cy="66" r={8 * (1 - d)} fill={GREEN} /></>}
    {k === 2 && <><path {...p} d="M50 26 C40 16 22 14 10 18 V78 C22 74 40 76 50 86 C60 76 78 74 90 78 V18 C78 14 60 16 50 26 Z" /><path {...p} d="M50 26 V86 M22 36 L38 40 M22 52 L38 56 M62 40 L78 36 M62 56 L78 52" /></>}
  </svg>;
};
const Subjects: React.FC = () => {
  const f = useCurrentFrame(); if (f < C.any || f >= C.cta) return null;
  const c0 = C.cards[0];
  return (
    <AbsoluteFill>
      {f < c0 && <div style={abs({left: 0, right: 0, top: 1040, textAlign: 'center', opacity: ip(f, [c0 - 4, c0], [1, 0])})}>
        <Head size={88}><Reveal at={C.any}>КЕЗ</Reveal>{' '}<Reveal at={C.any + 12}>КЕЛГЕН</Reveal></Head>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: -6}}><Text3D text="ПӘНГЕ" at={S(22.92)} size={196} depth={15} /></div></div>}
      <Caption y={1370} size={60} until={c0 - 1} words={[['қолдануға', S(23.24)], ['болады', S(23.74), true]]} />
      <div style={abs({left: 75, right: 75, top: 1070, display: 'flex', gap: 24, justifyContent: 'center'})}>
        {['Формула', 'Дата', 'Ереже'].map((t, i) => {
          const at = C.cards[i], next = C.cards[i + 1] ?? C.cta, s = sp(f, at, 12, 180, .6), on = f >= at && f < next;
          return f < at ? <div key={i} style={{width: 294}} /> : <div key={i} style={{width: 294, height: 350, borderRadius: 38, padding: '40px 0', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(150deg,rgba(255,255,255,.34),rgba(255,255,255,.08) 46%,rgba(214,181,122,.16))', backdropFilter: 'blur(20px) saturate(1.25)', border: `2px solid ${on ? '#F0D29B' : 'rgba(255,255,255,.4)'}`, boxShadow: `0 30px 60px rgba(4,9,18,.5), inset 0 1px 0 rgba(255,255,255,.6)${on ? ', 0 0 46px rgba(236,205,140,.45)' : ''}`,
            transform: `perspective(1000px) translateY(${(1 - s) * 330 - (on ? 14 : 0)}px) rotateY(${(1 - s) * 65 + (1 - i) * 7}deg) scale(${on ? 1.05 : .97})`, opacity: Math.min(1, s * 1.6)}}>
            <Glyph k={i} at={at} /><div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 52, color: WHITE, letterSpacing: '-.02em', textShadow: '0 3px 10px rgba(8,14,26,.6)'}}>{t}</div></div>;
        })}
      </div>
    </AbsoluteFill>
  );
};
const Cta: React.FC = () => {
  const f = useCurrentFrame(); if (f < C.cta) return null;
  const o = ip(f, [C.loop, C.loop + 6], [1, 0]), b = sp(f, S(27.82), 11, 200, .6), fly = ip(f, [C.share + 4, C.share + 20], [0, 1], Easing.in(Easing.quad));
  const pulse = 1 + .05 * Math.exp(-Math.max(0, f - C.share) / 4) * (f >= C.share ? 1 : 0);
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={abs({left: 0, right: 0, top: 1010, textAlign: 'center'})}>
        <Head size={74}><Reveal at={C.cta}>ҮНДЕМЕЙТІН</Reveal></Head>
        <Head size={74}><Reveal at={S(26.7)}>СЫНЫБЫ БАР</Reveal></Head></div>
      <div style={abs({left: 0, right: 0, top: 1176, display: 'flex', justifyContent: 'center'})}><Text3D text="ӘРІПТЕСІҢІЗГЕ" at={S(27.16)} size={102} depth={11} from={1.6} /></div>
      {f >= S(27.82) && <div style={abs({left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center', transform: `scale(${b * pulse})`})}>
        <div style={{display: 'flex', alignItems: 'center', gap: 30, padding: '18px 34px 18px 50px', borderRadius: 80, background: METAL, boxShadow: '0 24px 50px rgba(4,9,18,.55), inset 0 2px 0 rgba(255,255,255,.7)', fontFamily: HEAD, fontWeight: 900, fontSize: 72, color: NAVY, letterSpacing: '-.02em'}}>ЖІБЕРІҢІЗ
          <div style={{width: 92, height: 92, borderRadius: '50%', background: NAVY, display: 'grid', placeItems: 'center'}}>
            <svg width="56" height="56" viewBox="0 0 24 24" style={{gridArea: '1/1', overflow: 'visible', transform: `translate(${fly * 210}px,${-fly * 560}px) rotate(${fly * -12}deg) scale(${1 + fly * 1.1})`, opacity: ip(fly, [.8, 1], [1, 0])}}>
              {fly > 0 && [1, 2, 3].map((i) => <line key={i} x1={8 - i * 3} y1={16 + i * 2} x2={8 - i * 3 - 7 * fly} y2={16 + i * 2 + 14 * fly} stroke="#F0D29B" strokeWidth={1.4 - i * .25} strokeLinecap="round" opacity={.7 / i} />)}
              <path d="M22 2 L11 13 M22 2 L15 22 L11 13 L2 9 Z" fill="rgba(240,210,155,.2)" stroke="#F6DFB0" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></svg>
              {fly >= 1 && <svg width="56" height="56" viewBox="0 0 24 24" style={{gridArea: '1/1', transform: `scale(${sp(f, C.share + 20)})`}}><path d="M22 2 L11 13 M22 2 L15 22 L11 13 L2 9 Z" fill="none" stroke="#F6DFB0" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></svg>}</div></div></div>}
      <Caption y={1482} size={48} until={C.loop + 4} words={[['Келесі', C.share + 6], ['сабақта', C.share + 9], ['қолданып', C.share + 12, true], ['көріңіз', C.share + 15]]} />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------- transitions */
/** Paper-white/gold light wipe that masks hard scene changes. */
const Wipe: React.FC<{at: number; dir?: number}> = ({at, dir = 1}) => {
  const f = useCurrentFrame(); if (f < at - 4 || f > at + 5) return null;
  const p = ip(f, [at - 4, at + 5], [-1.5, 1.5]) * dir;
  return <AbsoluteFill style={{overflow: 'hidden'}}><div style={abs({top: -300, bottom: -300, left: -540, width: 2160, transform: `translateX(${p * 1500}px) rotate(12deg)`, background: 'linear-gradient(90deg,transparent 4%,rgba(214,181,122,.25) 18%,rgba(214,181,122,.78) 35%,rgba(243,224,184,.96) 44%,#FFF7E6 50%,rgba(243,224,184,.96) 56%,rgba(214,181,122,.78) 65%,rgba(214,181,122,.25) 82%,transparent 96%)'})} /></AbsoluteFill>;
};

export const Reel: React.FC = () => {
  const f = useCurrentFrame();
  const talking = f < C.paper || (f >= C.step3 && f < C.table) || f >= C.any;
  const dim = Math.max(ip(f, [C.shatter, C.afraid + 4], [0, .62]) * (f < C.paper ? 1 : 0), f >= C.step3 && f < C.table ? ip(f, [C.step3, C.d3], [.15, .62]) : 0);
  const heart = f >= C.afraid && f < C.paper ? .35 + .2 * Math.sin((f - C.afraid) / 3) : 0;
  const shadeK = f < C.any ? 1 : .95;
  const jump = [C.paper, C.step3, C.any, C.cta].reduce((m, a) => Math.max(m, Math.exp(-Math.abs(f - a) / 1.6)), 0);
  return (
    <AbsoluteFill style={{background: NAVY}}>
      {talking && <AbsoluteFill style={{filter: jump > .15 ? `blur(${jump * 12}px)` : undefined}}>
        <Talk />
        {dim > 0 && <AbsoluteFill style={{background: `rgba(12,20,36,${dim})`}} />}
        <HookDepth /><Rays />
        {(dim > 0 || (f >= C.three && f < C.ask27)) && <Person />}
        <Shade k={shadeK} />
        {heart > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse at 40% 30%,transparent 42%,rgba(170,20,34,${heart}) 118%)`}} />}
      </AbsoluteFill>}
      <Hook /><Problem /><Paper /><Secret /><Together /><Result /><Subjects /><Cta />
      <Wipe at={C.paper} /><Wipe at={C.answer} dir={-1} /><Wipe at={C.step3} /><Wipe at={C.table} dir={-1} /><Wipe at={C.any} /><Wipe at={C.cta} dir={-1} />
      {f >= C.loop + 7 && <AbsoluteFill style={{filter: `blur(${ip(f, [C.loop + 7, T.frames - 1], [16, 0])}px)`}}><Freeze frame={0}><Talk /><Shade /></Freeze></AbsoluteFill>}
      <Wipe at={C.loop + 7} />
      <Sequence layout="none"><Audio src={staticFile('mix.wav')} /></Sequence>
    </AbsoluteFill>
  );
};
