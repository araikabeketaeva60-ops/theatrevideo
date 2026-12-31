import {useCurrentFrame} from 'remotion';
import {color, enter, ramp} from '../BrandTheme';
import {captionTrack} from '../timeline';
import {splitProgress} from './VideoLayer';

export const SubtitleEngine = () => {
  const f = useCurrentFrame();
  const i = captionTrack.findIndex((c) => c.display && f >= c.from - 1 && f < c.to);
  if (i < 0) return null;
  const c = captionTrack[i];
  const light = splitProgress(f) > 0.75; // ашық фондағы субтитр
  const p = ramp(f, c.from - 1, 8) * (1 - ramp(f, c.to - 3, 3));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: light ? 1424 : 1408, height: 140, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', fontSize: 56, lineHeight: 1.22, fontWeight: 600, color: light ? color.navy : color.white, textShadow: light ? 'none' : '0 2px 18px rgba(16,28,48,.55)', ...enter(p)}}>
      {c.lines.map((l) => (
        <div key={l} style={{whiteSpace: 'nowrap'}}>
          {l.split(' ').map((w, k) => {
            const hot = c.accent.includes(w);
            // Ivory фонда алтын мәтін оқылмайды, сондықтан екпін қалыңдықпен және алтын сызықпен беріледі
            const style = !hot ? {} : light ? {fontWeight: 800, boxShadow: `inset 0 -8px 0 ${color.gold}`} : {color: color.gold, fontWeight: 700};
            return <span key={k} style={style}>{w}{k < l.split(' ').length - 1 ? ' ' : ''}</span>;
          })}
        </div>
      ))}
    </div>
  );
};
