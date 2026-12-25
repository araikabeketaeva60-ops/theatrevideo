import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, mix, prog, spr, T, UI} from '../lib';
import {Card3D} from './ui';
import {promptNodes, PROMPT, TypingAnimation} from './TypingAnimation';

/** Программная реконструкция чата (не скриншот). Светлая тема, цвета бренда. */
export const ChatGPTInterface: React.FC = () => {
  const fr = useCurrentFrame();
  const a = spr(fr, T.chat, 15, 120), leave = prog(fr, T.cards - 0.05, T.cards + 0.25);
  const typed = interpolate(fr, [T.type * 60, (T.send - 0.12) * 60], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.5, 0, 0.75, 1)});
  const sent = prog(fr, T.send, T.send + 0.35), press = Math.max(0, 1 - Math.abs(fr - T.send * 60) / 6);
  const resp = T.phraseEnd - 0.1;
  const W = 900, H = 560;
  const boxH = mix(sent, 372, 92);
  // Последние строки набора остаются видимыми: содержимое плавно едет вверх
  const scroll = interpolate(typed, [0, 0.42, 0.92], [0, 0, 324], {extrapolateRight: "clamp"});
  return <Card3D w={W} h={H} accent={C.gold} face="#FCFBF8" radius={40} depth={12} rx={mix(a, 38, 0) + Math.sin(fr / 40) * 1.2} ry={mix(a, -16, 0) + Math.cos(fr / 46) * 1.6} scale={mix(a, 0.8, 1) * (1 - 0.1 * leave)} style={{left: 90, top: 778 + mix(a, 520, 0), opacity: Math.min(1, a * 2) * (1 - leave)}}>
    <div style={{fontFamily: UI, color: '#1B2434'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 82, display: 'flex', alignItems: 'center', padding: '0 34px', borderBottom: '2px solid #ECE9E1', background: '#FCFBF8', zIndex: 3}}>
        <svg width="38" height="30" viewBox="0 0 38 30" stroke="#1B2434" strokeWidth="4" strokeLinecap="round"><path d="M3 8h32M3 22h20" /></svg>
        <div style={{fontWeight: 700, fontSize: 38, marginLeft: 24}}>ChatGPT</div>
        <div style={{marginLeft: 'auto', fontWeight: 600, fontSize: 25, color: '#6F7787', background: '#F0EDE5', borderRadius: 20, padding: '8px 20px'}}>Интерфейс үлгісі</div>
      </div>
      {/* отправленное сообщение */}
      <div style={{position: 'absolute', right: 30, top: 104, width: 690, height: 176, overflow: 'hidden', borderRadius: '34px 34px 8px 34px', background: '#EFEBE1', padding: '20px 28px', boxSizing: 'border-box', fontSize: 37, fontWeight: 500, lineHeight: 1.3, opacity: sent, transform: `translateY(${mix(sent, 230, 0)}px) scale(${mix(sent, 0.92, 1)})`}}>
        {promptNodes(PROMPT.length, '#A97B26')}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 50, background: 'linear-gradient(transparent, #EFEBE1)'}} />
      </div>
      {/* ответ */}
      {sent > 0.9 && fr < resp * 60 && <div style={{position: 'absolute', left: 36, top: 312, display: 'flex', gap: 14}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 22, height: 22, borderRadius: 11, background: C.gold, transform: `translateY(${-10 * Math.max(0, Math.sin(fr / 5 - i * 0.9))}px)`}} />)}</div>}
      {[['1. Қолдау', C.green], ['2. Орта', C.blue], ['3. Күрделі', C.gold]].map(([t, c], i) => {const p = spr(fr, resp + i * 0.09, 14, 190); return <div key={t} style={{position: 'absolute', left: 34 + i * 278, top: 312, width: 264, height: 108, borderRadius: 26, background: `${c}30`, border: `4px solid ${c}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 37, opacity: Math.min(1, p), transform: `translateY(${mix(p, 50, 0)}px)`}}>{t}</div>;})}
      {/* поле ввода */}
      <div style={{position: 'absolute', left: 26, right: 26, bottom: 26, height: boxH, borderRadius: 40, border: '3px solid #DDD8CB', background: '#fff', boxSizing: 'border-box', overflow: 'hidden', boxShadow: '0 10px 30px rgba(16,28,48,.10)'}}>
        <div style={{position: 'absolute', left: 32, right: 32, top: 24, bottom: 92, overflow: 'hidden', maskImage: `linear-gradient(rgba(0,0,0,${scroll > 2 ? 0 : 1}), #000 40px)`, opacity: 1 - prog(fr, T.send, T.send + 0.1)}}>
          <div style={{fontSize: 42, fontWeight: 500, lineHeight: 1.36, transform: `translateY(${-scroll}px)`, whiteSpace: 'pre-wrap'}}><TypingAnimation progress={typed} /></div>
        </div>
        <div style={{position: 'absolute', left: 34, bottom: 20, fontSize: 33, color: '#9BA2AF', opacity: sent, lineHeight: '46px'}}>Хабарлама жазыңыз</div>
        <div style={{position: 'absolute', right: 12, bottom: 11, width: 64, height: 64, borderRadius: 32, background: typed > 0.02 ? C.navy : '#C9C6BE', display: 'grid', placeItems: 'center', transform: `scale(${1 - 0.22 * press})`, boxShadow: `0 0 0 ${18 * press}px ${C.gold}66`}}>
          <svg width="32" height="32" viewBox="0 0 32 32" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M16 27V5M6 15L16 5l10 10" /></svg>
        </div>
      </div>
    </div>
  </Card3D>;
};
