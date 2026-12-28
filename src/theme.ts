import '@fontsource-variable/manrope';
import {continueRender, delayRender, Easing, interpolate} from 'remotion';

export const C = {navy: '#101C30', gold: '#D6B57A', goldDeep: '#A8823F', ivory: '#F7F4EF', graphite: '#242424'};
export const FONT = '"Manrope Variable", sans-serif';
export const KAZ = 'ӘәҒғҚқҢңӨөҰұҮүІіҺһ';

const handle = delayRender('fonts');
Promise.all([500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px "Manrope Variable"`, KAZ + 'АЯая Aa «»…7')))
  .then(() => continueRender(handle));

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const lerp = (f: number, r: [number, number], v: [number, number], e = ease) =>
  interpolate(f, r, v, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
