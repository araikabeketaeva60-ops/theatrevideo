import { useStore } from '../state/store';
import { ActiveTeamTag, GameHeader, ScoringPanel } from '../components/common';
import { Timer } from '../components/Timer';
import bulb from '../assets/bulb.webp';

/** 7-ойын: «Абайша ойлан» — жағдаяттық тапсырма */
export function ScenarioGame() {
  const { state } = useStore();
  const team = state.activeTeam;
  const sc = state.content.scenario[team];
  return (
    <div className="page game scen-game">
      <GameHeader game="scenario" />
      <section className="scen-stage">
        <div className="panel-parchment scen-card" key={team}>
          <span className="corner c1" /><span className="corner c2" /><span className="corner c3" /><span className="corner c4" />
          <ActiveTeamTag team={team} />
          <span className="scen-label">Жағдаят</span>
          <p className="q-text scen-text">{sc.situation}</p>
          <div className="orn-line" aria-hidden />
          <span className="scen-label">Тапсырма</span>
          <p className="scen-task">{sc.task}</p>
        </div>
        <div className="scen-art">
          <img src={bulb} alt="Мәселе — Дәлел — Кеңес" />
          <div className="think-steps">
            <span>1. Мәселе</span><i>→</i><span>2. Дәлел</span><i>→</i><span>3. Кеңес</span>
          </div>
        </div>
      </section>
      <div className="control-row">
        <Timer phases={[{ label: 'Дайындық', seconds: 120 }, { label: 'Жауап', seconds: 60 }]} resetKey={team} />
        <ScoringPanel game="scenario" team={team} />
      </div>
    </div>
  );
}
