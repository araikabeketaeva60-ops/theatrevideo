import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {SCENES, SHOTS, SceneId, TITLES, sec} from '../config/timeline';
import {TitleLayer} from './Titles';
import {VideoLayer} from './VideoLayer';

export type Layer = 'video' | 'graphics';
export type SceneProps = {layer: Layer; titles: boolean};

/** Renders a scene's shots (video layer) or its titles (graphics layer), all on absolute film time. */
export const SceneBase: React.FC<
  SceneProps & {
    id: SceneId;
    glow?: Record<string, {x: number; y: number; strength: number; xTo?: number}>;
    videoFilter?: string;
    children?: React.ReactNode; // extra per-scene overlays (same layer)
  }
> = ({id, layer, titles, glow, videoFilter, children}) => {
  const scene = SCENES.find((s) => s.id === id)!;
  if (layer === 'video') {
    return (
      <AbsoluteFill style={{filter: videoFilter}}>
        {SHOTS.filter((s) => s.scene === id).map((s) => (
          <Sequence key={s.id} from={sec(s.start)} durationInFrames={sec(s.end - s.start)} name={`${s.id} ${s.source} @${s.srcIn}s`}>
            <VideoLayer shot={s} glow={glow?.[s.id]} />
          </Sequence>
        ))}
        {children}
      </AbsoluteFill>
    );
  }
  return (
    <>
      {titles
        ? TITLES.filter((t) => t.start >= scene.start - 0.01 && t.start < scene.end).map((t) => <TitleLayer key={t.id} title={t} />)
        : null}
      {children}
    </>
  );
};
