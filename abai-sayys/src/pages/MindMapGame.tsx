import { useState } from 'react';
import { useStore } from '../state/store';
import { ActiveTeamTag, GameHeader, ScoringPanel } from '../components/common';
import { Timer } from '../components/Timer';

/** 5-ойын: «Ой картасы» — интерактивті Mind Map */
export function MindMapGame() {
  const { state, dispatch } = useStore();
  const team = state.activeTeam;
  const map = state.content.mindmap[team];
  const texts = state.mindmap[team] ?? {};
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const n = map.branches.length;

  const onChange = (i: number, text: string) => {
    dispatch({ type: 'MINDMAP_TEXT', team, branch: i, text });
    setSavedAt(new Date().toLocaleTimeString('kk-KZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  };

  return (
    <div className="page game mind-game">
      <GameHeader game="mindmap" />
      <section className="panel-parchment mind-panel" key={team}>
        <div className="mind-top">
          <h2>Ой картасын құрастыр</h2>
          <ActiveTeamTag team={team} />
          <Timer phases={[{ label: 'Дайындық', seconds: 180 }, { label: 'Қорғау', seconds: 120 }]} resetKey={team} />
        </div>
        <p className="mind-task">{map.task}</p>
        <div className={`mind-map n${n}`}>
          <svg className="mind-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {map.branches.map((_, i) => {
              const [x, y] = branchPos(i, n);
              return <path key={i} d={`M50 50 L ${x} ${y}`} vectorEffect="non-scaling-stroke" />;
            })}
          </svg>
          <div className="mind-center">
            <span>{map.center}</span>
          </div>
          {map.branches.map((b, i) => {
            const [x, y] = branchPos(i, n);
            return (
              <label key={i} className="mind-node" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 80}ms` }}>
                <span className="mind-node-head"><i>{b.icon}</i>{b.title}</span>
                <textarea
                  value={texts[i] ?? ''}
                  placeholder="Ойларыңды жаз…"
                  onChange={(e) => onChange(i, e.target.value)}
                  rows={3}
                />
              </label>
            );
          })}
        </div>
        <div className="mind-foot">
          <span className="save-note">{savedAt ? `✓ Автоматты сақталды · ${savedAt}` : 'Мәтін енгізген сайын автоматты сақталады'}</span>
        </div>
      </section>
      <div className="control-row">
        <ScoringPanel game="mindmap" team={team} />
      </div>
    </div>
  );
}

/** Тармақтардың орналасуы (пайызбен): сол жақта 3, оң жақта 3 */
function branchPos(i: number, n: number): [number, number] {
  const layout6: [number, number][] = [[17, 17], [83, 17], [15, 52], [85, 52], [30, 85], [70, 85]];
  if (n === 6) return layout6[i];
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  return [50 + Math.cos(a) * 36, 50 + Math.sin(a) * 36];
}
