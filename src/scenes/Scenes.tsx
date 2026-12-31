import React from 'react';
import {useCurrentFrame} from 'remotion';
import {MaskLines, SafeBlock} from '../components/Typography';
import {ChapterMark, PromiseCard} from '../components/PromiseNumber';
import {Shot} from '../components/Transition';
import {Sequence} from 'remotion';
import {SANS, color, enter, exit, safe} from '../theme';

const FACE = '50% 32%';

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <SafeBlock left={safe.left} bottom={safe.bottom} opacity={exit(frame, 72, 7)}>
        <MaskLines size={86} start={5} stagger={16} lines={['Биыл өзіме', 'көп уәде бермеймін.']} />
      </SafeBlock>
      <SafeBlock left={safe.left} bottom={safe.bottom + 20} opacity={exit(frame, 106, 7)}>
        <MaskLines size={100} start={74} stagger={5} lines={['ТЕК', '*ҮШЕУІН.*']} />
      </SafeBlock>
    </>
  );
};

export const PromiseOne: React.FC = () => (
  <>
    <PromiseCard n="01" ordinal="Біріншісі" ordinalAt={13} duration={48} lines={['Өз *арманыма*', 'адал болу.']} />
    <Sequence from={48} durationInFrames={98} name="mark 01"><ChapterMark n="01" duration={98} /></Sequence>
  </>
);

export const PromiseTwo: React.FC = () => (
  <>
    <PromiseCard n="02" ordinal="Екіншісі" ordinalAt={16} duration={55} mode="fade" lines={['*Өзіме* де', 'уақыт арнау.']} />
    <Sequence from={57} durationInFrames={96} name="mark 02"><ChapterMark n="02" duration={96} /></Sequence>
  </>
);

export const PromiseThree: React.FC = () => (
  <>
    <PromiseCard n="03" ordinal="Ал үшіншісі" ordinalAt={24} duration={59} lines={['Келесі жылы', 'бүгінгі өзіме', '*рақмет* айту.']} />
    <Sequence from={60} durationInFrames={118} name="mark 03"><ChapterMark n="03" duration={118} /></Sequence>
  </>
);

export const Finale: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const p = enter(frame, 62, 12);
  return (
    <SafeBlock left={safe.left} bottom={safe.bottom - 30} opacity={exit(frame, duration, 6)}>
      <MaskLines size={76} start={1} stagger={24} lines={['Биыл өзіңізге', 'қандай уәде бердіңіз?']} />
      <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 48, color: color.ivory, marginTop: 22,
        opacity: 0.92 * p, transform: `translateY(${(1 - p) * 10}px)`, textShadow: '0 2px 20px rgba(16,20,30,.6)'}}>
        Пікірге жазыңыз.
      </div>
    </SafeBlock>
  );
};

/** Every picture move in one place: slow pushes only, wider or tighter when the thought changes. */
export const Picture: React.FC = () => (
  <>
    <Shot id="hook-open" from={1.0} to={1.02} origin="50% 60%" />
    <Shot id="hook-say" from={1.0} to={1.04} origin={FACE} />
    <Shot id="hook-three" from={1.2} to={1.23} origin={FACE} />
    <Shot id="p1-write" from={1.0} to={1.05} origin="50% 50%" dissolve={8} />
    <Shot id="p1-say" from={1.02} to={1.04} origin={FACE} />
    <Shot id="p1-close" from={1.2} to={1.24} origin={FACE} />
    <Shot id="p2-book" from={1.05} to={1.0} origin="50% 50%" dissolve={10} />
    <Shot id="p2-tea" from={1.0} to={1.03} origin="50% 50%" dissolve={10} />
    <Shot id="p2-say" from={1.04} to={1.08} origin={FACE} dissolve={8} />
    <Shot id="p3-window" from={1.04} to={1.0} origin="60% 50%" dissolve={10} />
    <Shot id="p3-say" from={1.0} to={1.02} origin={FACE} dissolve={10} />
    <Shot id="p3-gaze" from={1.06} to={1.26} origin={FACE} />
    <Shot id="end-ask" from={1.06} to={1.03} origin={FACE} />
    <Shot id="end-smile" from={1.03} to={1.0} origin={FACE} dissolve={6} />
  </>
);
