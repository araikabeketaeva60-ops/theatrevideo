import {AbsoluteFill, Easing, useCurrentFrame} from 'remotion';
import {C, HEAD, mix, prog, spr, T, UI} from '../lib';
import {extrude, Stage} from './ui';

/** Ключевая фраза вырастает из интерфейса на весь экран, слово за словом вместе с голосом. */
export const PromptHighlight: React.FC = () => {
  const fr = useCurrentFrame();
  const e = Easing.bezier(0.7, 0, 0.2, 1);
  const p = prog(fr, T.phrase - 0.22, T.phrase + 0.2, e) - prog(fr, T.phraseEnd - 0.22, T.phraseEnd + 0.1, e);
  if (p <= 0) return null;
  // окно раскрывается из строки сообщения (координаты фразы в чате)
  const clip = `inset(${mix(p, 880, 0)}px ${mix(p, 130, 0)}px ${mix(p, 870, 0)}px ${mix(p, 290, 0)}px round ${mix(p, 40, 0)}px)`;
  const push = 1 + 0.05 * prog(fr, T.phrase, T.phraseEnd, Easing.linear);
  return <AbsoluteFill style={{clipPath: clip}}>
    <Stage />
    <AbsoluteFill style={{fontFamily: HEAD, fontWeight: 900, textAlign: 'center', transform: `scale(${push})`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 440, fontFamily: UI, fontSize: 46, fontWeight: 600, color: C.milk, opacity: 0.85 * prog(fr, T.phrase, T.phrase + 0.2)}}>осыны</div>
      {([['ҮШ', 330, 500, T.uch], ['ДЕҢГЕЙГЕ', 146, 850, T.dengey], ['БӨЛ', 270, 1015, T.bol]] as const).map(([t, s, top, at]) => {
        const w = spr(fr, at - 0.06, 12, 190);
        return <div key={t} style={{position: 'absolute', left: 0, right: 0, top, fontSize: s, lineHeight: 1.05, letterSpacing: -4, color: C.gold2, textShadow: extrude(Math.round(s / 20), '#8E7142'), opacity: Math.min(1, w * 2), transform: `perspective(1200px) translateZ(${mix(w, 500, 0)}px) rotateX(${mix(w, 35, 0)}deg)`}}>{t}</div>;
      })}
    </AbsoluteFill>
  </AbsoluteFill>;
};
