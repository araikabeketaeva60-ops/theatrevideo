export type TeamId = 'talap' | 'enbek' | 'terenoi' | 'kanagat';
export type GameId = 'quiz' | 'poetry' | 'prose' | 'mic' | 'mindmap' | 'puzzle' | 'scenario' | 'final';
export type Screen = 'home' | 'rules' | 'results' | 'winner' | 'editor' | GameId;

export interface QuizQuestion { q: string; a: string }
export interface PoemItem { first: string; rest: string[]; title: string }
export interface ProseItem { start: string; rest: string; number: string }
export interface MindBranch { title: string; icon: string }
export interface MindMapTask { center: string; task: string; branches: MindBranch[] }
export interface PuzzleTask { pieces: string[]; source: string }
export interface ScenarioTask { situation: string; task: string }
export interface FinalQuestion { q: string; options: [string, string, string, string]; correct: 0 | 1 | 2 | 3 }
export interface ContestInfo {
  school: string; teacher: string; goal: string; tools: string; opening: string;
  micIntro: string; dedication: string; award: string; gift: string; song: string;
}
export interface TimeStage { stage: string; minutes: number }

/** Сайыстың барлық мазмұны. Интерфейс кодынан бөлек сақталады. */
export interface Content {
  info: ContestInfo;
  quiz: Record<TeamId, QuizQuestion[]>;
  poetry: Record<TeamId, PoemItem[]>;
  prose: Record<TeamId, ProseItem[]>;
  mic: Record<TeamId, string>;
  mindmap: Record<TeamId, MindMapTask>;
  puzzle: Record<TeamId, PuzzleTask>;
  scenario: Record<TeamId, ScenarioTask>;
  final: FinalQuestion[];
  tiebreak: QuizQuestion[];
  timePlan: TimeStage[];
}

export interface Criterion { key: string; label: string; max: number; options?: number[] }
