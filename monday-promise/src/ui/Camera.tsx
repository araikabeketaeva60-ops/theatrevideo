import React from 'react';
import {AbsoluteFill, Freeze, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CUTS, T} from '../timeline';
import {keyframes, lin} from './anim';

// Бет орталығы (1080x1920 кадрдағы) – zoom осы нүктеге қарай жасалады, бет кадрдан шықпайды
const FACE_X = 450;
const FACE_Y = 1150;

// Сахна бойынша «виртуалды камера» (digital zoom)
const ZOOM: [number, number][] = [
  [0, 1.0],
  [0.32, 1.06], // жылдам cinematic punch-in
  [2.42, 1.1], // 100% → 110%
  [2.44, 1.0],
  [5.9, 1.0],
  [6.95, 1.0],
  [7.15, 1.14], // реакцияға punch-in
  [8.22, 1.15],
  [8.24, 1.0],
  [17.55, 1.075], // баяу, жұмсақ cinematic zoom
  [17.6, 1.02],
  [26.55, 1.04],
  [26.6, 1.0],
  [29.5, 1.08], // мақсат – жұмсақ жақындау
  [29.55, 1.02],
  [43.7, 1.05],
  [47.0, 1.1],
  [48.5, 1.1],
  [49.3, 1.0], // loop: соңы басындағы кадрға оралады
];

export const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // Jump-cut нүктелерінде кезектескен punch-in (кесуді жасырады)
  let seg = 0;
  for (let i = 0; i < CUTS.length; i++) if (t >= CUTS[i] - 1e-3) seg = i;
  const cutZoom = seg >= 4 && seg % 2 === 1 ? 1.04 : 1.0;
  const z = keyframes(t, ZOOM) * cutZoom;

  // Түстік реңк: сәрсенбі – жеңіл desaturation, декрет – жылырақ
  const desat = lin(t, [T.wed + 0.05, T.wed + 0.3, T.decret - 0.25, T.decret], [0, 0.62, 0.62, 0]);
  const warm = lin(t, [T.decret, T.decret + 0.8, T.teach - 0.5, T.teach + 0.3], [0, 1, 1, 0]);
  const filter = `grayscale(${desat}) sepia(${0.04 + warm * 0.1}) saturate(${1.03 + warm * 0.07}) contrast(${1 + desat * 0.06})`;

  // «УӘДЕ» сөзінде өте қысқа freeze-frame
  const uadeF = Math.round(T.uade * fps);
  const freeze = frame >= uadeF && frame < uadeF + 4;

  const video = (
    <OffthreadVideo src={staticFile('base.mp4')} muted style={{width: 1080, height: 1920}} />
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#101C30'}}>
      <AbsoluteFill
        style={{
          transform: `scale(${z})`,
          transformOrigin: `${FACE_X}px ${FACE_Y}px`,
          filter,
        }}
      >
        <Freeze frame={uadeF} active={freeze}>
          {video}
        </Freeze>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Жылы жарық, терезе жарығын жұмсарту, vignette және жоғарғы навигациялық градиент */
export const Atmosphere: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const warm = lin(t, [T.decret, T.decret + 0.8, T.teach - 0.5, T.teach + 0.3], [0, 1, 1, 0]);
  const leak = 0.5 + 0.5 * Math.sin(t * 0.9);
  // Терезе (жоғарғы ақ аймақ) графика үшін сәл қоюланады
  const topDark = 0.5;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* жоғарғы бөлік: ашық терезе жарығын басып, мәтінге контраст береді */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(16,28,48,${topDark + 0.15}) 0%, rgba(16,28,48,${topDark}) 28%, rgba(16,28,48,${topDark * 0.55}) 42%, rgba(16,28,48,0) 52%)`,
        }}
      />
      {/* жылы light leak (терезеден түскен күн сәулесі) */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 45% at 95% 8%, rgba(255,190,120,${0.22 + 0.1 * leak}) 0%, rgba(255,170,90,0) 70%)`,
          mixBlendMode: 'screen',
        }}
      />
      {/* декрет бөліміндегі жылырақ grading */}
      <AbsoluteFill style={{background: 'rgba(255,170,100,1)', mixBlendMode: 'soft-light', opacity: 0.08 + warm * 0.12}} />
      {/* төменгі бөлік: субтитр оқылуы үшін */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(0deg, rgba(10,16,28,0.55) 0%, rgba(10,16,28,0.25) 22%, rgba(10,16,28,0) 36%)',
        }}
      />
      {/* жұмсақ vignette */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 85% 70% at 45% 58%, rgba(0,0,0,0) 55%, rgba(8,12,22,0.55) 100%)',
        }}
      />
      {/* жеңіл пленка дәні */}
      <AbsoluteFill
        style={{
          opacity: 0.05,
          backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 8}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`,
          mixBlendMode: 'overlay',
        }}
      />
    </AbsoluteFill>
  );
};
