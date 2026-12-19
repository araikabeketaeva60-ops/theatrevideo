import { GAMES, TEAMS, TOTAL_MAX } from '../data/meta';
import { useStore } from '../state/store';
import { TeamEmblem } from '../components/TeamEmblem';

const RULES: Record<string, string> = {
  quiz: 'Әр командаға 4 сұрақ. Жауап беруге 20 секунд. Дұрыс жауап — 2 балл, қате — 0.',
  poetry: 'Өлеңнің бірінші жолы беріледі. 15 секундта жалғасын жатқа айтып, атауын табу керек. Толық — 2, ішінара — 1, атауы — қосымша 1 балл (үзіндіге ең көбі 3).',
  prose: 'Қарасөздің басы беріледі. 20 секундта жалғасын айтып, нешінші қарасөз екенін анықтау керек. Дәл — 2, ішінара — 1, нөмірі — 1 балл.',
  mic: 'Дайындық — 15 секунд, жауап — 30 секунд. Бес критерийдің әрқайсысы — 1 балл.',
  mindmap: 'Дайындық — 3 минут, қорғау — 2 минут. Мазмұны — 3, безендірілуі — 1, қорғауы — 2 балл.',
  puzzle: 'Қарасөз үзіндісінің бөліктерін ретімен құрастыру. Құрастыру — 2, қарасөзді анықтау — 1, мағынасын түсіндіру — 1 балл.',
  scenario: 'Дайындық — 2 минут, жауап — 1 минут. Мәселені анықтау — 1, Абай шығармасымен байланыстыру — 2, дәлелді кеңес — 2 балл.',
  final: '20 тест сұрағы, әрқайсысына 15 секунд. Барлық команда бір мезгілде A, B, C, D карточкасын көтереді. Дұрыс жауап — 1 балл.',
};

export function RulesPage() {
  const { state, dispatch } = useStore();
  const plan = state.content.timePlan;
  const planTotal = plan.reduce((a, b) => a + b.minutes, 0);
  return (
    <div className="page rules">
      <header className="results-head">
        <button type="button" className="btn btn-pill btn-back" onClick={() => dispatch({ type: 'NAV', screen: 'home' })}>‹ Басты бет</button>
        <h1 className="gold-title">Сайыс ережесі</h1>
        <span className="date-pill">Ең жоғары ұпай: {TOTAL_MAX}</span>
      </header>
      <div className="rules-grid">
        <section className="panel-parchment rules-panel">
          <h2>Командалар</h2>
          <div className="rules-teams">{TEAMS.map((t) => <TeamEmblem key={t.id} team={t.id} size="sm" />)}</div>
          <p>Команда атаулары Абайдың «Ғылым таппай мақтанба» өлеңіндегі бес асыл істен алынған: <i>талап, еңбек, терең ой, қанағат, рақым</i>.</p>
          <h2>Ойындар мен бағалау</h2>
          <ol className="rules-list">
            {GAMES.map((g) => (
              <li key={g.id}>
                <b>{g.title}</b> <span className="badge-gold sm">★ {g.max} балл</span>
                <p>{RULES[g.id]}</p>
              </li>
            ))}
          </ol>
          <p className="rules-total">Барлығы: <b>{TOTAL_MAX} балл</b></p>
        </section>
        <section className="panel-parchment rules-panel">
          <h2>Уақыт жоспары · {planTotal} минут</h2>
          <table className="plan-table">
            <tbody>
              {plan.map((p, i) => (
                <tr key={i}><td>{p.stage}</td><td>{p.minutes} мин</td></tr>
              ))}
            </tbody>
          </table>
          <h2>Мұғалімге нұсқаулық</h2>
          <ul className="rules-list plain">
            <li>Команда эмблемасын басу арқылы кезекті команданы таңдаңыз — экранда сол командаға тиесілі тапсырма ашылады.</li>
            <li>Таймерді «Бастау» батырмасымен іске қосыңыз. Уақыт біткенде дыбыс беріледі, бірақ ұпай өздігінен өзгермейді.</li>
            <li>Ауызша жауаптарды тыңдап, ұпайды өзіңіз қойыңыз. Қойылған ұпайды қайта басып өзгертуге немесе алып тастауға болады.</li>
            <li>«↶» батырмасы соңғы бағалау әрекетін болдырмайды.</li>
            <li>Барлық нәтиже браузерде автоматты сақталады — бетті жаңартсаңыз да жоғалмайды.</li>
            <li>«⚙ Мұғалім» панелінде ойындарды ауыстыру, дыбыс, толық экран, сайысты аяқтау және жаңа сайыс бастау бар.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
