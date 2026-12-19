import { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from './sound';

export interface Phase { label: string; seconds: number }
export type TimerStatus = 'idle' | 'running' | 'paused' | 'done';

/** Бірнеше кезеңді (мысалы, дайындық → жауап) нақты таймер. */
export function useTimer(phases: Phase[]) {
  const [phase, setPhase] = useState(0);
  const [remainingMs, setRemainingMs] = useState(phases[0].seconds * 1000);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const deadline = useRef(0);
  const lastWhole = useRef(-1);
  const key = phases.map((p) => p.seconds + p.label).join('|');

  // Кезеңдер өзгерсе — қайта орнату
  useEffect(() => {
    setPhase(0); setStatus('idle'); setRemainingMs(phases[0].seconds * 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (status !== 'running') return;
    const id = window.setInterval(() => {
      const left = Math.max(0, deadline.current - Date.now());
      setRemainingMs(left);
      const whole = Math.ceil(left / 1000);
      if (whole !== lastWhole.current) {
        lastWhole.current = whole;
        if (whole > 0 && whole <= 5) sound.play('tick');
      }
      if (left <= 0) {
        window.clearInterval(id);
        sound.play('end');
        if (phase < phases.length - 1) {
          const np = phase + 1;
          setPhase(np);
          setRemainingMs(phases[np].seconds * 1000);
          setStatus('idle');
        } else setStatus('done');
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [status, phase, phases]);

  const start = useCallback(() => {
    if (status === 'done') return;
    deadline.current = Date.now() + remainingMs;
    lastWhole.current = -1;
    setStatus('running');
    sound.play('click');
  }, [status, remainingMs]);

  const pause = useCallback(() => {
    setRemainingMs(Math.max(0, deadline.current - Date.now()));
    setStatus('paused');
    sound.play('click');
  }, []);

  const reset = useCallback(() => {
    setPhase(0); setStatus('idle'); setRemainingMs(phases[0].seconds * 1000);
    sound.play('click');
  }, [phases]);

  const goPhase = useCallback((i: number) => {
    setPhase(i); setStatus('idle'); setRemainingMs(phases[i].seconds * 1000);
  }, [phases]);

  const total = phases[phase].seconds * 1000;
  return { phase, phases, remainingMs, total, status, start, pause, reset, goPhase, seconds: Math.ceil(remainingMs / 1000) };
}

export function fmt(sec: number) {
  if (sec < 60) return `${sec} с`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
