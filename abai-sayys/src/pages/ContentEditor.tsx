import { useState } from 'react';
import { DEFAULT_CONTENT } from '../data/content';
import type { Content } from '../data/types';
import { TEAM_IDS } from '../data/meta';
import { resetContentStorage, useStore } from '../state/store';

/** Сұрақтардың құрылымын тексеру: санын өзгертуге болмайды (балдар соған байланысты). */
function validate(c: Content): string | null {
  const need: [keyof Content, number][] = [['quiz', 4], ['poetry', 2], ['prose', 2]];
  for (const [k, n] of need) for (const t of TEAM_IDS) {
    const arr = (c[k] as Record<string, unknown[]>)?.[t];
    if (!Array.isArray(arr) || arr.length !== n) return `«${k}.${t}» ішінде дәл ${n} тапсырма болуы керек.`;
  }
  for (const t of TEAM_IDS) {
    if (typeof c.mic?.[t] !== 'string') return `«mic.${t}» мәтін болуы керек.`;
    if (!c.mindmap?.[t]?.branches?.length) return `«mindmap.${t}.branches» бос болмауы керек.`;
    if (!(c.puzzle?.[t]?.pieces?.length >= 2)) return `«puzzle.${t}.pieces» кемінде 2 бөлік болуы керек.`;
    if (!c.scenario?.[t]?.situation) return `«scenario.${t}» толтырылмаған.`;
  }
  if (!Array.isArray(c.final) || c.final.length !== 20) return '«final» ішінде дәл 20 тест сұрағы болуы керек.';
  for (const [i, q] of c.final.entries()) {
    if (q.options?.length !== 4 || ![0, 1, 2, 3].includes(q.correct)) return `${i + 1}-тест: 4 нұсқа және correct (0–3) керек.`;
  }
  return null;
}

/** Мазмұнды өңдеу беті (JSON түрінде) */
export function ContentEditor() {
  const { state, dispatch } = useStore();
  const [text, setText] = useState(() => JSON.stringify(state.content, null, 2));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = () => {
    try {
      const parsed = JSON.parse(text) as Content;
      const err = validate(parsed);
      if (err) { setMsg({ ok: false, text: err }); return; }
      dispatch({ type: 'SET_CONTENT', content: { ...DEFAULT_CONTENT, ...parsed } });
      setMsg({ ok: true, text: 'Сақталды! Жаңа мазмұн барлық ойындарда қолданылады.' });
    } catch (e) {
      setMsg({ ok: false, text: 'JSON қатесі: ' + (e as Error).message });
    }
  };
  const restore = () => {
    resetContentStorage();
    dispatch({ type: 'SET_CONTENT', content: DEFAULT_CONTENT });
    setText(JSON.stringify(DEFAULT_CONTENT, null, 2));
    setMsg({ ok: true, text: 'Бастапқы мазмұн қайтарылды.' });
  };
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = 'abai-sayys-mazmun.json';
    a.click();
  };

  return (
    <div className="page editor">
      <header className="results-head">
        <button type="button" className="btn btn-pill btn-back" onClick={() => dispatch({ type: 'NAV', screen: 'home' })}>‹ Басты бет</button>
        <h1 className="gold-title">Мазмұнды өңдеу</h1>
        <span />
      </header>
      <section className="panel-parchment editor-panel">
        <p className="editor-help">
          Мұнда барлық сұрақтарды, үзінділерді, жағдаяттарды және дұрыс жауаптарды өзгертуге болады. Құрылымды (кілттерді, тапсырма санын) сақтаңыз.
          <br /><b>quiz</b> — Ақынды таны, <b>poetry</b> — Өлең эстафетасы, <b>prose</b> — Қарасөзді жалғап айт, <b>mic</b> — Құпия микрофон, <b>mindmap</b> — Ой картасы,
          <b> puzzle</b> — Даналық пазлы (бөліктер дұрыс ретпен), <b>scenario</b> — Абайша ойлан, <b>final</b> — Зияткер ұрпақ (correct: 0=A, 1=B, 2=C, 3=D).
          Командалар: talap, enbek, terenoi, kanagat.
        </p>
        <textarea className="editor-text" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        {msg && <div className={`editor-msg ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>}
        <div className="results-actions">
          <button type="button" className="btn btn-gold" onClick={save}>💾 Сақтау</button>
          <button type="button" className="btn btn-light" onClick={download}>⬇ JSON жүктеу</button>
          <button type="button" className="btn btn-danger" onClick={restore}>Бастапқы мазмұнға қайтару</button>
        </div>
      </section>
    </div>
  );
}
