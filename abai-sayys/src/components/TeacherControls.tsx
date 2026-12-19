import { useState } from 'react';
import type { Screen } from '../data/types';
import { GAMES, TEAMS } from '../data/meta';
import { gameScore, totalScore, useStore } from '../state/store';
import { Modal, toggleFullscreen } from './common';
import { TeamIcon } from './TeamEmblem';
import { sound } from '../lib/sound';

/** Мұғалімнің басқару панелі (оң жақтан шығатын тартпа) */
export function TeacherControls({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, dispatch } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const go = (screen: Screen) => { dispatch({ type: 'NAV', screen }); onClose(); };
  const last = state.history[state.history.length - 1];

  return (
    <>
      <div className={`drawer-back ${open ? 'open' : ''}`} onClick={onClose} />
      <aside className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open} aria-label="Мұғалімнің басқару панелі">
        <div className="drawer-head">
          <h2>⚙ Мұғалімнің панелі</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Жабу">✕</button>
        </div>

        <section>
          <h3>Белсенді команда</h3>
          <div className="drawer-teams">
            {TEAMS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`dteam ${state.activeTeam === t.id ? 'on' : ''}`}
                style={{ '--tc': t.color, '--tl': t.light } as React.CSSProperties}
                onClick={() => { sound.play('click'); dispatch({ type: 'SET_TEAM', team: t.id }); }}
              >
                <TeamIcon team={t.id} size={26} />
                <span>{t.name}</span>
                <b>{totalScore(state, t.id)}</b>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3>Ойынды таңдау</h3>
          <div className="drawer-games">
            {GAMES.map((g) => (
              <button key={g.id} type="button" className={`dgame ${state.screen === g.id ? 'on' : ''}`} onClick={() => go(g.id)}>
                <span className="dg-no">{g.no}</span>
                <span className="dg-title">{g.title}</span>
                <span className="dg-score">{TEAMS.map((t) => gameScore(state, g.id, t.id)).join(' · ')}</span>
                {state.completed[g.id] && <span className="dg-ok">✓</span>}
              </button>
            ))}
          </div>
        </section>

        <section className="drawer-grid">
          <button type="button" className="btn btn-dark" onClick={() => dispatch({ type: 'UNDO' })} disabled={!last}>
            ↶ Болдырмау{last ? ` (${last.label})` : ''}
          </button>
          <button type="button" className="btn btn-dark" onClick={() => dispatch({ type: 'TOGGLE_SOUND' })}>
            {state.soundOn ? '🔊 Дыбыс қосулы' : '🔇 Дыбыс өшірулі'}
          </button>
          <button type="button" className="btn btn-dark" onClick={toggleFullscreen}>⛶ Толық экран</button>
          <button type="button" className="btn btn-dark" onClick={() => go('rules')}>📜 Сайыс ережесі</button>
          <button type="button" className="btn btn-dark" onClick={() => go('results')}>📊 Жалпы нәтиже</button>
          <button type="button" className="btn btn-dark" onClick={() => go('editor')}>✎ Мазмұнды өңдеу</button>
          <button type="button" className="btn btn-gold" onClick={() => setConfirmFinish(true)}>🏆 Сайысты аяқтау</button>
          <button type="button" className="btn btn-danger" onClick={() => setConfirmReset(true)}>⟲ Жаңа сайыс бастау</button>
        </section>
        <p className="drawer-note">Барлық нәтиже осы құрылғыда автоматты түрде сақталады. Бетті жаңартсаңыз да ұпайлар жоғалмайды.</p>
      </aside>

      <Modal
        open={confirmReset}
        title="Жаңа сайыс бастау"
        onClose={() => setConfirmReset(false)}
        actions={
          <>
            <button type="button" className="btn btn-light" onClick={() => setConfirmReset(false)}>Бас тарту</button>
            <button type="button" className="btn btn-danger" onClick={() => { dispatch({ type: 'RESET_ALL' }); setConfirmReset(false); onClose(); }}>
              Иә, барлығын өшіру
            </button>
          </>
        }
      >
        <p>Барлық команданың ұпайлары, ой карталары, викторина жауаптары және аяқталған тапсырмалар <b>толық өшіріледі</b>. Бұл әрекетті қайтару мүмкін емес.</p>
        <p>Жалғастыру керек пе?</p>
      </Modal>

      <Modal
        open={confirmFinish}
        title="Сайысты аяқтау"
        onClose={() => setConfirmFinish(false)}
        actions={
          <>
            <button type="button" className="btn btn-light" onClick={() => setConfirmFinish(false)}>Бас тарту</button>
            <button type="button" className="btn btn-gold" onClick={() => { dispatch({ type: 'FINISH', value: true }); setConfirmFinish(false); onClose(); }}>
              Марапаттауға өту
            </button>
          </>
        }
      >
        <p>Марапаттау экраны ашылады. Ұпайларды кейін де түзетуге болады.</p>
      </Modal>
    </>
  );
}
