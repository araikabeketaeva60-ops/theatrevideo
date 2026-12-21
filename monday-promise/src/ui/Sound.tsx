import React from 'react';
import {Audio, Sequence, staticFile, useVideoConfig, interpolate} from 'remotion';
import {T} from '../timeline';

// [уақыт (сек), файл, дыбыс деңгейі] – әр эффект нақты визуалдық әрекетке байланған
export const SFX: [number, string, number][] = [
  // хук
  [0.0, 'whoosh_short', 0.35],
  [T.uade - 0.03, 'impact', 0.55], // «УӘДЕ» 3D + freeze flash
  [2.0, 'sparkle', 0.22], // light sweep
  // үш уәде
  [T.early - 0.1, 'whoosh_short', 0.3],
  [T.early + 0.05, 'alarm', 0.3], // оятқыш
  [T.early + 0.2, 'flip_digits', 0.4], // 05:59 → 06:00
  [T.book - 0.12, 'whoosh_short', 0.3], // swipe
  [T.book + 0.05, 'page_flip', 0.55],
  [T.book + 0.3, 'sparkle', 0.18],
  [T.project - 0.12, 'whoosh_short', 0.28],
  [T.project + 0.02, 'typing', 0.35],
  [T.project + 0.58, 'chime', 0.3], // 100% + жасыл белгі
  [5.3, 'pop', 0.22], // glass карточкалар
  // сәрсенбі
  [T.wed - 0.02, 'scratch', 0.5],
  [T.wed + 0.28, 'calendar_flip', 0.55],
  [T.wed + 0.58, 'calendar_flip', 0.55],
  [T.wed + 0.6, 'whoosh_short', 0.18], // карточкалар құлайды
  [T.forgot - 0.06, 'pop', 0.35], // қисық мәтін
  // декрет
  [T.decret + 0.05, 'whoosh', 0.16],
  [T.decret + 0.3, 'ticks', 0.12],
  [T.hour + 0.4, 'sparkle', 0.12],
  [13.3, 'paper_slide', 0.18],
  [14.6, 'paper_slide', 0.16],
  [15.9, 'paper_slide', 0.16],
  // мұғалімдер
  [T.teach + 0.12, 'paper_slide', 0.45],
  [T.teach + 0.42, 'paper_slide', 0.35],
  [T.lessonPlan, 'typing_long', 0.3],
  [T.lessonPlan + 1.65, 'pop', 0.3],
  [T.ourWeek, 'whoosh_short', 0.2],
  [T.noPlan, 'pop', 0.4], // «?»
  // әдіс
  [T.method, 'whoosh', 0.25],
  [T.method + 0.35, 'pencil', 0.4],
  [T.method + 1.3, 'pencil', 0.4],
  [28.55, 'sparkle', 0.35], // жұлдызша
  [28.75, 'pop', 0.3],
  [T.timer - 0.08, 'whoosh_short', 0.3],
  [T.timer + 0.1, 'ticks', 0.3],
  [T.three - 0.12, 'paper_slide', 0.45],
  [T.three + 0.1, 'pencil', 0.4],
  [T.work - 0.05, 'pop', 0.4],
  [T.work + 0.05, 'pencil', 0.3],
  [T.work + 0.5, 'pop', 0.22],
  [T.family - 0.05, 'pop', 0.4],
  [T.family + 0.05, 'pencil', 0.3],
  [T.family + 0.5, 'pop', 0.22],
  [T.self - 0.05, 'pop', 0.4],
  [T.self + 0.05, 'pencil', 0.3],
  [T.self + 0.5, 'chime', 0.3],
  [T.bonus - 0.05, 'pop', 0.35],
  [T.bonus, 'sparkle', 0.45],
  // CTA
  [T.cta - 0.12, 'whoosh', 0.25],
  [T.comment, 'notification', 0.45], // «Пікірге»
  [T.comment + 0.12, 'chime', 0.2], // терезе пайда болды
  [T.write, 'typing', 0.38], // «жаза»
  [T.send, 'send', 0.42], // «кетіңіз»
];

export const SoundDesign: React.FC = () => {
  const {fps, durationInFrames} = useVideoConfig();
  return (
    <>
      {/* дауыс – өзгертілмеген, тек шуы тазартылған */}
      <Audio src={staticFile('voice.wav')} volume={1} />
      {/* фон музыкасы (сөйлеу кезінде бәсеңдеу алдын ала есептелген) */}
      <Audio
        src={staticFile('music.wav')}
        volume={(f) => interpolate(f, [0, 6, durationInFrames - 20, durationInFrames], [0.12, 0.2, 0.2, 0.08], {extrapolateRight: 'clamp'})}
      />
      {SFX.map(([t, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(t * fps))} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </>
  );
};
