import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {color, inOut, ramp} from '../BrandTheme';
import {at} from '../timeline';
import {Icon} from './Icons';
import {SPLIT_OUT, toPanel} from './VideoLayer';

/**
 * Әр карточка автордың саусағы нұсқаған жерден шығады.
 * tip: саусақ ұшының орны (graded бейненің 1080×1920 координаталары), t: сол сәттің бастапқы секунды.
 */
const CARDS = [
  {t: 19.1, tip: [1069, 1145], x: 752, w: 298, no: '01', title: ['ҮШ БАСЫМ', 'МАҚСАТ'], icon: 'target'},
  {t: 20.8, tip: [230, 807], x: 30, w: 356, no: '02', title: ['АЙЛЫҚ', 'ҚАДАМДАР'], icon: 'calendar'},
  {t: 22.52, tip: [165, 1063], x: 30, w: 356, no: '03', title: ['КҮНДЕЛІКТІ', 'ӘРЕКЕТТЕР'], icon: 'check'},
] as const;
const H = 202;
const GAP = 12; // карточканың төменгі шеті мен саусақ ұшының арасы

export const StrategyCards = () => {
  const f = useCurrentFrame();
  const out = ramp(f, SPLIT_OUT - 3, 8);
  if (f < at(CARDS[0].t) - 6 || out === 1) return null;
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      {CARDS.map((c) => {
        const s = at(c.t) - 2;
        const p = ramp(f, s, 10);
        const [tx, ty] = toPanel(c.tip[0], c.tip[1]);
        return (
          <div key={c.no} style={{position: 'absolute', left: c.x, top: ty - GAP - H, width: c.w, height: H, borderRadius: 28, backgroundColor: color.navy, border: '1.5px solid rgba(214,181,122,.55)', boxShadow: '0 24px 50px rgba(16,28,48,.32)', padding: '22px 25px', boxSizing: 'border-box', overflow: 'hidden', opacity: p, transformOrigin: `${tx - c.x}px ${H + GAP}px`, transform: `scale(${0.82 + 0.18 * p})`}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 46}}>
              <span style={{fontSize: 34, fontWeight: 600, color: color.gold}}>{c.no}</span>
              <Icon name={c.icon} size={46} />
            </div>
            <div style={{marginTop: 12, fontSize: 43, lineHeight: 1.08, fontWeight: 700, letterSpacing: '-0.01em', color: color.white, whiteSpace: 'nowrap'}}>
              {c.title.map((l) => <div key={l}>{l}</div>)}
            </div>
            <div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: '100%', backgroundColor: color.gold, transformOrigin: '0 50%', transform: `scaleX(${ramp(f, s + 6, 20, inOut)})`}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
