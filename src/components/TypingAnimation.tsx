import {ReactNode} from 'react';
import {useCurrentFrame} from 'remotion';
import {C} from '../lib';

export const PROMPT = `Мына тапсырманы үш деңгейге бөл: қолдау керек оқушыға, орта деңгейге, күрделі деңгейге. Мақсаты бәріне бірдей болсын, тек көмек көлемі мен күрделілігі өзгерсін.\n\nСынып: 6-сынып, қазақ тілі.\n\nТапсырма: мәтіннен сын есімдерді тауып, олармен үш сөйлем құра`;
const KEY = 'үш деңгейге бөл';
const K0 = PROMPT.indexOf(KEY);

export const promptNodes = (n: number, keyColor: string): ReactNode => {
  const s = PROMPT.slice(0, n), key = s.slice(K0, K0 + KEY.length);
  return <>{s.slice(0, K0)}{key && <span style={{color: keyColor, fontWeight: 800, background: `${C.gold}2E`, borderRadius: 10, boxShadow: `0 0 0 5px ${C.gold}2E`}}>{key}</span>}{s.slice(K0 + KEY.length)}</>;
};

/** Набор текста с мигающим курсором. progress 0..1. */
export const TypingAnimation: React.FC<{progress: number}> = ({progress}) => {
  const fr = useCurrentFrame();
  const on = progress < 1 || Math.floor(fr / 16) % 2 === 0;
  return <>{promptNodes(Math.round(PROMPT.length * progress), '#A97B26')}<span style={{display: 'inline-block', width: 5, height: '1em', marginLeft: 4, verticalAlign: '-0.14em', borderRadius: 3, background: C.navy, opacity: on ? 1 : 0}} /></>;
};
