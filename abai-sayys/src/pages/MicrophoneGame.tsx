import { useStore } from '../state/store';
import { ActiveTeamTag, GameHeader, ScoringPanel } from '../components/common';
import { Timer } from '../components/Timer';
import mic from '../assets/mic.webp';

/** 4-ойын: «Құпия микрофон» — шешендік сайыс */
export function MicrophoneGame() {
  const { state } = useStore();
  const team = state.activeTeam;
  return (
    <div className="page game mic-game">
      <GameHeader game="mic" />
      <section className="mic-stage">
        <div className="panel-parchment mic-question" key={team}>
          <span className="corner c1" /><span className="corner c2" /><span className="corner c3" /><span className="corner c4" />
          <ActiveTeamTag team={team} />
          {state.content.info?.micIntro && <p className="mic-intro">«{state.content.info.micIntro}»</p>}
          <p className="q-text">{state.content.mic[team]}</p>
        </div>
        <div className="mic-center">
          <Timer variant="ring" phases={[{ label: 'Дайындық', seconds: 15 }, { label: 'Жауап', seconds: 30 }]} resetKey={team} />
        </div>
        <div className="mic-art" aria-hidden>
          <div className="spot s1" /><div className="spot s2" />
          <div className="wave">
            {Array.from({ length: 34 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 9) * 0.11}s`, height: `${20 + ((i * 37) % 70)}%` }} />)}
          </div>
          <img src={mic} alt="Алтын микрофон" />
        </div>
      </section>
      <div className="control-row">
        <ScoringPanel game="mic" team={team} title="Бағалау · әр критерий 1 балл" />
      </div>
    </div>
  );
}
