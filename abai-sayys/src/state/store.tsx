import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { Content, GameId, Screen, TeamId } from '../data/types';
import { CRITERIA, GAMES, TEAM_IDS, gameById } from '../data/meta';
import { DEFAULT_CONTENT } from '../data/content';
import { sound } from '../lib/sound';
import { emitPop } from '../lib/events';

const STATE_KEY = 'abai-sayys-state-v1';
const CONTENT_KEY = 'abai-sayys-content-v1';

type TeamScores = Record<string, number>;
export type Scores = Record<GameId, Record<TeamId, TeamScores>>;
export type Letter = 0 | 1 | 2 | 3;

export interface PuzzleState { order: number[]; slots: (number | null)[]; checked: boolean }

export interface State {
  screen: Screen;
  activeTeam: TeamId;
  soundOn: boolean;
  scores: Scores;
  completed: Partial<Record<GameId, boolean>>;
  /** `${game}:${team}` → ағымдағы сұрақ индексі */
  progress: Record<string, number>;
  /** `${game}:${team}:${index}` → жауап ашылды ма */
  revealed: Record<string, boolean>;
  mindmap: Record<TeamId, Record<number, string>>;
  puzzle: Partial<Record<TeamId, PuzzleState>>;
  finalIndex: number;
  finalAnswers: Record<number, Partial<Record<TeamId, Letter>>>;
  finalRevealed: Record<number, boolean>;
  tiebreak: Record<TeamId, number>;
  finished: boolean;
  history: Snapshot[];
  content: Content;
}

type Snapshot = Pick<State, 'scores' | 'completed' | 'finalAnswers' | 'finalRevealed' | 'tiebreak'> & { label: string };

const emptyScores = (): Scores =>
  Object.fromEntries(GAMES.map((g) => [g.id, Object.fromEntries(TEAM_IDS.map((t) => [t, {}]))])) as Scores;
const emptyPerTeam = <T,>(v: () => T) => Object.fromEntries(TEAM_IDS.map((t) => [t, v()])) as Record<TeamId, T>;

function loadContent(): Content {
  try {
    const raw = localStorage.getItem(CONTENT_KEY);
    if (raw) return { ...DEFAULT_CONTENT, ...JSON.parse(raw) };
  } catch { /* жоқ */ }
  return DEFAULT_CONTENT;
}

export function freshState(content: Content = loadContent(), soundOn = true): State {
  return {
    screen: 'home',
    activeTeam: 'talap',
    soundOn,
    scores: emptyScores(),
    completed: {},
    progress: {},
    revealed: {},
    mindmap: emptyPerTeam(() => ({})),
    puzzle: {},
    finalIndex: 0,
    finalAnswers: {},
    finalRevealed: {},
    tiebreak: emptyPerTeam(() => 0),
    finished: false,
    history: [],
    content,
  };
}

interface Hot { snapshot?: (fn: () => unknown) => void; data?: { state?: string } }
const hot = (): Hot | undefined => (window as unknown as { claude?: { hot?: Hot } }).claude?.hot;

function loadState(): State {
  const base = freshState();
  try {
    let raw: string | null = null;
    try { raw = localStorage.getItem(STATE_KEY); } catch { /* жоқ */ }
    raw = raw ?? hot()?.data?.state ?? null;
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<State>;
    const scores = emptyScores();
    for (const g of GAMES) for (const t of TEAM_IDS) scores[g.id][t] = { ...(saved.scores?.[g.id]?.[t] ?? {}) };
    return { ...base, ...saved, scores, content: base.content, screen: saved.screen === 'editor' ? 'home' : saved.screen ?? 'home' };
  } catch {
    return base;
  }
}

export type Action =
  | { type: 'NAV'; screen: Screen }
  | { type: 'SET_TEAM'; team: TeamId }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'SET_SCORE'; game: GameId; team: TeamId; key: string; value: number | null }
  | { type: 'SET_PROGRESS'; game: GameId; team: TeamId; index: number }
  | { type: 'REVEAL'; game: GameId; team: TeamId; index: number; value?: boolean }
  | { type: 'MARK_COMPLETE'; game: GameId; value: boolean }
  | { type: 'MINDMAP_TEXT'; team: TeamId; branch: number; text: string }
  | { type: 'PUZZLE_SET'; team: TeamId; puzzle: PuzzleState }
  | { type: 'FINAL_INDEX'; index: number }
  | { type: 'FINAL_ANSWER'; index: number; team: TeamId; letter: Letter | null }
  | { type: 'FINAL_REVEAL'; index: number }
  | { type: 'TIEBREAK'; team: TeamId; delta: number }
  | { type: 'FINISH'; value: boolean }
  | { type: 'UNDO' }
  | { type: 'RESET_ALL' }
  | { type: 'SET_CONTENT'; content: Content };

