import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {color, enter, inOut, ramp, safe} from '../BrandTheme';
import {at, seg} from '../timeline';
import {MotionTypography} from './MotionTypography';

const START = seg('role').from;
const END = seg('ten').end;
const SHOT_W = 900;
const SHOT_H = Math.round((SHOT_W * 785) / 706);

/** Скриншоттағы нақты фразаны астын сызып белгілейді (706×785 координаталар) */
const Underline = ({x, y, w, from}: {x: number; y: number; w: number; from: number}) => {
  const k = SHOT_W / 706;
  return <div style={{position: 'absolute', left: x * k, top: y * k, width: w * k, height: 5, borderRadius: 3, backgroundColor: color.gold, transformOrigin: '0 50%', transform: `scaleX(${ramp(useCurrentFrame(), from, 11, inOut)})`}} />;
};

export const PromptReveal = () => {
  const f = useCurrentFrame();
  if (f < START - 7 || f >= END + 8) return null;
  const cover = ramp(f, START - 7, 11, inOut);
  const leave = ramp(f, END - 5, 12, inOut);
  const swap = ramp(f, seg('ten').from - 2, 11, inOut);
  const ten = ramp(f, at(13.2), 9);
  const drift = interpolate(f, [START, END], [0, -14]);
  const phrases = [
    {from: 0, text: 'Сен менің жеке стратегімсің.'},
    {from: at(10.52), text: 'Өмірімнің маңызды салалары бойынша'},
    {from: at(12.96), text: 'маған он сұрақ қой.'},
    {from: 1e6, text: 'Әр сұрақты кезекпен қой.'},
  ];
  return (
    <AbsoluteFill style={{clipPath: `inset(${(1 - cover) * 100}% 0 ${leave * 100}% 0)`, backgroundColor: color.ivory}}>
      <AbsoluteFill style={{background: 'radial-gradient(900px 700px at 50% 42%, #FFFFFF 0%, rgba(255,255,255,0) 100%)'}} />

      {/* 1. ChatGPT-дегі нақты промпт */}
      <AbsoluteFill style={{opacity: 1 - swap, transform: `translateY(${-40 * swap}px)`}}>
        <MotionTypography top={260} size={78} tone={color.navy} lines={[{from: at(8.85), content: 'ЖЕКЕ СТРАТЕГ'}]} />
        <div style={{position: 'absolute', left: 90, top: 400, width: SHOT_W, height: SHOT_H, borderRadius: 32, overflow: 'hidden', border: `2px solid ${color.gold}`, boxShadow: '0 40px 90px rgba(16,28,48,.24)', transform: `translateY(${(1 - cover) * 60 + drift}px)`}}>
          <Img src={staticFile('images/chatgpt-prompt.png')} style={{width: '100%', height: '100%'}} />
          <Underline x={234} y={326} w={316} from={at(8.85)} />
        </div>
      </AbsoluteFill>

      {/* 2. Промпт карточкасы, айтылған бөлігі анық көрінеді */}
      <AbsoluteFill style={{opacity: swap, perspective: 1600}}>
        <div style={{position: 'absolute', left: 80, right: 80, top: 760, padding: '58px 60px 64px', borderRadius: 32, backgroundColor: '#FDFBF7', border: `2px solid ${color.gold}`, boxShadow: '0 44px 90px rgba(16,28,48,.18), 0 6px 18px rgba(16,28,48,.06)', color: color.navy, fontSize: 52, lineHeight: 1.32, fontWeight: 600, transform: `translateY(${(1 - swap) * 60 + drift - 200 * (1 - ramp(f, at(13.0), 14, inOut))}px) rotateX(${(1 - swap) * 7}deg)`}}>
          <div style={{fontSize: 30, fontWeight: 500, color: color.graphite, opacity: 0.7, marginBottom: 26}}>Промпт</div>
          {phrases.map((p) => <span key={p.text} style={{opacity: 0.28 + 0.72 * ramp(f, p.from, 9)}}>{p.text} </span>)}
        </div>
        <div style={{position: 'absolute', top: safe.top + 5, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 34, color: color.navy, ...enter(ten, 26)}}>
          <span style={{fontSize: 400, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.05em', color: color.gold}}>10</span>
          <span style={{fontSize: 80, fontWeight: 800}}>СҰРАҚ</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** «Кезекпен»: 10 сұрақтың прогресс индикаторы */
export const OrderIndicator = () => {
  const f = useCurrentFrame();
  const s = seg('order');
  const p = ramp(f, s.from + 5, 9) * (1 - ramp(f, s.end - 6, 6));
  if (f < s.from || p === 0) return null;
  const n = interpolate(f, [at(15.0), at(16.45)], [0, 10], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: safe.top + 30, padding: '40px 48px 44px', borderRadius: 30, backgroundColor: color.navy, border: '1.5px solid rgba(214,181,122,.55)', boxShadow: '0 26px 60px rgba(16,28,48,.35)', ...enter(p, 18)}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', color: color.white}}>
        <span style={{fontSize: 62, fontWeight: 800}}>КЕЗЕКПЕН</span>
        <span style={{fontSize: 36, fontWeight: 500, fontVariantNumeric: 'tabular-nums'}}><b style={{color: color.gold}}>{Math.max(1, Math.ceil(n))}</b> / 10</span>
      </div>
      <div style={{display: 'flex', gap: 12, marginTop: 34}}>
        {Array.from({length: 10}, (_, i) => (
          <div key={i} style={{flex: 1, height: 10, borderRadius: 5, backgroundColor: 'rgba(248,245,239,.18)', overflow: 'hidden'}}>
            <div style={{height: '100%', width: `${Math.min(1, Math.max(0, n - i)) * 100}%`, backgroundColor: color.gold}} />
          </div>
        ))}
      </div>
    </div>
  );
};
