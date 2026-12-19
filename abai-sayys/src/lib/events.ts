import type { TeamId } from '../data/types';

export interface PopEvent { id: number; text: string; team?: TeamId }
type L = (e: PopEvent) => void;
const listeners = new Set<L>();
let seq = 0;

/** «+1», «+2», «+3» анимациясын шақыру */
export function emitPop(text: string, team?: TeamId) {
  const e = { id: ++seq, text, team };
  listeners.forEach((l) => l(e));
}
export function onPop(l: L) { listeners.add(l); return () => { listeners.delete(l); }; }
