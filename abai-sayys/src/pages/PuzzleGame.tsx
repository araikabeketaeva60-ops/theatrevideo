import { useEffect, useRef, useState } from 'react';
import { useStore, type PuzzleState } from '../state/store';
import { ActiveTeamTag, GameHeader, ScoringPanel } from '../components/common';
import { Timer } from '../components/Timer';
import { sound } from '../lib/sound';
import puzzleImg from '../assets/puzzle.webp';

function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return a;
  do {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
  } while (a.every((v, i) => v === i));
  return a;
}
const fresh = (n: number): PuzzleState => ({ order: shuffled(n), slots: Array(n).fill(null), checked: false });

interface Drag { piece: number; from: number | null; x: number; y: number; sx: number; sy: number; moved: boolean; w: number; h: number }

/** 6-ойын: «Даналық пазлы» — Drag and Drop (тінтуір + сенсор) және «басып таңдау» режимі */
export function PuzzleGame() {
  const { state, dispatch } = useStore();
  const team = state.activeTeam;
  const task = state.content.puzzle[team];
  const n = task.pieces.length;
  const saved = state.puzzle[team];
  const pz: PuzzleState = saved && saved.slots.length === n ? saved : fresh(n);
  const [selected, setSelected] = useState<{ piece: number; from: number | null } | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [showSource, setShowSource] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const dragRef = useRef<Drag | null>(null);
  dragRef.current = drag;

  useEffect(() => {
    if (!saved || saved.slots.length !== n) dispatch({ type: 'PUZZLE_SET', team, puzzle: pz });
    setSelected(null); setShowSource(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [team, n]);

  const save = (p: PuzzleState) => dispatch({ type: 'PUZZLE_SET', team, puzzle: p });

  /** Бөлікті ұяшыққа қою (бос болмаса — орын ауыстыру) */
  const place = (piece: number, from: number | null, slot: number | null) => {
    const slots = [...pz.slots];
    if (from !== null) slots[from] = null;
    if (slot !== null) {
      const occupant = slots[slot];
      if (occupant !== null && occupant !== undefined && from !== null) slots[from] = occupant;
      slots[slot] = piece;
    }
    sound.play('click');
    save({ ...pz, slots, checked: false });
    setSelected(null);
  };

  const pool = pz.order.filter((p) => !pz.slots.includes(p));
  const correctCount = pz.slots.filter((p, i) => p === i).length;
  const allPlaced = pz.slots.every((s) => s !== null);
  const solved = pz.checked && correctCount === n;
  const suggestion = correctCount === n ? 2 : correctCount >= Math.ceil(n / 2) ? 1 : 0;

  const check = () => {
    save({ ...pz, checked: true });
    sound.play(correctCount === n ? 'victory' : 'wrong');
  };

  /* ---- Pointer events: тінтуір, қалам және сенсорлы тақта ---- */
  const onDown = (e: React.PointerEvent, piece: number, from: number | null) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({ piece, from, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, w: r.width, h: r.height });
  };
  const onMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const moved = d.moved || Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 8;
    setDrag({ ...d, x: e.clientX, y: e.clientY, moved });
    if (moved) setHover(slotAt(e.clientX, e.clientY));
  };
  const onUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    setDrag(null); setHover(null);
    if (!d) return;
    if (!d.moved) {
      // Басу: таңдау / таңдаудан шығару / ұяшықтан қайтару
      if (selected && selected.piece === d.piece) setSelected(null);
      else if (selected && d.from !== null) place(selected.piece, selected.from, d.from);
      else setSelected({ piece: d.piece, from: d.from });
      return;
    }
    const slot = slotAt(e.clientX, e.clientY);
    if (slot !== null) place(d.piece, d.from, slot);
    else if (overPool(e.clientX, e.clientY) && d.from !== null) place(d.piece, d.from, null);
  };

  const onSlotClick = (i: number) => {
    if (selected) place(selected.piece, selected.from, i);
  };

  const piece = (p: number, from: number | null) => {
    const status = pz.checked && from !== null ? (p === from ? 'ok' : 'bad') : '';
    const isSel = selected?.piece === p;
    const dragging = drag?.piece === p && drag.moved;
    return (
      <div
        key={p}
        className={`piece ${status} ${isSel ? 'sel' : ''} ${dragging ? 'ghosted' : ''} ${from !== null ? 'in-slot' : ''}`}
        onPointerDown={(e) => onDown(e, p, from)}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => { setDrag(null); setHover(null); }}
        role="button"
        tabIndex={0}
        aria-pressed={isSel}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelected(isSel ? null : { piece: p, from }); }}
      >
        <span className="knob" aria-hidden />
        <span className="piece-text">{task.pieces[p]}</span>
      </div>
    );
  };

  return (
    <div className="page game puzzle-game">
      <GameHeader game="puzzle">
        <img className="gh-art" src={puzzleImg} alt="" aria-hidden />
      </GameHeader>
      <section className={`panel-parchment puzzle-panel ${solved ? 'solved' : ''}`}>
        <div className="puzzle-top">
          <span className="task-pill">Бөліктерді ретімен орналастыр</span>
          <ActiveTeamTag team={team} />
          <Timer phases={[{ label: 'Құрастыру', seconds: 240 }]} resetKey={team} />
        </div>
        <div className="slots" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
          {pz.slots.map((p, i) => (
            <div
              key={i}
              data-slot={i}
              className={`slot ${p === null ? 'empty' : ''} ${hover === i ? 'hover' : ''} ${selected && p === null ? 'target' : ''}`}
              onClick={() => p === null && onSlotClick(i)}
            >
              <span className="slot-no">{i + 1}</span>
              {p !== null && piece(p, i)}
            </div>
          ))}
        </div>
        <div className="pool" data-pool>
          {pool.length ? pool.map((p) => piece(p, null)) : <span className="pool-empty">Барлық бөлік орналастырылды — «Тексеру» батырмасын бас</span>}
        </div>
        <p className="puzzle-help">Бөлікті сүйреп апар немесе басып таңдап, керекті ұяшықты бас. Ұяшықтағы бөлікті басып, басқа бөлікпен орнын ауыстыруға болады.</p>
        <div className="puzzle-actions">
          <button type="button" className="btn btn-gold btn-lg" onClick={check} disabled={!allPlaced}>✔ Тексеру</button>
          <button type="button" className="btn btn-light btn-lg" onClick={() => { save(fresh(n)); setSelected(null); sound.play('click'); }}>⟳ Қайта құрастыру</button>
          <button type="button" className="btn btn-teal" onClick={() => setShowSource((v) => !v)}>
            {showSource ? `📖 ${task.source}` : '📖 Қай қарасөз? (жауап)'}
          </button>
        </div>
        {pz.checked && (
          <div className={`check-result ${solved ? 'win' : 'lose'}`}>
            {solved ? '🏆 Керемет! Пазл толық дұрыс құрастырылды!' : `Дұрыс орналасқан бөліктер: ${correctCount} / ${n}`}
          </div>
        )}
        {solved && <div className="win-burst" aria-hidden />}
      </section>
      <div className="control-row">
        {pz.checked && (
          <button type="button" className="btn btn-gold" onClick={() => dispatch({ type: 'SET_SCORE', game: 'puzzle', team, key: 'assemble', value: suggestion })}>
            🤖 Жүйе ұсынған балды қою: {suggestion}
          </button>
        )}
        <ScoringPanel game="puzzle" team={team} />
      </div>
      {drag?.moved && (
        <div className="piece drag-ghost" style={{ left: drag.x - drag.w / 2, top: drag.y - drag.h / 2, width: drag.w, height: drag.h }}>
          <span className="knob" aria-hidden />
          <span className="piece-text">{task.pieces[drag.piece]}</span>
        </div>
      )}
    </div>
  );
}

function slotAt(x: number, y: number): number | null {
  const els = document.elementsFromPoint(x, y);
  for (const el of els) {
    const s = (el as HTMLElement).closest?.('[data-slot]') as HTMLElement | null;
    if (s && !s.classList.contains('drag-ghost')) return Number(s.dataset.slot);
  }
  return null;
}
function overPool(x: number, y: number) {
  return document.elementsFromPoint(x, y).some((el) => (el as HTMLElement).closest?.('[data-pool]'));
}
