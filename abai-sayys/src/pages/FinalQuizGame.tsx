import { TEAMS, LETTERS } from '../data/meta';
import { useStore, type Letter } from '../state/store';
import { GameHeader } from '../components/common';
import { Timer } from '../components/Timer';
import { TeamIcon } from '../components/TeamEmblem';
import { sound } from '../lib/sound';
import abaiFinal from '../assets/abai_final.webp';
import cup from '../assets/cup_small.webp';

/** 8-ойын: «Зияткер ұрпақ» — барлық команда бір мезгілде жауап береді */
export function FinalQuizGame() {
  const { state, dispatch } = useStore();
  const qs = state.content.final;
  const i = state.finalIndex;
  const q = qs[i];
  const answers = state.finalAnswers[i] ?? {};
  const revealed = !!state.finalRevealed[i];
  const answeredCount = TEAMS.filter((t) => answers[t.id] !== undefined).length;
  const allAnswered = answeredCount === TEAMS.length;

  const setAnswer = (team: (typeof TEAMS)[number]['id'], letter: Letter) => {
    sound.play('click');
    dispatch({ type: 'FINAL_ANSWER', index: i, team, letter: answers[team] === letter ? null : letter });
  };
  const go = (n: number) => { sound.play('click'); dispatch({ type: 'FINAL_INDEX', index: n }); };

  return (
    <div className="page game final-game">
      <GameHeader game="final" />
      <div className="final-layout">
        <img className="final-abai" src={abaiFinal} alt="" aria-hidden />
        <section className="final-main">
          <div className="final-q-wrap">
            <div className="final-timer"><Timer variant="ring" phases={[{ label: 'Жауап', seconds: 15 }]} resetKey={i} /></div>
            <span className="counter-pill final-counter">{i + 1}/{qs.length}</span>
            <div className="panel-parchment final-q" key={i}>
              <p className="q-text">{q.q}</p>
            </div>
          </div>
          <div className="options">
            {q.options.map((opt, k) => {
              const isCorrect = revealed && k === q.correct;
              const isWrong = revealed && k !== q.correct;
              const pickers = TEAMS.filter((t) => answers[t.id] === k);
              return (
                <div key={k} className={`option ${isCorrect ? 'correct' : ''} ${isWrong ? 'dim' : ''}`} style={{ animationDelay: `${k * 80}ms` }}>
                  <span className="opt-letter">{LETTERS[k]}</span>
                  <span className="opt-text">{opt}</span>
                  {revealed && pickers.length > 0 && (
                    <span className="opt-pickers">
                      {pickers.map((t) => <i key={t.id} style={{ '--tc': t.light } as React.CSSProperties} title={t.name}><TeamIcon team={t.id} size={20} /></i>)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="answer-panel">
            <div className="ap-head">Командалардың жауабы <small>(көтерілген карточка бойынша белгілеңіз · {answeredCount}/4)</small></div>
            <div className="ap-rows">
              {TEAMS.map((t) => {
                const a = answers[t.id];
                const res = revealed ? (a === q.correct ? 'ok' : 'bad') : '';
                return (
                  <div key={t.id} className={`ap-row ${res}`} style={{ '--tc': t.color, '--tl': t.light } as React.CSSProperties}>
                    <span className="ap-team"><TeamIcon team={t.id} size={24} />{t.name}</span>
                    <span className="ap-btns">
                      {LETTERS.map((L, k) => (
                        <button
                          key={L}
                          type="button"
                          className={`ap-btn ${a === k ? 'on' : ''} ${revealed && a === k ? (k === q.correct ? 'ok' : 'bad') : ''}`}
                          onClick={() => setAnswer(t.id, k as Letter)}
                        >
                          {L}
                        </button>
                      ))}
                    </span>
                    <span className="ap-res">{revealed ? (a === q.correct ? '+1' : '0') : a !== undefined ? '✓' : '…'}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="control-row">
            <button type="button" className="btn btn-light btn-lg" onClick={() => dispatch({ type: 'FINAL_REVEAL', index: i })} disabled={!allAnswered || revealed}>
              👁 {revealed ? 'Жауап ашылды' : 'Жауапты көрсету'}
            </button>
            {!allAnswered && !revealed && (
              <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: 'FINAL_REVEAL', index: i })}>
                Жауап бермегендерді 0 деп ашу
              </button>
            )}
            <div className="nav-pair">
              <button type="button" className="btn btn-light" onClick={() => go(i - 1)} disabled={i === 0}>‹</button>
              <button type="button" className="btn btn-gold btn-lg" onClick={() => go(i + 1)} disabled={i === qs.length - 1}>▶ Келесі сұрақ</button>
            </div>
          </div>
          <div className="seq-dots final-dots">
            {qs.map((_, k) => (
              <button key={k} type="button" className={`dot ${k === i ? 'on' : ''} ${state.finalRevealed[k] ? 'scored' : ''}`} onClick={() => go(k)}>{k + 1}</button>
            ))}
          </div>
        </section>
        <img className="final-cup" src={cup} alt="" aria-hidden />
      </div>
    </div>
  );
}
