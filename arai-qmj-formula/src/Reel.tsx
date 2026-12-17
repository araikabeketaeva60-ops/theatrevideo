import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {MEDIA} from './BrandTheme';
import {Background, Vignette} from './components/Background';
import {ProgressBar} from './components/ProgressBar';
import {Subtitle} from './components/Subtitle';
import timeline from './data/timeline.json';
import {ensureFonts} from './fonts';
import {CTA} from './scenes/CTA';
import {ExpertPosition} from './scenes/ExpertPosition';
import {FormulaIntro} from './scenes/FormulaIntro';
import {Hook} from './scenes/Hook';
import {Part01} from './scenes/Part01';
import {Part02} from './scenes/Part02';
import {Part03} from './scenes/Part03';
import {Part04} from './scenes/Part04';
import {Part05} from './scenes/Part05';
import {Part06} from './scenes/Part06';
import {Result} from './scenes/Result';
import {WrongPrompt} from './scenes/WrongPrompt';
import type {Cue} from './subtitles';

export type ReelProps = {
  withMusic: boolean;
  variant: 'A' | 'B';
  /** B only: length (frames) of the supplied B-hook voice-over, and its cues. */
  hookBFrames?: number;
  hookBCues?: Cue[];
};

const SCENES: Record<string, React.FC<{dur: number}>> = {
  Hook,
  WrongPrompt,
  FormulaIntro,
  Part01,
  Part02,
  Part03,
  Part04,
  Part05,
  Part06,
  Result,
  ExpertPosition,
  CTA,
};

type Scene = {name: string; from: number; dur: number};

/** Scene list for a variant: B only changes the hook (single A/B variable). */
export const buildTimeline = (variant: 'A' | 'B', hookBFrames?: number) => {
  const base = timeline.scenes as Scene[];
  const hookA = base[0].dur;
  const shift = variant === 'B' && hookBFrames ? hookBFrames - hookA : 0;
  const scenes = base.map((s, i) => (i === 0 ? {...s, dur: s.dur + shift} : {...s, from: s.from + shift}));
  return {scenes, shift, hookA, total: timeline.durationInFrames + shift};
};

export const Reel: React.FC<ReelProps> = ({withMusic, variant, hookBFrames, hookBCues}) => {
  ensureFonts();
  const {scenes, shift, hookA} = buildTimeline(variant, hookBFrames);
  const at = (n: string) => scenes.find((s) => s.name === n)!.from;
  const fps = timeline.fps;
  const mainCues = (timeline.cues as Cue[]).filter((c) => variant === 'A' || c.start * fps >= hookA - 1);
  const cues: Cue[] =
    variant === 'B'
      ? [...(hookBCues ?? []), ...mainCues.map((c) => ({...c, start: c.start + shift / fps, end: c.end + shift / fps}))]
      : mainCues;
  return (
    <AbsoluteFill>
      <Background />
      {scenes.map((s) => {
        const S = SCENES[s.name];
        return (
          <Sequence key={s.name} from={s.from} durationInFrames={s.dur} name={s.name}>
            {s.name === 'Hook' ? <Hook dur={s.dur} variant={variant} /> : <S dur={s.dur} />}
          </Sequence>
        );
      })}
      <Vignette />
      <ProgressBar activeAt={['Part01', 'Part02', 'Part03', 'Part04', 'Part05', 'Part06'].map(at)} showFrom={at('FormulaIntro')} hideAt={at('ExpertPosition')} />
      <Subtitle cues={cues} />

      {/* ---- audio ---- */}
      {variant === 'A' || !MEDIA.hookB.voiceover ? (
        <Audio src={staticFile(MEDIA.voiceover)} />
      ) : (
        <>
          <Audio src={staticFile(MEDIA.hookB.voiceover)} />
          <Sequence from={hookA + shift}>
            <Audio src={staticFile(MEDIA.voiceover)} startFrom={hookA} />
          </Sequence>
        </>
      )}
      {withMusic ? (
        <Sequence from={0}>
          <Audio src={staticFile(MEDIA.music)} volume={1} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
