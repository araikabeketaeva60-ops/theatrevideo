import { useStore } from '../state/store';
import { ActiveTeamTag, GameHeader, ScoringPanel } from '../components/common';
import { Timer } from '../components/Timer';
import { TeamEmblem } from '../components/TeamEmblem';
import { SeqDots, useSequence } from './sequence';
import medallion from '../assets/medallion.webp';

/** 1-ойын: «Ақынды таны» */
export function QuizGame() {
  const { state } = useStore();
  const qs = state.content.quiz[state.activeTeam];
  const seq = useSequence('quiz', qs.length);
  const q = qs[seq.index];
  return (
    <div className="page game quiz-game">
      <GameHeader game="quiz" />
      <div className="stage-top">
        <Timer phases={[{ label: 'Жауап', seconds: 20 }]} resetKey={`${seq.team}-${seq.index}`} />
        <span className="counter-pill">☰ {seq.index + 1}/{qs.length}</span>
        <ActiveTeamTag team={seq.team} />
      </div>
      <section className="panel-parchment quiz-panel" key={`${seq.team}-${seq.index}`}>
        <span className="corner c1" /><span className="corner c2" /><span className="corner c3" /><span className="corner c4" />
        <div className="quiz-medal">
          <img src={medallion} alt="Абай медальоны" />
          <div className="quiz-medal-team"><TeamEmblem team={seq.team} size="sm" /></div>
        </div>
        <div className="quiz-divider" aria-hidden />
        <div className="quiz-q">
          <p className="q-text">{q.q}</p>
          <div className={`answer-reveal ${seq.revealed ? 'show' : ''}`} aria-live="polite">
            {seq.revealed && (<><span className="ans-label">Дұрыс жауап:</span> <b>{q.a}</b></>)}
          </div>
        </div>
      </section>
      <div className="control-row">
        <ScoringPanel game="quiz" team={seq.team} keys={[`q${seq.index}`]} compact />
        <button type="button" className="btn btn-gold btn-lg" onClick={seq.revealed ? seq.hide : seq.reveal}>
          👁 {seq.revealed ? 'Жауапты жасыру' : 'Жауапты көрсету'}
        </button>
        <div className="nav-pair">
          <button type="button" className="btn btn-light" onClick={seq.prev} disabled={seq.index === 0}>‹</button>
          <button type="button" className="btn btn-light btn-lg" onClick={seq.next} disabled={seq.isLast}>Келесі сұрақ ›</button>
        </div>
      </div>
      <SeqDots game="quiz" count={qs.length} index={seq.index} go={seq.go} keyPrefix="q" />
    </div>
  );
}
