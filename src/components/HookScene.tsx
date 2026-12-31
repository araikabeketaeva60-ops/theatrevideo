import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {color, enter, ramp, safe} from '../BrandTheme';
import {at, seg} from '../timeline';
import {Gold, MotionTypography} from './MotionTypography';

/** Жіңішке сызықты 12 айлық тор: 2027 күнтізбесіне меңзейді */
const CalendarGrid = () => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, 100], [10, -10]);
  return (
    <svg width="1000" height="420" viewBox="0 0 1000 420" style={{position: 'absolute', left: 40, top: 180, transform: `translateY(${drift}px)`, opacity: 0.32}}>
      {Array.from({length: 12}, (_, i) => {
        const p = ramp(f, 2 + i * 2, 12);
        return (
          <g key={i} opacity={p} transform={`translate(${(i % 4) * 252}, ${Math.floor(i / 4) * 142})`} stroke={color.ivory} strokeWidth="1.5" fill="none">
            <rect x="1" y="1" width="236" height="126" rx="12" />
            <path d="M1 30H237" />
            {Array.from({length: 21}, (_, d) => <circle key={d} cx={28 + (d % 7) * 30} cy={52 + Math.floor(d / 7) * 25} r="2" fill={color.ivory} stroke="none" />)}
          </g>
        );
      })}
    </svg>
  );
};

export const HookScene = () => {
  const f = useCurrentFrame();
  const out = 1 - ramp(f, seg('hook').end - 4, 5);
  const pill = ramp(f, seg('task').from + 5, 9) * (1 - ramp(f, seg('task').end - 6, 6));
  return (
    <AbsoluteFill>
      {f < seg('hook').end + 2 && (
        <AbsoluteFill style={{opacity: out}}>
          <CalendarGrid />
          <MotionTypography size={96} lines={[
            // Мұқаба кадры бос болмауы үшін бірінші жол 0-кадрдан көрінеді
            {from: -7, content: <><Gold>2027</Gold> ЖЫЛҒА</>},
            {from: at(2.96), content: 'МАҚСАТ ЖАЗУҒА'},
            {from: at(3.86), content: 'АСЫҚПАҢЫЗ'},
          ]} />
        </AbsoluteFill>
      )}
      {pill > 0 && (
        <div style={{position: 'absolute', top: safe.top + 35, left: 110, right: 110, padding: '34px 40px', borderRadius: 30, backgroundColor: color.ivory, border: `2px solid ${color.gold}`, boxShadow: '0 26px 60px rgba(16,28,48,.35)', textAlign: 'center', color: color.navy, fontSize: 50, fontWeight: 600, lineHeight: 1.25, ...enter(pill, 20)}}>
          Жаңа жылды <b style={{fontWeight: 800}}>ChatGPT</b>-мен<br />жоспарлаңыз
        </div>
      )}
    </AbsoluteFill>
  );
};
