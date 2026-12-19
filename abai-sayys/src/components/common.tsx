import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Criterion, GameId, TeamId } from '../data/types';
import { CRITERIA, TEAMS, gameById, teamById, TOTAL_MAX } from '../data/meta';
import { gameScore, totalScore, useStore } from '../state/store';
import { TeamEmblem } from './TeamEmblem';
import { onPop, type PopEvent } from '../lib/events';
import { sound } from '../lib/sound';

/* ---------- Команда таңдау ---------- */
export function TeamSelector({ game, size = 'md', showTotal }: { game?: GameId; size?: 'sm' | 'md'; showTotal?: boolean }) {
  const { state, dispatch } = useStore();
  return (
    <div className="team-selector" role="tablist" aria-label="Команданы таңдау">
      {TEAMS.map((t) => {
        const score = game && !showTotal ? gameScore(state, game, t.id) : totalScore(state, t.id);
        const label = game && !showTotal ? `${score} / ${gameById(game).max}` : `${score} балл`;
        return (
          <TeamEmblem
            key={t.id}
            team={t.id}
            size={size}
            active={state.activeTeam === t.id}
            score={score}
            label={label}
            onClick={() => { sound.play('click'); dispatch({ type: 'SET_TEAM', team: t.id }); }}
          />
        );
      })}
    </div>
  );
}

/* ---------- Ойын бетінің тақырыбы ---------- */
export function GameHeader({ game, children }: { game: GameId; children?: ReactNode }) {
  const { state, dispatch } = useStore();
  const g = gameById(game);
  const done = !!state.completed[game];
  return (
    <header className="game-header">
      <div className="gh-left">
        <button type="button" className="btn btn-pill btn-back" onClick={() => dispatch({ type: 'NAV', screen: 'home' })}>
          ‹ Басты бет
        </button>
        <div className="gh-title">
          <span className="gh-no">{g.no}-ойын</span>
          <h1 className="gold-title">{g.title}</h1>
          <div className="gh-badges">
            <span className="badge-gold">★ {g.max} балл</span>
            <button
              type="button"
              className={`badge-done ${done ? 'on' : ''}`}
              onClick={() => dispatch({ type: 'MARK_COMPLETE', game, value: !done })}
              title="Ойынды аяқталды деп белгілеу"
            >
              {done ? '✓ Аяқталды' : 'Аяқталды деп белгілеу'}
            </button>
          </div>
        </div>
        {children}
      </div>
      <TeamSelector game={game} />
    </header>
  );
}

