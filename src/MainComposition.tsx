import {useEffect, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender} from 'remotion';
import {fontFamily, loadFonts} from './BrandTheme';
import {AudioLayer} from './components/AudioLayer';
import {FinalCTA, PayoffTitle} from './components/FinalCTA';
import {HookScene} from './components/HookScene';
import {OrderIndicator, PromptReveal} from './components/PromptReveal';
import {StrategyCards} from './components/StrategyCards';
import {SubtitleEngine} from './components/SubtitleEngine';
import {VideoLayer} from './components/VideoLayer';

export const MainComposition = () => {
  const [handle] = useState(() => delayRender('Шрифттерді жүктеу'));
  useEffect(() => {
    loadFonts().then(() => continueRender(handle)).catch(cancelRender);
  }, [handle]);
  return (
    <AbsoluteFill style={{fontFamily: `"${fontFamily}"`}}>
      <VideoLayer />
      <HookScene />
      <OrderIndicator />
      <StrategyCards />
      <PayoffTitle />
      <FinalCTA />
      <SubtitleEngine />
      <PromptReveal />
      <AudioLayer />
    </AbsoluteFill>
  );
};
