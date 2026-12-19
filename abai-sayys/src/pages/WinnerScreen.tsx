import { useEffect, useState } from 'react';
import { PLACE_TITLES, teamById } from '../data/meta';
import { ranking, useStore } from '../state/store';
import { Confetti, GoldParticles } from '../components/common';
import { TeamEmblem } from '../components/TeamEmblem';
import { sound } from '../lib/sound';
import trophy from '../assets/trophy.webp';

/** Марапаттау экраны */
export function WinnerScreen() {
  const { state, dispatch } = useStore();
  const rank = ranking(state);
  const [shown, setShown] = useState(0);
  const [tbIndex, setTbIndex] = useState(0);
  const [tbReveal, setTbReveal] = useState(false);
  const hasTie = rank.some((r) => r.tied);
  const winners = rank.filter((r) => r.place === 1);

  useEffect(() => {
    setShown(0);
    // Төменнен жоғары қарай: 4-орыннан 1-орынға
    const timers = [1, 2, 3, 4].map((k) => setTimeout(() => { setShown(k); if (k === 4) sound.play('victory'); }, k * 700));
    return () => timers.forEach(clearTimeout);
  }, []);

  const order = [...rank].reverse(); // 4 → 1
  const tb = state.content.tiebreak[tbIndex % Math.max(1, state.content.tiebreak.length)];

  return (
    <div className="page winner">
      <GoldParticles count={40} />
      <Confetti run={shown >= 4} />
      <h1 className="gold-title winner-title">Марапаттау</h1>
      {state.content.info?.dedication && <p className="dedication">«{state.content.info.dedication}»</p>}
      <div className="winner-hero">
        <div className="rays big" aria-hidden />
        <img className="winner-cup" src={trophy} alt="Алтын кубок" />
        {shown >= 4 && (
          <div className="winner-name">
            {winners.length > 1 ? (
              <>Тең жеңіс: {winners.map((w) => teamById(w.team).name).join(', ')}</>
            ) : (
              <>Жеңімпаз — «{teamById(winners[0].team).name}»</>
            )}
          </div>
        )}
      </div>
      <div className="places">
        {order.map((r, k) => (
          <div
            key={r.team}
            className={`place place-${r.place} ${shown >= k + 1 ? 'show' : ''}`}
            style={{ '--tl': teamById(r.team).light } as React.CSSProperties}
          >
            <span className="place-no">{r.place}-орын</span>
            <TeamEmblem team={r.team} size={r.place === 1 ? 'lg' : 'md'} active={r.place === 1} />
            <span className="place-score">{r.total} балл{r.tiebreak ? ` (+${r.tiebreak} шешуші)` : ''}</span>
            <span className="place-title">«{PLACE_TITLES[r.place - 1]}»</span>
            {r.tied && <span className="tie-tag">Тең нәтиже</span>}
          </div>
        ))}
      </div>

      {state.content.info && shown >= 4 && (
        <section className="award-note">
          <p>{state.content.info.award}</p>
          <p>{state.content.info.gift}</p>
          <p className="song">🎵 {state.content.info.song}</p>
        </section>
      )}

      {hasTie && (
        <section className="panel-parchment tiebreak">
          <h2>⚖ Ұпайлар тең! Шешуші сұрақ</h2>
          <p className="tb-q">{tb?.q}</p>
          {tbReveal && <p className="tb-a">Жауабы: <b>{tb?.a}</b></p>}
          <div className="tb-btns">
            <button type="button" className="btn btn-gold" onClick={() => setTbReveal((v) => !v)}>{tbReveal ? 'Жасыру' : '👁 Жауапты көрсету'}</button>
            <button type="button" className="btn btn-light" onClick={() => { setTbIndex((v) => v + 1); setTbReveal(false); }}>Келесі шешуші сұрақ ›</button>
          </div>
          <div className="tb-teams">
            {rank.filter((r) => r.tied).map((r) => (
              <div key={r.team} className="tb-team">
                <b>{teamById(r.team).name}</b>
                <button type="button" className="score-btn" onClick={() => dispatch({ type: 'TIEBREAK', team: r.team, delta: -1 })}>−</button>
                <span>{state.tiebreak[r.team]}</span>
                <button type="button" className="score-btn on" onClick={() => dispatch({ type: 'TIEBREAK', team: r.team, delta: 1 })}>+</button>
              </div>
            ))}
          </div>
          <small>Шешуші ұпай тек орынды анықтау үшін қолданылады, жалпы 60 балға қосылмайды.</small>
        </section>
      )}

      <div className="results-actions">
        <button type="button" className="btn btn-light" onClick={() => dispatch({ type: 'NAV', screen: 'results' })}>📊 Нәтижелер кестесі</button>
        <button type="button" className="btn btn-gold" onClick={() => window.print()}>🖨 Басып шығару</button>
        <button type="button" className="btn btn-light" onClick={() => dispatch({ type: 'NAV', screen: 'home' })}>⌂ Басты бет</button>
      </div>
    </div>
  );
}