/* ---------- Мұғалімнің бағалау панелі ---------- */
export function ScoringPanel({ game, team, keys, compact, title = 'Мұғалімнің бағалауы' }: { game: GameId; team: TeamId; keys?: string[]; compact?: boolean; title?: string }) {
  const { state, dispatch } = useStore();
  const crit: Criterion[] = CRITERIA[game].filter((c) => !keys || keys.includes(c.key));
  const scores = state.scores[game][team];
  const t = teamById(team);
  return (
    <div className={`scoring ${compact ? 'scoring-compact' : ''}`} style={{ '--tc': t.color, '--tl': t.light } as React.CSSProperties}>
      <div className="scoring-head">
        <span className="scoring-cap">🎓 {title}</span>
        <span className="scoring-team">{t.name}: <b>{gameScore(state, game, team)} / {gameById(game).max}</b></span>
      </div>
      <div className="scoring-rows">
        {crit.map((c) => {
          const val = scores[c.key];
          if (!c.options) {
            const on = val === 1;
            return (
              <button
                key={c.key}
                type="button"
                className={`crit-check ${on ? 'on' : ''} ${val === 0 ? 'zero' : ''}`}
                onClick={() => dispatch({ type: 'SET_SCORE', game, team, key: c.key, value: on ? 0 : 1 })}
              >
                <span className="box">{on ? '✓' : ''}</span>
                <span className="lbl">{c.label}</span>
                <span className="pts">{c.max} балл</span>
              </button>
            );
          }
          return (
            <div key={c.key} className="crit-row">
              {(crit.length > 1 || !compact) && <span className="lbl">{c.label} <small>(0–{c.max})</small></span>}
              <div className="score-btns">
                {c.options.map((o) => (
                  <button
                    key={o}
                    type="button"
                    className={`score-btn ${val === o ? 'on' : ''}`}
                    onClick={() => dispatch({ type: 'SET_SCORE', game, team, key: c.key, value: val === o ? null : o })}
                    aria-pressed={val === o}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- «+N» анимациясы ---------- */
export function ScorePops() {
  const [pops, setPops] = useState<PopEvent[]>([]);
  useEffect(
    () =>
      onPop((e) => {
        setPops((p) => [...p, e]);
        setTimeout(() => setPops((p) => p.filter((x) => x.id !== e.id)), 1600);
      }),
    [],
  );
  return (
    <div className="pops" aria-live="polite">
      {pops.map((p, i) => {
        const t = p.team ? teamById(p.team) : null;
        return (
          <div key={p.id} className="pop" style={{ '--tc': t?.light ?? '#d6b57a', left: `${46 + (i % 4) * 3}%` } as React.CSSProperties}>
            {p.text}
            {t && <small>{t.name}</small>}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Алтын бөлшектер ---------- */
export function GoldParticles({ count = 28 }: { count?: number }) {
  const items = useRef(
    Array.from({ length: count }, () => ({
      left: Math.random() * 100,
      delay: Math.random() * 8,
      dur: 7 + Math.random() * 8,
      size: 2 + Math.random() * 4,
      drift: (Math.random() - 0.5) * 80,
    })),
  ).current;
  return (
    <div className="particles" aria-hidden>
      {items.map((p, i) => (
        <span
          key={i}
          style={{ left: `${p.left}%`, width: p.size, height: p.size, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, '--dx': `${p.drift}px` } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

/* ---------- Конфетти ---------- */
export function Confetti({ run }: { run: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!run) return;
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    let raf = 0;
    const resize = () => { c.width = c.clientWidth * devicePixelRatio; c.height = c.clientHeight * devicePixelRatio; };
    resize();
    window.addEventListener('resize', resize);
    const colors = ['#d6b57a', '#fff1bf', '#38b6cf', '#4fbf72', '#9b74e6', '#d8566b', '#f5e8cb'];
    const parts = Array.from({ length: 220 }, () => ({
      x: Math.random() * c.width,
      y: -Math.random() * c.height,
      w: (6 + Math.random() * 8) * devicePixelRatio,
      h: (8 + Math.random() * 12) * devicePixelRatio,
      vy: (1.5 + Math.random() * 3) * devicePixelRatio,
      vx: (Math.random() - 0.5) * 2 * devicePixelRatio,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.2,
      col: colors[(Math.random() * colors.length) | 0],
    }));
    const start = performance.now();
    const tick = (now: number) => {
      ctx.clearRect(0, 0, c.width, c.height);
      const elapsed = now - start;
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        if (p.y > c.height + 20 && elapsed < 7000) { p.y = -20; p.x = Math.random() * c.width; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.col; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
        ctx.restore();
      }
      if (elapsed < 12000) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [run]);
  return <canvas ref={ref} className="confetti" aria-hidden />;
}

/* ---------- Растау терезесі ---------- */
export function Modal({ open, title, children, onClose, actions }: { open: boolean; title: string; children: ReactNode; onClose: () => void; actions?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal panel-parchment" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{title}</h2>
        <div className="modal-body">{children}</div>
        <div className="modal-actions">{actions}</div>
      </div>
    </div>
  );
}

/* ---------- Жоғарғы жолақ ---------- */
export function TopBar({ onTeacher }: { onTeacher: () => void }) {
  const { state, dispatch } = useStore();
  return (
    <div className="topbar">
      <button type="button" className="tb-brand" onClick={() => dispatch({ type: 'NAV', screen: 'home' })}>
        <span className="tb-book" aria-hidden>📖</span>
        <span className="tb-sep" />
        <span className="tb-name">Абайды оқы, таңырқа!</span>
      </button>
      <div className="tb-orn" aria-hidden />
      <div className="tb-actions">
        <button type="button" className="icon-btn" onClick={() => dispatch({ type: 'UNDO' })} disabled={!state.history.length} title="Соңғы әрекетті болдырмау">↶</button>
        <button type="button" className="icon-btn" onClick={() => dispatch({ type: 'TOGGLE_SOUND' })} title={state.soundOn ? 'Дыбысты өшіру' : 'Дыбысты қосу'}>
          {state.soundOn ? '🔊' : '🔇'}
        </button>
        <button type="button" className="icon-btn" onClick={toggleFullscreen} title="Толық экран">⛶</button>
        <button type="button" className="icon-btn icon-btn-wide" onClick={onTeacher} title="Мұғалімнің басқару панелі">⚙ <span>Мұғалім</span></button>
        <button type="button" className="tb-total" onClick={() => dispatch({ type: 'NAV', screen: 'results' })} title="Толық нәтиже">
          🏆 {TOTAL_MAX} балл
        </button>
      </div>
    </div>
  );
}

export function toggleFullscreen() {
  try {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen();
  } catch { /* қолдамайды */ }
}

/** Ойын бетінің «команда таңдалмаған/ауыстыру» тақтайшасы */
export function ActiveTeamTag({ team }: { team: TeamId }) {
  const t = teamById(team);
  return (
    <span className="active-tag" style={{ '--tc': t.color, '--tl': t.light } as React.CSSProperties}>
      <i /> Кезек: <b>{t.name}</b>
    </span>
  );
}
