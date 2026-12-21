import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/caveat/600.css';
import '@fontsource/caveat/700.css';

export const C = {
  navy: '#101C30',
  navy2: '#1A2A45',
  gold: '#D6B57A',
  goldLight: '#F3DDA8',
  goldDeep: '#A8823F',
  cream: '#F7F0E3',
  beige: '#E9D9BF',
  sage: '#A9C2A0',
  sageDeep: '#6F9066',
  green: '#4CC38A',
};

export const FONT_HEAD = '"Montserrat", sans-serif';
export const FONT_BODY = '"Inter", "Montserrat", sans-serif';
// қолжазба әсері: Caveat қазақ әріптерінің бәрін қолдайды
export const FONT_HAND = '"Caveat", cursive';

export const goldText: React.CSSProperties = {
  color: '#EDCD8F',
  textShadow: '0 2px 0 #B8924F, 0 6px 20px rgba(5,10,20,0.75)',
};

export const glass: React.CSSProperties = {
  background: 'linear-gradient(145deg, rgba(26,42,69,0.78), rgba(16,28,48,0.62))',
  border: '1.5px solid rgba(214,181,122,0.45)',
  boxShadow: '0 30px 60px rgba(5,10,20,0.45), inset 0 1px 0 rgba(255,255,255,0.18)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
};

export const FPS = 30;
export const f = (sec: number) => Math.round(sec * FPS);
