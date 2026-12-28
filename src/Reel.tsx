import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {EngagementProgress} from './components/EngagementProgress';
import {FinalCTA, PointCTA} from './components/FinalCTA';
import {HookCups, HookText} from './components/HookSequence';
import {KineticSubtitles} from './components/KineticSubtitles';
import {PairDiscussion} from './components/PairDiscussion';
import {MethodText, PersonalBrandLowerThird} from './components/PersonalBrandLowerThird';
import {FearCup, SilenceText} from './components/SilenceSequence';
import {SoundDesignLayer} from './components/SoundDesignLayer';
import {Framed, Talk} from './components/Talk';
import {ThinkingTimer, ThinkText} from './components/ThinkingTimer';
import {FlipCup, TurnText} from './components/TurningPoint';
import {lerp} from './theme';
import {DURATION, T} from './timeline';

const linear = (t: number) => t;
/** Масштаб крупного плана автора: ступени на склейках + медленный наезд внутри фразы. */
const framing = (f: number) => {
  if (f < T.rest) return lerp(f, [T.hookFace, T.rest], [1, 1.02], linear);
  if (f < T.silence) return lerp(f, [T.rest, T.rest + 16], [1.05, 1.1]);
  if (f < T.fear) return lerp(f, [T.silence, T.fear], [1, 1.03], linear);
  if (f < T.timer) return lerp(f, [T.ask, T.timer], [1.03, 1.06], linear);
  if (f < T.then) return lerp(f, [T.think, T.then], [1.09, 1.11], linear);
  if (f < T.turn) return 1.01;
  if (f < T.forThem) return f < T.question ? 1.02 : lerp(f, [T.question, T.question + 16], [1.02, 1.09]);
  if (f < T.brand) return lerp(f, [T.forThem, T.transform], [1, 1.04], linear);
  if (f < T.save) return lerp(f, [T.brand, T.method], [1, 1.07], linear);
  return lerp(f, [T.save, T.cta], [1.03, 1.07], linear);
};

const Show: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

export const Reel: React.FC<{subtitles: boolean}> = ({subtitles}) => {
  const f = useCurrentFrame();
  // «Редакторская» раскладка: видео в верхнем окне, графика на светлом поле
  const card = f >= T.timer && f < T.think ? {h: 930, y: -262, a: T.timer} : f >= T.method && f < T.save ? {h: 1100, y: -140, a: T.method} : null;
  const h = card ? lerp(f, [card.a, card.a + 14], [1920, card.h]) : 1920;
  const cardP = card ? lerp(f, [card.a, card.a + 14], [0, 1]) : 0;
  // Полноэкранные 3D-планы закрывают автора целиком — видео под ними не декодируем
  const covered = ([[0, T.hookFace], [T.fear, T.ask], [T.pair, T.turn], [T.flip, T.forThem], [T.transform, T.brand], [T.cta, DURATION]] as const).some(([a, b]) => f >= a && f < b);
  return (
    <AbsoluteFill style={{backgroundColor: '#F7F4EF'}}>
      <div style={{position: 'absolute', width: 1080, height: h, overflow: 'hidden', borderRadius: card ? `0 0 ${44 * cardP}px ${44 * cardP}px` : 0}}>
        <Framed scale={card ? 1.0 : framing(f)} y={card ? card.y * cardP : 0} shade={card ? 1 - cardP : 1}>{covered ? null : <Talk />}</Framed>
      </div>
      <Show from={0} to={T.hookFace}><HookCups /></Show>
      <HookText />
      <SilenceText />
      <Show from={T.fear} to={T.ask}><FearCup /></Show>
      <Show from={T.timer} to={T.think}><ThinkingTimer /></Show>
      <ThinkText />
      <Show from={T.pair} to={T.turn}><PairDiscussion /></Show>
      <TurnText />
      <Show from={T.flip} to={T.forThem}><FlipCup /></Show>
      <Show from={T.transform} to={T.brand}><EngagementProgress /></Show>
      <PersonalBrandLowerThird />
      <PointCTA />
      <Show from={T.method} to={T.save}><MethodText /></Show>
      <Show from={T.cta} to={DURATION}><FinalCTA /></Show>
      {subtitles ? <KineticSubtitles /> : null}
      <Sequence from={0}><SoundDesignLayer /></Sequence>
    </AbsoluteFill>
  );
};