const snap = (s: State, label: string): Snapshot => ({
  label,
  scores: s.scores,
  completed: s.completed,
  finalAnswers: s.finalAnswers,
  finalRevealed: s.finalRevealed,
  tiebreak: s.tiebreak,
});
const pushHistory = (s: State, label: string) => [...s.history.slice(-39), snap(s, label)];

/** Бір ойынның барлық критерийін бағалаған командалар саны төртеу болса — ойын аяқталды. */
function autoComplete(s: State, game: GameId): State['completed'] {
  const crit = CRITERIA[game];
  const all = TEAM_IDS.every((t) => crit.every((c) => s.scores[game][t][c.key] !== undefined));
  return all ? { ...s.completed, [game]: true } : s.completed;
}

function setScore(s: State, game: GameId, team: TeamId, key: string, value: number | null): Scores {
  const crit = CRITERIA[game].find((c) => c.key === key);
  const teamScores = { ...s.scores[game][team] };
  if (value === null) delete teamScores[key];
  else {
    // Критерий мен ойынның максимумынан асырмау
    let v = Math.max(0, Math.min(crit ? crit.max : value, value));
    const others = Object.entries(teamScores).filter(([k]) => k !== key).reduce((a, [, n]) => a + n, 0);
    v = Math.min(v, gameById(game).max - others);
    teamScores[key] = v;
  }
  return { ...s.scores, [game]: { ...s.scores[game], [team]: teamScores } };
}

function finalScoresFor(s: State, index: number, answers: State['finalAnswers'], scores: Scores): Scores {
  const q = s.content.final[index];
  const out = { ...scores, final: { ...scores.final } };
  for (const t of TEAM_IDS) {
    const a = answers[index]?.[t];
    out.final[t] = { ...out.final[t], [`q${index}`]: a !== undefined && a === q.correct ? 1 : 0 };
  }
  return out;
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'NAV':
      return { ...s, screen: a.screen };
    case 'SET_TEAM':
      return { ...s, activeTeam: a.team };
    case 'TOGGLE_SOUND':
      return { ...s, soundOn: !s.soundOn };
    case 'SET_SCORE': {
      const scores = setScore(s, a.game, a.team, a.key, a.value);
      const next = { ...s, scores, history: pushHistory(s, 'Ұпай') };
      return { ...next, completed: autoComplete(next, a.game) };
    }
    case 'SET_PROGRESS':
      return { ...s, progress: { ...s.progress, [`${a.game}:${a.team}`]: a.index } };
    case 'REVEAL':
      return { ...s, revealed: { ...s.revealed, [`${a.game}:${a.team}:${a.index}`]: a.value ?? true } };
    case 'MARK_COMPLETE':
      return { ...s, completed: { ...s.completed, [a.game]: a.value }, history: pushHistory(s, 'Аяқтау') };
    case 'MINDMAP_TEXT':
      return { ...s, mindmap: { ...s.mindmap, [a.team]: { ...s.mindmap[a.team], [a.branch]: a.text } } };
    case 'PUZZLE_SET':
      return { ...s, puzzle: { ...s.puzzle, [a.team]: a.puzzle } };
    case 'FINAL_INDEX':
      return { ...s, finalIndex: Math.max(0, Math.min(s.content.final.length - 1, a.index)) };
    case 'FINAL_ANSWER': {
      const cur = { ...(s.finalAnswers[a.index] ?? {}) };
      if (a.letter === null) delete cur[a.team];
      else cur[a.team] = a.letter;
      const finalAnswers = { ...s.finalAnswers, [a.index]: cur };
      let scores = s.scores;
      let history = s.history;
      if (s.finalRevealed[a.index]) {
        scores = finalScoresFor(s, a.index, finalAnswers, s.scores);
        history = pushHistory(s, 'Жауапты түзету');
      }
      return { ...s, finalAnswers, scores, history };
    }
    case 'FINAL_REVEAL': {
      const scores = finalScoresFor(s, a.index, s.finalAnswers, s.scores);
      const next = { ...s, scores, finalRevealed: { ...s.finalRevealed, [a.index]: true }, history: pushHistory(s, 'Жауап ашу') };
      return { ...next, completed: autoComplete(next, 'final') };
    }
    case 'TIEBREAK':
      return { ...s, tiebreak: { ...s.tiebreak, [a.team]: Math.max(0, s.tiebreak[a.team] + a.delta) }, history: pushHistory(s, 'Шешуші сұрақ') };
    case 'FINISH':
      return { ...s, finished: a.value, screen: a.value ? 'winner' : s.screen };
    case 'UNDO': {
      const last = s.history[s.history.length - 1];
      if (!last) return s;
      const { label: _label, ...rest } = last;
      return { ...s, ...rest, history: s.history.slice(0, -1) };
    }
    case 'RESET_ALL':
      return freshState(s.content, s.soundOn);
    case 'SET_CONTENT':
      return { ...s, content: a.content };
  }
}

