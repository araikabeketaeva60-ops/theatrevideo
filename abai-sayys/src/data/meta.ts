import type { Criterion, GameId, TeamId } from './types';
import cardQuiz from '../assets/card_quiz.webp';
import cardPoetry from '../assets/card_poetry.webp';
import cardProse from '../assets/card_prose.webp';
import cardMic from '../assets/card_mic.webp';
import cardMind from '../assets/card_mind.webp';
import cardPuzzle from '../assets/card_puzzle.webp';
import cardScen from '../assets/card_scen.webp';
import cardFinal from '../assets/card_final.webp';

export interface TeamMeta { id: TeamId; name: string; color: string; dark: string; light: string }

export const TEAMS: TeamMeta[] = [
  { id: 'talap', name: 'Талап', color: '#0f6f86', dark: '#063845', light: '#38b6cf' },
  { id: 'enbek', name: 'Еңбек', color: '#1d6b3a', dark: '#0b3519', light: '#4fbf72' },
  { id: 'terenoi', name: 'Терең ой', color: '#4b2a8c', dark: '#241046', light: '#9b74e6' },
  { id: 'kanagat', name: 'Қанағат', color: '#7c1d2c', dark: '#3d0a13', light: '#d8566b' },
];
export const TEAM_IDS: TeamId[] = TEAMS.map((t) => t.id);
export const teamById = (id: TeamId) => TEAMS.find((t) => t.id === id)!;

export interface GameMeta {
  id: GameId;
  no: number;
  title: string;
  max: number;
  card: string;
  short: string;
}

export const GAMES: GameMeta[] = [
  { id: 'quiz', no: 1, title: 'Ақынды таны', max: 8, card: cardQuiz, short: '4 сұрақ · 20 с · 0/2 балл' },
  { id: 'poetry', no: 2, title: 'Өлең эстафетасы', max: 6, card: cardPoetry, short: '2 үзінді · 15 с · 0–3 балл' },
  { id: 'prose', no: 3, title: 'Қарасөзді жалғап айт', max: 6, card: cardProse, short: '2 үзінді · 20 с · 0–3 балл' },
  { id: 'mic', no: 4, title: 'Құпия микрофон', max: 5, card: cardMic, short: '15 с дайындық · 30 с жауап' },
  { id: 'mindmap', no: 5, title: 'Ой картасы', max: 6, card: cardMind, short: '3 мин дайындық · 2 мин қорғау' },
  { id: 'puzzle', no: 6, title: 'Даналық пазлы', max: 4, card: cardPuzzle, short: 'Сүйреп орналастыр · 4 мин' },
  { id: 'scenario', no: 7, title: 'Абайша ойлан', max: 5, card: cardScen, short: '2 мин дайындық · 1 мин жауап' },
  { id: 'final', no: 8, title: 'Зияткер ұрпақ', max: 20, card: cardFinal, short: '20 тест · 15 с · A/B/C/D' },
];
export const gameById = (id: GameId) => GAMES.find((g) => g.id === id)!;
export const TOTAL_MAX = GAMES.reduce((s, g) => s + g.max, 0); // 60

/** Әр ойынның бағалау критерийлері (кілт → ең жоғары балл). Қосындысы ойынның максимумына тең. */
export const CRITERIA: Record<GameId, Criterion[]> = {
  quiz: [0, 1, 2, 3].map((i) => ({ key: `q${i}`, label: `${i + 1}-сұрақ`, max: 2, options: [0, 2] })),
  poetry: [0, 1].map((i) => ({ key: `p${i}`, label: `${i + 1}-үзінді`, max: 3, options: [0, 1, 2, 3] })),
  prose: [0, 1].map((i) => ({ key: `p${i}`, label: `${i + 1}-үзінді`, max: 3, options: [0, 1, 2, 3] })),
  mic: [
    { key: 'c0', label: 'Сұраққа нақты жауап берді', max: 1 },
    { key: 'c1', label: 'Абай шығармасымен байланыстырды', max: 1 },
    { key: 'c2', label: 'Өмірден мысал келтірді', max: 1 },
    { key: 'c3', label: 'Ойын анық әрі жүйелі жеткізді', max: 1 },
    { key: 'c4', label: 'Тұжырымды қорытынды жасады', max: 1 },
  ],
  mindmap: [
    { key: 'content', label: 'Мазмұны', max: 3, options: [0, 1, 2, 3] },
    { key: 'design', label: 'Безендірілуі', max: 1, options: [0, 1] },
    { key: 'defense', label: 'Қорғауы', max: 2, options: [0, 1, 2] },
  ],
  puzzle: [
    { key: 'assemble', label: 'Пазлды дұрыс құрастыру', max: 2, options: [0, 1, 2] },
    { key: 'identify', label: 'Қарасөзді анықтау', max: 1, options: [0, 1] },
    { key: 'meaning', label: 'Мағынасын түсіндіру', max: 1, options: [0, 1] },
  ],
  scenario: [
    { key: 'problem', label: 'Мәселені анықтау', max: 1, options: [0, 1] },
    { key: 'link', label: 'Абай шығармасымен байланыстыру', max: 2, options: [0, 1, 2] },
    { key: 'advice', label: 'Дәлелді кеңес ұсыну', max: 2, options: [0, 1, 2] },
  ],
  final: Array.from({ length: 20 }, (_, i) => ({ key: `q${i}`, label: `${i + 1}`, max: 1 })),
};

export const PLACE_TITLES = [
  'Абай мұрасының білгірлері',
  'Зерделі ойшылдар',
  'Тапқыр талапкерлер',
  'Ізденімпаз жас өрендер',
];

export const LETTERS = ['A', 'B', 'C', 'D'] as const;
