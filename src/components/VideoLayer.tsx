import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import edit from '../data/edit.json';
import {color, inOut, ramp} from '../BrandTheme';
import {at, seg, segments} from '../timeline';

/** 1080×1920 кадрдағы автордың орны (graded файлда) */
const HAIR_Y = 717;
const FACE_X = 612;
const HAIR_TARGET = 588;

/** [басталу кадры, бастапқы масштаб, соңғы масштаб] */
const SHOTS: [number, number, number][] = [
  [0, 1.12, 1.176],
  [seg('task').from, 1.24, 1.26],
  [seg('order').from, 1.12, 1.14],
  [seg('goals').from, 1.24, 1.26],
  [seg('calm').from, 1.14, 1.17],
  [seg('step').from, 1.26, 1.3],
  [seg('save').from, 1.12, 1.15],
  [seg('follow').from, 1.22, 1.25],
  [at(41.32), 1.12, 1.15],
];

export const SPLIT_IN = at(18.38);
export const SPLIT_OUT = seg('daily').end - 5;
const PANEL = {x: 60, y: 120, w: 960, h: 690, r: 36};

export const splitProgress = (f: number) => ramp(f, SPLIT_IN, 15, inOut) * (1 - ramp(f, SPLIT_OUT, 13, inOut));

export const VideoLayer = () => {
  const f = useCurrentFrame();
  const i = SHOTS.reduce((a, s, k) => (f >= s[0] ? k : a), 0);
  const end = SHOTS[i + 1]?.[0] ?? segments[segments.length - 1].from + 200;
  const s = interpolate(f, [SHOTS[i][0], end], [SHOTS[i][1], SHOTS[i][2]], {extrapolateRight: 'clamp'});
  const x = Math.min(0, Math.max(1080 - 1080 * s, 545 - FACE_X * s));
  const y = Math.max(1920 - 1920 * s, HAIR_TARGET - HAIR_Y * s);

  const p = splitProgress(f);
  const mix = (a: number, b: number) => a + (b - a) * p;
  const S = mix(s, 0.95);
  const X = mix(x, -6);
  const Y = mix(y, 172 - HAIR_Y * 0.95);
  const box = {left: mix(0, PANEL.x), top: mix(0, PANEL.y), width: mix(1080, PANEL.w), height: mix(1920, PANEL.h)};

  return (
    <AbsoluteFill style={{backgroundColor: color.ivory}}>
      <div style={{position: 'absolute', ...box, borderRadius: PANEL.r * p, overflow: 'hidden', boxShadow: `0 30px 70px rgba(16,28,48,${0.2 * p})`}}>
        <div style={{position: 'absolute', left: -box.left, top: -box.top, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${X}px, ${Y}px) scale(${S})`}}>
          {segments.map((g) => (
            <Sequence key={g.id} from={g.from} durationInFrames={g.duration} layout="none">
              <OffthreadVideo src={staticFile(edit.source)} trimBefore={g.trim} muted style={{width: 1080, height: 1920}} />
            </Sequence>
          ))}
        </div>
        {/* Мәтін оқылуы үшін жоғарғы және төменгі жұмсақ көлеңке */}
        <AbsoluteFill style={{opacity: 1 - p, background: 'linear-gradient(180deg, rgba(16,28,48,.80) 0px, rgba(16,28,48,.68) 320px, rgba(16,28,48,.34) 500px, rgba(16,28,48,0) 660px, rgba(16,28,48,0) 1290px, rgba(16,28,48,.44) 1480px, rgba(16,28,48,.54) 1920px)'}} />
      </div>
    </AbsoluteFill>
  );
};