/* ---------- Есептеу функциялары ---------- */
export const gameScore = (s: State, game: GameId, team: TeamId) =>
  Math.min(gameById(game).max, Object.values(s.scores[game][team]).reduce((a, b) => a + b, 0));
export const totalScore = (s: State, team: TeamId) => GAMES.reduce((a, g) => a + gameScore(s, g.id, team), 0);

export interface Ranked { team: TeamId; total: number; tiebreak: number; place: number; tied: boolean }
export function ranking(s: State): Ranked[] {
  const rows = TEAM_IDS.map((t) => ({ team: t, total: totalScore(s, t), tiebreak: s.tiebreak[t] }));
  rows.sort((a, b) => b.total - a.total || b.tiebreak - a.tiebreak);
  return rows.map((r) => {
    const firstEq = rows.findIndex((x) => x.total === r.total && x.tiebreak === r.tiebreak);
    const tied = rows.filter((x) => x.total === r.total && x.tiebreak === r.tiebreak).length > 1;
    return { ...r, place: firstEq + 1, tied };
  });
}

/* ---------- Context ---------- */
interface Ctx { state: State; dispatch: (a: Action) => void }
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(reducer, undefined, loadState);

  const json = useMemo(() => { const { content: _c, ...rest } = state; return JSON.stringify(rest); }, [state]);
  useEffect(() => {
    try { localStorage.setItem(STATE_KEY, json); } catch { /* сақтау мүмкін емес */ }
  }, [json]);
  // Claude Artifact ішінде жаңа нұсқа жүктелгенде күйді сақтау
  useEffect(() => { try { hot()?.snapshot?.(() => ({ state: json })); } catch { /* */ } }, [json]);

  useEffect(() => sound.setEnabled(state.soundOn), [state.soundOn]);

  const value = useMemo<Ctx>(() => {
    const dispatch = (a: Action) => {
      // «+N» анимациясы мен дыбыс
      if (a.type === 'SET_SCORE' && a.value !== null) {
        const prev = state.scores[a.game][a.team][a.key] ?? 0;
        const next = setScore(state, a.game, a.team, a.key, a.value)[a.game][a.team][a.key];
        if (next > prev) { emitPop(`+${next - prev}`, a.team); sound.play('correct'); }
        else if (next === 0 && prev === 0) sound.play('click');
      }
      if (a.type === 'FINAL_REVEAL') {
        const q = state.content.final[a.index];
        const any = TEAM_IDS.some((t) => state.finalAnswers[a.index]?.[t] === q.correct);
        sound.play(any ? 'correct' : 'wrong');
        TEAM_IDS.forEach((t, i) => {
          if (state.finalAnswers[a.index]?.[t] === q.correct && !state.finalRevealed[a.index]) setTimeout(() => emitPop('+1', t), i * 120);
        });
      }
      if (a.type === 'SET_CONTENT') {
        try { localStorage.setItem(CONTENT_KEY, JSON.stringify(a.content)); } catch { /* */ }
      }
      rawDispatch(a);
    };
    return { state, dispatch };
  }, [state]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider жоқ');
  return c;
}

export function resetContentStorage() {
  try { localStorage.removeItem(CONTENT_KEY); } catch { /* */ }
}
