import { useStore } from '../state/store';
import { ActiveTeamTag, GameHeader, ScoringPanel } from '../components/common';
import { Timer } from '../components/Timer';
import { SeqDots, useSequence } from './sequence';
import quill from '../assets/quill.webp';

/** 2-ойын: «Өлең эстафетасы» */
export function PoetryGame() {
  const { state } = useStore();
  const items = state.content.poetry[state.activeTeam];
  const seq = useSequence('poetry', items.length);
  const p = items[seq.index];
  return (
    <div className="page game poetry-game">
      <GameHeader game="poetry" />
      <div className="stage-top">
        <span className="task-pill">Өлеңді жалғастыр, атауын анықта</span>
        <Timer phases={[{ label: 'Жауап', seconds: 15 }]} resetKey={`${seq.team}-${seq.index}`} />
        <span className="counter-pill">{seq.index + 1}/{items.length}</span>
        <ActiveTeamTag team={seq.team} />
      </div>
      <section className="book-stage">
        <div className="book" key={`${seq.team}-${seq.index}`}>
          <div className="book-cover" />
          <div className="book-page left">
            <span className="page-orn" />
            <p className="poem-first">{p.first}</p>
            <div className="poem-blank" />
            {!seq.revealed && <p className="poem-hint">Жалғасын жатқа айт…</p>}
          </div>
          <div className="book-page right">
            <span className="page-orn r" />
            {seq.revealed ? (
              <div className="poem-answer">
                {p.rest.map((line, i) => (
                  <p key={i} className="poem-line" style={{ animationDelay: `${i * 0.35}s` }}>{line}</p>
                ))}
                <p className="poem-title" style={{ animationDelay: `${p.rest.length * 0.35 + 0.2}s` }}>{p.title}</p>
              </div>
            ) : (
              <div className="poem-wait"><span>?</span><small>Өлеңнің жалғасы мен атауы</small></div>
            )}
          </div>
          <div className="book-spine" />
        </div>
        <img className="book-quill" src={quill} alt="" aria-hidden />
      </section>
      <div className="control-row">
        <div className="rubric-note">
          <b>Бағалау:</b> толық жалғастыру — 2, ішінара — 1, қате — 0; өлең атауы — қосымша 1 балл
        </div>
        <ScoringPanel game="poetry" team={seq.team} keys={[`p${seq.index}`]} compact />
        <button type="button" className="btn btn-gold btn-lg" onClick={seq.revealed ? seq.hide : seq.reveal}>
          👁 {seq.revealed ? 'Жасыру' : 'Жауапты көрсету'}
        </button>
        <div className="nav-pair">
          <button type="button" className="btn btn-light" onClick={seq.prev} disabled={seq.index === 0}>‹</button>
          <button type="button" className="btn btn-teal btn-lg" onClick={seq.next} disabled={seq.isLast}>Келесі сұрақ ›</button>
        </div>
      </div>
      <SeqDots game="poetry" count={items.length} index={seq.index} go={seq.go} keyPrefix="p" />
    </div>
  );
}
