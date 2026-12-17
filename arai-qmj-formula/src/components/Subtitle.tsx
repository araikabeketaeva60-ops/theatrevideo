import React, {useMemo} from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, ROW, rgba} from '../BrandTheme';
import {Cue, paginate} from '../subtitles';

/** Burned-in Kazakh subtitles: Noto Sans SemiBold 50 px, ivory on translucent dark, gold key words. */
export const Subtitle: React.FC<{cues: Cue[]; bottom?: number}> = ({cues, bottom = ROW.subtitleBottom}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pages = useMemo(() => paginate(cues), [cues]);
  const page = pages.find((p) => t >= p.start && t < p.end);
  if (!page) return null;
  const local = (t - page.start) * fps;
  const outIn = (page.end - t) * fps;
  const op = Math.min(interpolate(local, [0, 4], [0, 1], {extrapolateRight: 'clamp'}), interpolate(outIn, [0, 3], [0, 1], {extrapolateRight: 'clamp'}));
  const rise = interpolate(local, [0, 6], [14, 0], {extrapolateRight: 'clamp'});
  // word-by-word reveal of emphasis colour (karaoke-lite) following the speech rate
  const words = page.lines.flat();
  const perWord = ((page.end - page.start) * fps) / Math.max(words.length, 1);
  let idx = 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 1920 - bottom,
        display: 'flex',
        justifyContent: 'center',
        opacity: op,
        transform: `translateY(${rise}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 940,
          padding: '14px 30px 16px',
          borderRadius: 22,
          background: rgba('#05080F', 0.62),
          backdropFilter: 'blur(10px)',
          border: `1px solid ${rgba(C.ivory, 0.08)}`,
          textAlign: 'center',
        }}
      >
        {page.lines.map((line, li) => (
          <div
            key={li}
            style={{
              fontFamily: F.caption,
              fontWeight: 600,
              fontSize: 50,
              lineHeight: 1.28,
              color: C.ivory,
              whiteSpace: 'nowrap',
              letterSpacing: 0.2,
            }}
          >
            {line.map((w, wi) => {
              const k = idx++;
              const isGold = page.gold.includes(w);
              const spoken = local >= k * perWord;
              return (
                <span key={wi} style={{color: isGold && spoken ? C.gold : isGold ? rgba(C.gold, 0.75) : C.ivory}}>
                  {w}
                  {wi < line.length - 1 ? ' ' : ''}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
