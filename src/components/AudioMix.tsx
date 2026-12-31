import React from 'react';
import {Audio, staticFile} from 'remotion';
import timeline from '../timeline.json';

const {fps, voice} = timeline;
const spans = voice.map((v) => [v.at, v.at + (v.end - v.src) * fps]);

/** 1 while the author speaks; opens 5 frames ahead, recovers over 16. */
const speaking = (f: number) =>
  Math.max(...spans.map(([a, b]) => (f < a ? Math.max(0, 1 - (a - f) / 5) : f > b ? Math.max(0, 1 - (f - b) / 16) : 1)));

export const AudioMix: React.FC = () => (
  <>
    <Audio src={staticFile('audio/voice.wav')} />
    <Audio src={staticFile('audio/music.wav')} volume={(f) => 0.62 - 0.34 * speaking(f)} />
    <Audio src={staticFile('audio/foley.wav')} volume={(f) => 0.8 - 0.35 * speaking(f)} />
  </>
);
