import { GAMES, TEAMS, TOTAL_MAX } from '../data/meta';
import { useStore } from '../state/store';
import { TeamEmblem } from '../components/TeamEmblem';

const RULES: Record<string, string> = {
  quiz: 'Әр командаға төрт сұрақ. Жауап беруге 20 секунд. Әр дұрыс жауап – 2 балл. Ең жоғары балл – 8.',
  poetry: 'Мұғалім өлеңнің бастапқы жолын оқиды. Әр командадан екі оқушы кезекпен өлеңді ауызша жалғастырып, атауын айтады. Әр жауапқа 15 секунд. Дәл жалғасы – 2 балл (ішінара дұрыс – 1, қате немесе жауап жоқ – 0), өлеңнің атауы – 1 балл. Ең жоғары балл – 6.',
  prose: 'Мұғалім қарасөзден үзінді оқып, белгіленген тұста кідіреді. Командадан екі оқушы кезекпен ойды жатқа жалғастырып, қарасөздің нөмірін атайды. Әр жауапқа 20 секунд. Дәл жалғасы – 2 балл (ішінара дұрыс – 1), нөмірін анықтау – 1 балл. Мағынасы мен негізгі сөздері сақталған жалғастыру қабылданады.',
  mic: 'Әр командаға өз атауына сәйкес сұрақ беріледі. 15 секунд ойланып, бір өкіл 30 секунд ішінде жауап береді. Қағазға жазбайды. Нақты жауап, Абай шығармасымен байланыс, өмірден мысал, анық әрі жүйелі жеткізу, тұжырымды қорытынды – әрқайсысы 1 балл.',
  mindmap: 'А3 ой картасы. Дайындық – 3 минут, қорғау – әр топқа 2 минут. Мазмұны – 3, безендіруі – 1, қорғауы – 2 балл.',
  puzzle: 'Оқушылар бөліктерді дұрыс ретке келтіріп, қарасөзді анықтап, мағынасын түсіндіреді. Құрастыру – 2, анықтау – 1, түсіндіру – 1 балл.',
  scenario: 'Әр команда жағдаятты талдап, шығармаға сүйеніп шешім ұсынады. Дайындық – 2 минут, әр командаға жауап беруге 1 минут. Мәселені анықтау – 1, мәтінмен байланыстыру – 2, дәлелді кеңес – 2 балл.',
  final: 'Барлық команда бір мезгілде A, B, C, D карточкасын көтереді. 20 сұрақ, әр сұраққа 15 секунд, дұрыс жауапқа 1 балл.',
};

export function RulesPage() {
  const { state, dispatch } = useStore();
  const plan = state.content.timePlan;
  const info = state.content.info;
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
          {info && (
            <>
              <p className="rules-school">{info.school}<br />Пән мұғалімі: {info.teacher}</p>
              <h2>Мақсаты</h2>
              <p>{info.goal}</p>
              <h2>Құралдар</h2>
              <p>{info.tools}</p>
            </>
          )}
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
          {info && (
            <>
              <h2>Сайыстың ашылуы</h2>
              <blockquote className="opening">{info.opening}</blockquote>
            </>
          )}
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
