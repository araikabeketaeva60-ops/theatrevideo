import { useMemo } from 'react';
import { fmt, useTimer, type Phase } from '../lib/useTimer';

interface Props {
  phases: Phase[];
  variant?: 'pill' | 'ring';
  resetKey?: string | number;
}

/**
 * Таймер: Бастау / Кідірту / Жалғастыру / Қайта бастау.
 * Соңғы 5 секундта қызыл түске ауысып, пульсациялайды. Уақыт біткенде ұпай өзгермейді.
 */
export function Timer({ phases, variant = 'pill', resetKey }: Props) {
  const key = phases.map((p) => `${p.label}:${p.seconds}`).join('|') + '#' + (resetKey ?? '');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stable = useMemo(() => phases, [key]);
  return <TimerInner key={key} phases={stable} variant={variant} />;
}

function TimerInner({ phases, variant }: { phases: Phase[]; variant: 'pill' | 'ring' }) {
  const t = useTimer(phases);
  const danger = t.status === 'running' && t.seconds <= 5 && t.seconds > 0;
  const done = t.status === 'done';
  const frac = t.total ? t.remainingMs / t.total : 0;
  const cls = `timer timer-${variant} ${danger ? 'is-danger' : ''} ${done ? 'is-done' : ''} ${t.status === 'running' ? 'is-running' : ''}`;

  const controls = (
    <div className="timer-controls">
      {t.status === 'running' ? (
        <button type="button" className="tbtn" onClick={t.pause} title="Кідірту">⏸ <span>Кідірту</span></button>
      ) : (
        <button type="button" className="tbtn tbtn-go" onClick={t.start} disabled={done} title={t.status === 'paused' ? 'Жалғастыру' : 'Бастау'}>
          ▶ <span>{t.status === 'paused' ? 'Жалғастыру' : 'Бастау'}</span>
        </button>
      )}
      <button type="button" className="tbtn" onClick={t.reset} title="Қайта бастау">↺ <span>Қайта</span></button>
    </div>
  );

  const phaseTabs = phases.length > 1 && (
    <div className="timer-phases">
      {phases.map((p, i) => (
        <button key={p.label} type="button" className={`phase ${i === t.phase ? 'on' : ''}`} onClick={() => t.goPhase(i)}>
          {p.label}: {fmt(p.seconds)}
        </button>
      ))}
    </div>
  );

  if (variant === 'ring') {
    const R = 46;
    const C = 2 * Math.PI * R;
    return (
      <div className={cls}>
        <div className="ring">
          <svg viewBox="0 0 110 110">
            <defs>
              <linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff1bf" />
                <stop offset=".5" stopColor="#d6b57a" />
                <stop offset="1" stopColor="#8f6326" />
              </linearGradient>
            </defs>
            <circle cx="55" cy="55" r="52" className="ring-bezel" />
            <circle cx="55" cy="55" r={R} className="ring-track" />
            <circle cx="55" cy="55" r={R} className="ring-prog" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} transform="rotate(-90 55 55)" />
            {Array.from({ length: 60 }, (_, i) => (
              <line key={i} x1="55" y1={i % 5 ? 13 : 11} x2="55" y2="15" className="ring-tick" transform={`rotate(${i * 6} 55 55)`} />
            ))}
          </svg>
          <div className="ring-label">
            <b>{done ? 'Уақыт бітті' : fmt(t.seconds)}</b>
            {phases.length > 1 && <small>{phases[t.phase].label}</small>}
          </div>
        </div>
        {phaseTabs}
        {controls}
      </div>
    );
  }

  return (
    <div className={cls}>
      <div className="timer-face">
        <span className="timer-ico" aria-hidden>⏱</span>
        <b>{done ? 'Уақыт бітті' : fmt(t.seconds)}</b>
        {phases.length > 1 && <small>{phases[t.phase].label}</small>}
        <span className="timer-bar" style={{ transform: `scaleX(${frac})` }} />
      </div>
      {phaseTabs}
      {controls}
    </div>
  );
}
