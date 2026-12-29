import { ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { at, GOLD, life, NAVY, ramp, SANS, WHITE } from "./lib";
/** Сызықтық минималистік анимациялар: түсірілген B-roll жоқ, сондықтан нақты кадрға ұқсатылмайды */
const Box = ({ from, to, children }: { from: number; to: number; children: (f: number) => ReactNode }) => {
  const f = useCurrentFrame(), a = at(from), b = at(to);
  if (f < a || f > b) return null;
  return (
    <svg viewBox="0 0 600 380" width={690} height={437} fill="none" stroke={WHITE} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round"
      style={{ position: "absolute", left: 195, top: 236, opacity: life(f, a, b, 6, 7), filter: "drop-shadow(0 3px 14px rgba(8,14,26,.7))" }}>{children(f - a)}</svg>
  );
};
const D = ({ d, f, t, dur = 16, c }: { d: string; f: number; t: number; dur?: number; c?: string }) => (
  <path d={d} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - ramp(f, t, dur)} stroke={c} opacity={f < t ? 0 : 1} />
);
export const Bell = () => (
  <Box from={20.0} to={21.72}>{(f) => {
    const g = f - 7, sw = g > 0 ? 9 * Math.sin(g * 1.15) * Math.exp(-g / 22) : 0;
    return <>
      <g transform={`rotate(${sw} 300 90)`}>
        <D f={f} t={0} dur={12} d="M300 90 V112 M212 258 C236 234 238 206 238 178 A62 62 0 0 1 362 178 C362 206 364 234 388 258 Z" />
        <g transform={`rotate(${-sw * 1.4} 300 200)`}><D f={f} t={5} dur={8} c={GOLD} d="M276 276 A25 25 0 0 0 324 276" /></g>
      </g>
      {[0, 1].map((i) => { const p = ((g - 2 - i * 7) % 24) / 24; if (g < 2 + i * 7) return null; const r = 40 + p * 46;
        return <g key={i} stroke={GOLD} opacity={(1 - p) * 0.8} strokeWidth={4}><path d={`M${212 - r * .5} ${190 - r * .7} Q${190 - r * .75} 190 ${212 - r * .5} ${190 + r * .7}`} /><path d={`M${388 + r * .5} ${190 - r * .7} Q${410 + r * .75} 190 ${388 + r * .5} ${190 + r * .7}`} /></g>; })}
    </>;
  }}</Box>
);
export const Notebooks = () => (
  <Box from={26.5} to={29.15}>{(f) => <>
    {[0, 1, 2, 3, 4].map((i) => {
      const p = ramp(f, 3 + i * 10, 13), w = 270 - (i % 2) * 22, x = 300 - w / 2 + [0, 12, -8, 9, -4][i], y = 300 - i * 44;
      return <g key={i} opacity={p} transform={`translate(0 ${(1 - p) * -46}) rotate(${[0, -1.2, 1.4, -0.8, 1.8][i] * p} 300 ${y})`}>
        <rect x={x} y={y - 38} width={w} height={38} rx={7} fill={NAVY} fillOpacity={0.82} stroke={i === 4 ? GOLD : WHITE} />
        <path d={`M${x + 30} ${y - 38} V${y}`} stroke={GOLD} strokeWidth={3} /><path d={`M${x + 56} ${y - 25} H${x + w - 16} M${x + 56} ${y - 13} H${x + w - 16}`} strokeWidth={2} opacity={0.4} />
      </g>;
    })}
    <D f={f} t={0} c={GOLD} d="M130 303 H470" />
  </>}</Box>
);
export const Evening = () => (
  <Box from={30.0} to={33.05}>{(f) => <>
    <defs><radialGradient id="lamp" cx="50%" cy="0%" r="100%"><stop offset="0%" stopColor={GOLD} stopOpacity=".5" /><stop offset="100%" stopColor={GOLD} stopOpacity="0" /></radialGradient></defs>
    <path d="M432 148 L330 304 H560 L500 148 Z" fill="url(#lamp)" stroke="none" opacity={ramp(f, 22, 12)} />
    <D f={f} t={0} dur={12} d="M70 306 H550" c={GOLD} />
    <D f={f} t={2} dur={18} d="M130 280 V138 A10 10 0 0 1 140 128 H350 A10 10 0 0 1 360 138 V280 M104 304 L130 280 H360 L386 304" />
    <D f={f} t={8} dur={16} d="M462 304 V214 L520 160 L480 118 M440 304 H486 M432 150 L462 98 L502 130 Z" />
    {[0, 1, 2, 3].map((i) => <g key={i}>
      <D f={f} t={34 + i * 12} dur={9} c={GOLD} d={`M160 ${164 + i * 29} l6 7 l12 -14`} />
      <D f={f} t={30 + i * 12} dur={11} d={`M198 ${163 + i * 29} H${[322, 296, 330, 280][i]}`} />
    </g>)}
  </>}</Box>
);
const Card = ({ f, t, y, text }: { f: number; t: number; y: number; text?: string }) => {
  const p = ramp(f, t, 11); if (f < t) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 132, borderRadius: 34, background: "rgba(248,247,244,.93)", boxShadow: "0 12px 40px rgba(8,14,26,.4)", opacity: p, transform: `translateY(${(1 - p) * -34}px) scale(${0.95 + 0.05 * p})`, display: "flex", alignItems: "center", padding: "0 28px", gap: 24, color: NAVY, fontFamily: SANS }}>
      <div style={{ width: 76, height: 76, borderRadius: 19, background: NAVY, display: "grid", placeItems: "center", flexShrink: 0 }}>
        <svg width={46} height={46} viewBox="0 0 46 46"><path d="M23 6 C12 6 5 12.5 5 21 C5 26 7.8 30.3 12 33 L10.5 40 L18.5 35.6 C20 35.9 21.5 36 23 36 C34 36 41 29.5 41 21 C41 12.5 34 6 23 6 Z" fill={GOLD} /></svg>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 27, fontWeight: 600, opacity: 0.55, display: "flex", justifyContent: "space-between" }}><span>Хабарлама</span><span>қазір</span></div>
        {text ? <div style={{ fontSize: 39, fontWeight: 600, letterSpacing: "-0.01em" }}>{text}</div>
          : <div style={{ height: 15, width: "62%", borderRadius: 8, background: NAVY, opacity: 0.2, marginTop: 14 }} />}
      </div>
    </div>
  );
};
export const Night = () => {
  const f = useCurrentFrame(), a = at(34.02), b = at(39.4);
  if (f < a || f > b) return null;
  const mid = at(35.55), m = ramp(f, mid, 9);
  const digit = (s: string, o: number, y: number) => <div style={{ position: "absolute", inset: 0, opacity: o, transform: `translateY(${y}px)` }}>{s}</div>;
  return (
    <div style={{ position: "absolute", left: 200, width: 680, top: 236, opacity: life(f, a, b, 8, 8) }}>
      <div style={{ position: "relative", height: 128, textAlign: "center", fontFamily: SANS, fontWeight: 300, fontSize: 116, lineHeight: "120px", color: WHITE, fontVariantNumeric: "tabular-nums", textShadow: "0 4px 30px rgba(8,14,26,.7)" }}>
        {digit("23:00", 1 - m, -14 * m)}{digit("00:00", m, 14 * (1 - m))}
      </div>
      <div style={{ position: "absolute", top: 142, left: 0, right: 0 }}>
        {/* жаңа хабарламалар алдыңғысының артына қабаттасады */}
        {[38.05, 37.5, 36.95].map((t, i) => { const p = ramp(f, at(t), 11), k = 3 - i;
          return f < at(t) ? null : <div key={t} style={{ position: "absolute", left: k * 20, right: k * 20, top: k * 21 * p, height: 132, borderRadius: 34, background: `rgba(${[0, 226, 200, 172][k]},${[0, 226, 202, 176][k]},${[0, 226, 206, 184][k]},.96)`, opacity: p }} />; })}
        <Card f={f} t={at(34.62)} y={0} text="Апай, үйге не берді?" />
      </div>
    </div>
  );
};
export const Share = () => {
  const f = useCurrentFrame() - at(47.2);
  if (f < 0) return null;
  const fly = ramp(f, 22, 18), back = Math.sin(fly * Math.PI);
  return (
    <svg viewBox="0 0 100 100" width={104} height={104} fill="none" stroke={GOLD} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round"
      style={{ transform: `translate(${back * 16}px, ${-back * 16}px) rotate(${-back * 6}deg)`, filter: "drop-shadow(0 3px 12px rgba(8,14,26,.6))" }}>
      <D f={f} t={0} dur={18} d="M90 12 L10 42 L44 56 L58 90 Z M90 12 L44 56" />
    </svg>
  );
};
export const Heart = () => <svg viewBox="0 0 24 24" width={56} height={56} style={{ display: "inline-block", verticalAlign: "-9px", marginLeft: 14 }}><path fill={WHITE} d="M12 21 C5 15.4 2 12 2 8 A5.2 5.2 0 0 1 12 5.8 A5.2 5.2 0 0 1 22 8 C22 12 19 15.4 12 21 Z" /></svg>;
