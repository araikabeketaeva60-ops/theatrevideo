import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {C, f, prog, T, TOTAL} from './lib';
import {AuthorVideo} from './components/AuthorVideo';
import {ChatGPTInterface} from './components/ChatGPTInterface';
import {DynamicSubtitles} from './components/DynamicSubtitles';
import {FinalCTA} from './components/FinalCTA';
import {LevelCard} from './components/LevelCard';
import {PromptHighlight} from './components/PromptHighlight';
import {SoundDesign} from './components/SoundDesign';
import {StudentComparison} from './components/StudentComparison';
import {Stage} from './components/ui';
import {UnifiedGoal} from './components/UnifiedGoal';
import {ViralHook} from './components/ViralHook';
import {WarningAnimation} from './components/WarningAnimation';

/** Показывает сцену в интервале [a, b), сохраняя глобальный отсчёт кадров внутри: все сцены живут на шкале речи. */
const Scene: React.FC<{a: number; b: number; name: string; children: React.ReactNode}> = ({a, b, name, children}) => (
  <Sequence from={f(a)} durationInFrames={f(b) - f(a)} name={name} layout="none"><Sequence from={-f(a)} layout="none">{children}</Sequence></Sequence>
);

export const MainVideo: React.FC = () => {
  const fr = useCurrentFrame();
  const flash = prog(fr, T.goalEnd - 0.12, T.goalEnd) * (1 - prog(fr, T.goalEnd, T.goalEnd + 0.3));
  return <AbsoluteFill style={{background: C.navy}}>
    <Scene a={T.chat - 0.2} b={T.goalEnd} name="Stage"><Stage /></Scene>
    <AuthorVideo />
    <Scene a={0} b={T.student1 + 0.2} name="1 ViralHook"><ViralHook /></Scene>
    <Scene a={T.student1 - 0.1} b={T.questionEnd} name="2 StudentComparison"><StudentComparison /></Scene>
    <Scene a={T.chat - 0.05} b={T.cards + 0.3} name="3 ChatGPTInterface"><ChatGPTInterface /></Scene>
    <Scene a={T.c1 - 0.15} b={T.goal + 0.15} name="4 LevelCards">{[0, 1, 2].map((i) => <LevelCard key={i} i={i} />)}</Scene>
    <Scene a={T.phrase - 0.3} b={T.phraseEnd + 0.15} name="3 PromptHighlight"><PromptHighlight /></Scene>
    <Scene a={T.goal - 0.2} b={T.goalEnd} name="4 UnifiedGoal"><UnifiedGoal /></Scene>
    <Scene a={T.warn - 0.12} b={T.part3 + 0.15} name="5 WarningAnimation"><WarningAnimation /></Scene>
    <Scene a={T.part3 - 0.1} b={TOTAL / 60} name="5 FinalCTA"><FinalCTA /></Scene>
    <DynamicSubtitles />
    <AbsoluteFill style={{background: C.navy, opacity: flash}} />
    <SoundDesign />
  </AbsoluteFill>;
};
