import { GAMES, TEAMS, TOTAL_MAX, type GameMeta } from '../data/meta';
import { gameScore, useStore } from '../state/store';
import { GoldParticles, TeamSelector } from '../components/common';
import abaiBust from '../assets/abai_bust.webp';
import windowImg from '../assets/window.webp';
import { sound } from '../lib/sound';

export function GameCard({ game, index }: { game: GameMeta; index: number }) {
  const { state, dispatch } = useStore();
  const done = !!state.completed[game.id];
  return (
    <button
      type="button"
      className={`game-card ${done ? 'is-done' : ''}`}
      style={{ animationDelay: `${index * 70}ms` }}
      onClick={() => { sound.play('click'); dispatch({ type: 'NAV', screen: game.id }); }}
    >
      <span className="gc-orn tl" /><span className="gc-orn tr" />
      <span className="gc-img"><img src={game.card} alt="" draggable={false} /></span>
      <span className="gc-body">
        <span className="gc-title">{game.title}</span>
        <span className="badge-gold">★ {game.max} балл</span>
        <span className="gc-teams" aria-label="Командалардың ұпайы">
          {TEAMS.map((t) => (
            <i key={t.id} style={{ '--tc': t.light } as React.CSSProperties} title={`${t.name}: ${gameScore(state, game.id, t.id)}`}>
              {gameScore(state, game.id, t.id)}
            </i>
          ))}
        </span>
      </span>
      <span className="gc-no">{game.no}</span>
      {done && <span className="gc-done" title="Аяқталды">✓</span>}
    </button>
  );
}

export function HomePage() {
  const { state, dispatch } = useStore();
  const firstOpen = GAMES.find((g) => !state.completed[g.id]) ?? GAMES[0];
  return (
    <div className="page home">
      <GoldParticles />
      <section className="hero">
        <div className="hero-text">
          <h1 className="gold-title hero-title">Абайды оқы, таңырқа!</h1>
          <p className="hero-sub">Зияткерлік сайыс · 6-сынып</p>
          <div className="hero-btns">
            <button type="button" className="btn btn-gold btn-xl" onClick={() => dispatch({ type: 'NAV', screen: firstOpen.id })}>
              ▶ Сайысты бастау
            </button>
            <button type="button" className="btn btn-light" onClick={() => dispatch({ type: 'NAV', screen: 'results' })}>
              🏆 Толық нәтижені көру
            </button>
            <button type="button" className="btn btn-light" onClick={() => dispatch({ type: 'NAV', screen: 'rules' })}>
              📜 Сайыс ережесі
            </button>
          </div>
          <div className="hero-max"><span>Ең жоғары ұпай</span><b>{TOTAL_MAX} балл</b></div>
        </div>
        <div className="hero-art" aria-hidden>
          <img className="hero-window" src={windowImg} alt="" />
          <img className="hero-abai" src={abaiBust} alt="Абай Құнанбайұлының бейнесі" />
          <div className="hero-glow" />
        </div>
        <div className="hero-teams">
          <TeamSelector showTotal />
        </div>
      </section>
      <section className="cards-grid">
        {GAMES.map((g, i) => <GameCard key={g.id} game={g} index={i} />)}
      </section>
    </div>
  );
}
