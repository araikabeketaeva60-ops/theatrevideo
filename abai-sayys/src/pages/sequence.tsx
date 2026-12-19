import type { GameId } from '../data/types';
import { useStore } from '../state/store';
import { sound } from '../lib/sound';

/** Кезекпен берілетін сұрақтар: әр команданың өз индексі, жауап ашу күйі. */
export function useSequence(game: GameId, count: number) {
  const { state, dispatch } = useStore();
  const team = state.activeTeam;
  const index = Math.min(count - 1, state.progress[`${game}:${team}`] ?? 0);
  const revealed = !!state.revealed[`${game}:${team}:${index}`];
  const go = (i: number) => {
    sound.play('click');
    dispatch({ type: 'SET_PROGRESS', game, team, index: Math.max(0, Math.min(count - 1, i)) });
  };
  return {
    team,
    index,
    revealed,
    key: `p${index}`,
    reveal: () => { sound.play('correct'); dispatch({ type: 'REVEAL', game, team, index }); },
    hide: () => dispatch({ type: 'REVEAL', game, team, index, value: false }),
    next: () => go(index + 1),
    prev: () => go(index - 1),
    go,
    isLast: index === count - 1,
  };
}

export function SeqDots({ game, count, index, go, keyPrefix }: { game: GameId; count: number; index: number; go: (i: number) => void; keyPrefix: string }) {
  const { state } = useStore();
  const scores = state.scores[game][state.activeTeam];
  return (
    <div className="seq-dots">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          className={`dot ${i === index ? 'on' : ''} ${scores[`${keyPrefix}${i}`] !== undefined ? 'scored' : ''}`}
          onClick={() => go(i)}
          aria-label={`${i + 1}-сұрақ`}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}
