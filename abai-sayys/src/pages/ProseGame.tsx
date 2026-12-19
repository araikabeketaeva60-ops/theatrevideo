import { useStore } from '../state/store';
import { ActiveTeamTag, GameHeader, ScoringPanel } from '../components/common';
import { Timer } from '../components/Timer';
import { SeqDots, useSequence } from './sequence';
import proseBook from '../assets/prose_book.webp';

/** 3-ойын: «Қарасөзді жалғап айт» */
export function ProseGame() {
  const { state } = useStore();
  const items = state.content.prose[state.activeTeam];
  const seq = useSequence('prose', items.length);
  const p = items[seq.index];
  return (
    <div className="page game prose-game">
      <GameHeader game="prose" />
      <section className="prose-stage">
        <div className="scroll" key={`${seq.team}-${seq.index}`}>
          <span className="scroll-rod top" /><span className="scroll-rod bottom" />
          <div className="scroll-top">
            <Timer phases={[{ label: 'Жауап', seconds: 20 }]} resetKey={`${seq.team}-${seq.index}`} />
            <span className="counter-pill">{seq.index + 1}/{items.length}</span>
            <ActiveTeamTag team={seq.team} />
          </div>
          <p className="prose-start">{p.start}</p>
          {seq.revealed ? (
            <div className="prose-answer">
              <p className="prose-rest">…{p.rest}</p>
              <span className="prose-number">📖 {p.number}</span>
            </div>
          ) : (
            <>
              <div className="dots-line" aria-hidden>……………………………………………</div>
              <span className="prose-ask">Нешінші қарасөз?</span>
            </>
          )}
        </div>
        <div className="prose-art" aria-hidden>
          <img src={proseBook} alt="" />
        </div>
      </section>
      <div className="control-row control-band">
        <button type="button" className="btn btn-gold btn-lg" onClick={seq.revealed ? seq.hide : seq.reveal}>
          👁 {seq.revealed ? 'Жасыру' : 'Жауапты көрсету'}
        </button>
        <div className="rubric-note">
          Дәл жалғастыру — 2, ішінара — 1, нөмірін анықтау — 1. Ұпайды мұғалім қояды.
        </div>
        <ScoringPanel game="prose" team={seq.team} keys={[`p${seq.index}`]} compact />
        <div className="nav-pair">
          <button type="button" className="btn btn-light" onClick={seq.prev} disabled={seq.index === 0}>‹</button>
          <button type="button" className="btn btn-gold btn-lg" onClick={seq.next} disabled={seq.isLast}>Келесі сұрақ ›</button>
        </div>
      </div>
      <SeqDots game="prose" count={items.length} index={seq.index} go={seq.go} keyPrefix="p" />
    </div>
  );
}
