import { useState } from 'react';
import { GAMES, TEAMS, TOTAL_MAX, PLACE_TITLES, teamById } from '../data/meta';
import { gameScore, ranking, totalScore, useStore } from '../state/store';
import { TeamEmblem } from '../components/TeamEmblem';
import { toggleFullscreen } from '../components/common';
import trophy from '../assets/trophy.webp';
import abaiSide from '../assets/abai_side.webp';

function buildRows(state: ReturnType<typeof useStore>['state']) {
  const head = ['Тапсырма', 'Макс.', ...TEAMS.map((t) => t.name)];
  const rows = GAMES.map((g) => [g.title, String(g.max), ...TEAMS.map((t) => String(gameScore(state, g.id, t.id)))]);
  rows.push(['Жалпы', String(TOTAL_MAX), ...TEAMS.map((t) => String(totalScore(state, t.id)))]);
  const r = ranking(state);
  rows.push([]);
  rows.push(['Орын', 'Команда', 'Балл', 'Атақ']);
  r.forEach((x) => rows.push([String(x.place), teamById(x.team).name, String(x.total), PLACE_TITLES[x.place - 1]]));
  return [head, ...rows];
}

export async function copyTable(state: ReturnType<typeof useStore>['state']) {
  const text = buildRows(state).map((r) => r.join('\t')).join('\n');
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

export function exportCsv(state: ReturnType<typeof useStore>['state']) {
  const csv = '\uFEFF' + buildRows(state).map((row) => row.map((c) => `"${(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `abai-sayys-natizhe-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** Толық нәтиже беті */
export function ResultsDashboard() {
  const { state, dispatch } = useStore();
  const rank = ranking(state);
  const leader = rank[0];
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <div className="page results">
      <header className="results-head">
        <button type="button" className="btn btn-pill btn-back" onClick={() => dispatch({ type: 'NAV', screen: 'home' })}>‹ Басты бет</button>
        <h1 className="gold-title"><span className="orn-l" />Толық нәтиже<span className="orn-r" /></h1>
        <span className="date-pill">{new Date().toLocaleDateString('kk-KZ')}</span>
      </header>

      <section className="podium-row">
        <img className="results-abai" src={abaiSide} alt="" aria-hidden />
        <div className="podium">
          {TEAMS.slice(0, 2).map((t) => <ResultShield key={t.id} team={t.id} />)}
          <div className="trophy-wrap">
            <div className="rays" aria-hidden />
            <img src={trophy} alt="Алтын кубок" />
            {leader.total > 0 && <span className="leader-tag">{leader.tied ? 'Тең нәтиже' : `Көшбасшы: ${teamById(leader.team).name}`}</span>}
          </div>
          {TEAMS.slice(2).map((t) => <ResultShield key={t.id} team={t.id} />)}
        </div>
      </section>

      <section className="panel-parchment table-panel">
        <div className="table-title"><span>Нәтижелер кестесі</span></div>
        <div className="table-scroll">
          <table className="results-table">
            <thead>
              <tr>
                <th>Тапсырма</th>
                <th>Макс.</th>
                {TEAMS.map((t) => <th key={t.id} style={{ '--tl': t.light } as React.CSSProperties}>{t.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {GAMES.map((g) => (
                <tr key={g.id} onClick={() => dispatch({ type: 'NAV', screen: g.id })} title="Ойынға өтіп, ұпайды түзету">
                  <td className="t-name">{state.completed[g.id] ? <span className="ok">✓</span> : <span className="no">○</span>} {g.title}</td>
                  <td>{g.max}</td>
                  {TEAMS.map((t) => {
                    const v = gameScore(state, g.id, t.id);
                    const best = Math.max(...TEAMS.map((x) => gameScore(state, g.id, x.id)));
                    return <td key={t.id} className={v > 0 && v === best ? 'best' : ''}>{v}</td>;
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Жалпы</td>
                <td>{TOTAL_MAX}</td>
                {TEAMS.map((t) => <td key={t.id}>{totalScore(state, t.id)}</td>)}
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="rank-strip">
          {rank.map((r) => (
            <span key={r.team} className="rank-chip" style={{ '--tl': teamById(r.team).light } as React.CSSProperties}>
              <b>{r.place}</b> {teamById(r.team).name} · {r.total} балл{r.tied ? ' (тең)' : ''}
            </span>
          ))}
        </div>
      </section>

      <div className="results-actions">
        <button type="button" className="btn btn-gold" onClick={() => window.print()}>🖨 PDF / басып шығару</button>
        <button type="button" className="btn btn-gold" onClick={() => exportCsv(state)}>⬇ CSV жүктеу</button>
        <button type="button" className="btn btn-gold" onClick={async () => setCopied((await copyTable(state)) ? '✓ Көшірілді — Excel/Word-қа қойыңыз' : 'Көшіру мүмкін болмады')}>
          📋 {copied ?? 'Кестені көшіру'}
        </button>
        <button type="button" className="btn btn-light" onClick={toggleFullscreen}>⛶ Толық экран</button>
        <button type="button" className="btn btn-gold btn-lg" onClick={() => dispatch({ type: 'FINISH', value: true })}>🏆 Сайысты аяқтау</button>
        <button type="button" className="btn btn-light" onClick={() => dispatch({ type: 'NAV', screen: 'home' })}>⌂ Басты бет</button>
      </div>
    </div>
  );
}

function ResultShield({ team }: { team: (typeof TEAMS)[number]['id'] }) {
  const { state } = useStore();
  const v = totalScore(state, team);
  return (
    <div className="result-shield">
      <TeamEmblem team={team} size="lg" active={state.activeTeam === team} />
      <span className="rs-score">{v} / {TOTAL_MAX}</span>
      <span className="rs-bar"><i style={{ width: `${(v / TOTAL_MAX) * 100}%`, background: teamById(team).light }} /></span>
    </div>
  );
}
