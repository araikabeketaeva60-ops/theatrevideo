import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {MUSIC, SCENES, SFX, TOTAL, VO_VOLUME, VOICEOVER} from './config/timeline';
import {musicVolumeAt} from './components/AudioDucking';
import {FilmGrain} from './components/FilmGrain';
import {IntroScene} from './scenes/IntroScene';
import {FlagCeremonyScene} from './scenes/FlagCeremonyScene';
import {BackstageScene} from './scenes/BackstageScene';
import {PerformanceScene} from './scenes/PerformanceScene';
import {AwardScene} from './scenes/AwardScene';
import {ClimaxScene} from './scenes/ClimaxScene';
import {FinalTitleScene} from './scenes/FinalTitleScene';

const SCENE_COMPONENTS: Record<(typeof SCENES)[number]['id'], React.FC> = {
  intro: IntroScene,
  flag: FlagCeremonyScene,
  backstage: BackstageScene,
  performance: PerformanceScene,
  award: AwardScene,
  climax: ClimaxScene,
  final: FinalTitleScene,
};

/** The film: 7 scenes, score with ducking, narration, sound design, global grain. */
export const Independence35: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    {SCENES.map((s) => {
      const C = SCENE_COMPONENTS[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.name}>
          <C />
        </Sequence>
      );
    })}
    <FilmGrain opacity={0.085} />

    {/* ── AUDIO ── */}
    <Sequence name="Music · original score" durationInFrames={TOTAL}>
      <Audio src={staticFile(MUSIC.file)} volume={(f) => musicVolumeAt(f)} />
    </Sequence>
    {VOICEOVER.map((v) => (
      <Sequence key={v.id} from={v.from} durationInFrames={v.dur} name={`VO ${v.id}`}>
        <Audio src={staticFile(v.file)} volume={VO_VOLUME} />
      </Sequence>
    ))}
    {SFX.map((s, i) => (
      <Sequence key={i} from={s.at} durationInFrames={TOTAL - s.at} name={`SFX ${s.file.split('/').pop()}`}>
        <Audio
          src={staticFile(s.file)}
          volume={(f) =>
            s.fadeOut
              ? s.vol * interpolate(f + s.at, s.fadeOut, [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
              : s.vol
          }
        />
      </Sequence>
    ))}
  </AbsoluteFill>
);
