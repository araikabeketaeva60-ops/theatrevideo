import {Html5Audio, Sequence, staticFile} from 'remotion';
import {f, T} from '../lib';

const a = (n: string) => staticFile(`audio/${n}.wav`);
/** [файл, секунда, громкость] — каждый звук привязан к визуальному событию из T. */
export const SFX: [string, number, number][] = [
  ['impact', 0, 0.42], ['glitch', 0, 0.14], ['error', T.qate + 0.1, 0.16], ['glitch', 0.63, 0.12], ['sweep', T.second - 0.4, 0.22],
  ['whoosh', T.toAll - 0.25, 0.22], ['pop1', T.one + 0.2, 0.2], ['pop2', T.one + 0.3, 0.2], ['pop3', T.one + 0.42, 0.2],
  ['whoosh_soft', T.student1 - 0.25, 0.26], ['success', T.student1 + 1.38, 0.2],
  ['clock', T.student2 + 0.05, 0.24], ['whoosh', T.question - 0.25, 0.24], ['impact_soft', T.question, 0.24],
  ['whoosh_soft', T.chat - 0.2, 0.28], ['typing', T.type, 0.3], ['click', T.send, 0.4],
  ['whoosh', T.phrase - 0.35, 0.28], ['impact_soft', T.uch - 0.04, 0.3], ['pop2', T.dengey - 0.04, 0.2], ['impact_soft', T.bol - 0.04, 0.32], ['sweep', T.bol + 0.15, 0.2],
  ['ai', T.phraseEnd - 0.1, 0.3],
  ...([T.c1, T.c2, T.c3].flatMap((t, i) => [['whoosh_soft', t - 0.3, 0.2], [`pop${i + 1}`, t, 0.3], ['click', t + 0.12, 0.16], ['sweep', t + 0.35, 0.1]]) as [string, number, number][]),
  ['riser', T.goal - 0.3, 0.2], ['impact', T.goal + 0.72, 0.46], ['success', T.goal + 0.8, 0.26], ['sweep', T.goal + 0.95, 0.24],
  ['whoosh', T.warn - 0.25, 0.24], ['error', T.qateles + 0.12, 0.36], ['glitch', T.qateles + 0.12, 0.2],
  ['whoosh_soft', T.part3 - 0.2, 0.24], ['impact_soft', T.part3 + 0.02, 0.36], ['sweep', T.part3 + 0.25, 0.18],
  ['whoosh_soft', T.cta - 0.25, 0.2], ['pop3', T.cta + 0.05, 0.28], ['click', T.press, 0.42], ['success', T.press + 0.06, 0.2], ['impact_soft', T.press + 0.95, 0.4],
];

export const SoundDesign: React.FC = () => <>
  <Html5Audio src={a('voice')} />
  <Html5Audio src={a('music')} volume={0.17} />
  {SFX.map(([n, at, v], i) => <Sequence key={i} from={Math.max(0, f(at))} layout="none" name={n}><Html5Audio src={a(n)} volume={v * 0.68} /></Sequence>)}
</>;
