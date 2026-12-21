import React from 'react';
import {AbsoluteFill, interpolate, spring, Easing} from 'remotion';
import {C, FPS, clamp} from '../theme';
import {CUE, CPS_2, PROMPT_1, PROMPT_2} from '../cues';
import {AssistantBlock, Caret, ChatGPTInterface, Composer, Thinking, UserBubble} from '../components/ChatGPTInterface';
import {typedCount} from '../components/TypewriterAnimation';
import {PromptHighlight} from '../components/PromptHighlight';
import {Pointer} from '../components/Pointer';
import {TopLabel} from '../components/Background';
import {QuestionCards3D} from '../components/QuestionCards3D';
import {TestPaperTransformation} from '../components/TestPaperTransformation';
import {BeforeAfterComparison} from '../components/BeforeAfterComparison';
import {streamLines} from './BeforeScene';

const CARD = {x: 60, y: 404, w: 960, h: 880};
/** composer centre (card coordinates) in the empty state, used as zoom origin */
const ZOOM_ORIGIN = {x: 480, y: 330};
const ZOOM = 0.12;

/** 0..1 camera push-in on the message box (also used to move captions out of the way) */
export const hackZoomIn = (frame: number) =>
  interpolate(frame, [CUE.newline - 4, CUE.type2 + 12], [0, 1], {...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1)}) *
  (1 - interpolate(frame, [CUE.send2, CUE.send2 + 12], [0, 1], {...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1)}));

export const SCROLL = {answers: -250, result: -520};

const INTRO = 'Жақсы! Тест сабағыңызға дәл сай болуы үшін алдымен 3 сұрақ:';
const QUESTIONS = ['Қай тақырып?', 'Қандай деңгей?', 'Неше минут?'];
const ANSWERS = [
  {k: 'Тақырып:', v: '«Қыз Жібек» жыры', at: () => CUE.ans1},
  {k: 'Деңгей:', v: 'орташа', at: () => CUE.ans2},
  {k: 'Уақыт:', v: '10 минут', at: () => CUE.ans3},
];
const RESULT_LINES = [
  {t: 'Тест дайын ✅', b: true},
  {t: '7-сынып · «Қыз Жібек» жыры · орташа · 10 минут', gold: true},
  {t: '1. «Қыз Жібек» жырының жанры қандай?'},
  {t: '2. Төлеген қалыңдық іздеп қай елге барады?'},
];

const GreenCheck: React.FC<{s: number}> = ({s}) => (
  <span
    style={{
      display: 'inline-flex',
      width: 40,
      height: 40,
      borderRadius: 20,
      background: C.green,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 14,
      verticalAlign: 'middle',
      transform: `scale(${s})`,
      boxShadow: '0 0 18px rgba(61,220,132,0.7)',
    }}
  >
    <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  </span>
);

export const SmartChatScene: React.FC<{frame: number}> = ({frame}) => {
  if (frame < CUE.hackIn - 2 || frame > CUE.resultOut + 14) return null;
  const lf = frame - CUE.hackIn;
  const enter = spring({frame: lf - 2, fps: FPS, config: {damping: 16, stiffness: 120, mass: 0.9}});

  /* ---------- phase 1: typing the extra sentence ---------- */
  const sent = frame >= CUE.send2;
  const newline = frame >= CUE.newline;
  const n2 = typedCount(PROMPT_2, frame, CUE.type2, CPS_2);
  const typingDone = n2 >= PROMPT_2.length;
  const hlBorder = interpolate(frame, [CUE.type2 - 2, CUE.type2 + 8], [0, 1], clamp);
  const underline = n2 / PROMPT_2.length;
  const sweep = interpolate(frame, [CUE.type2End + 1, CUE.type2End + 15], [0, 1], clamp);
  const glowPulse = typingDone ? 0.75 + 0.25 * Math.sin((frame - CUE.type2End) / 4) : hlBorder * 0.6;

  // camera push-in on the message box while the sentence is typed
  const zoom = 1 + ZOOM * hackZoomIn(frame);

  // pointer -> send button (card coords 862,642 in empty state), projected through the zoom
  const sendCard = {x: 862, y: 646};
  const proj = (p: {x: number; y: number}) => ({
    x: CARD.x + ZOOM_ORIGIN.x + (p.x - ZOOM_ORIGIN.x) * zoom,
    y: CARD.y + ZOOM_ORIGIN.y + (p.y - ZOOM_ORIGIN.y) * zoom,
  });
  const target = proj(sendCard);
  const ptrStart = CUE.type2End + 2;
  const pt = interpolate(frame, [ptrStart, CUE.send2 - 2], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const ptrX = interpolate(pt, [0, 1], [700, target.x - 7]);
  const ptrY = interpolate(pt, [0, 1], [1330, target.y - 5]);
  const ptrOp = interpolate(frame, [ptrStart, ptrStart + 4, CUE.send2 + 8, CUE.send2 + 14], [0, 1, 1, 0], clamp);
  const click = interpolate(frame, [CUE.send2, CUE.send2 + 12], [0, 1], clamp);
  const press = interpolate(frame, [CUE.send2 - 2, CUE.send2, CUE.send2 + 3], [0, 1, 0], clamp);

  const composerContent = (
    <div>
      <span>{PROMPT_1}</span>
      {!newline && <Caret frame={frame} />}
      {newline && (
        <div style={{marginTop: 4}}>
          {n2 === 0 ? (
            <Caret frame={frame} />
          ) : (
            <PromptHighlight border={hlBorder} underline={underline} sweep={sweep} glow={glowPulse}>
              {PROMPT_2.slice(0, n2)}
              {!typingDone && <Caret frame={frame} solid color={C.goldLight} />}
            </PromptHighlight>
          )}
        </div>
      )}
    </div>
  );

  /* ---------- phase 2: chat ---------- */
  const chatP = spring({frame: frame - CUE.send2, fps: FPS, config: {damping: 18, stiffness: 160}});
  const thinkUntil = CUE.q1 - 14;
  const intro = streamLines([{t: INTRO}], frame, thinkUntil, 22)[0];
  const dimQ = interpolate(frame, [CUE.q1 - 2, CUE.q1 + 6, CUE.merge, CUE.merge + 10], [0, 0.62, 0.62, 0], clamp);
  const dimR = interpolate(frame, [CUE.paper - 2, CUE.paper + 8], [0, 0.6], clamp);

  const scrollA = interpolate(frame, [CUE.ans1 - 6, CUE.ans1 + 6], [0, SCROLL.answers], {...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1)});
  const scrollB = interpolate(frame, [CUE.result - 4, CUE.result + 8], [0, SCROLL.result - SCROLL.answers], {...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1)});
  const scroll = scrollA + scrollB;

  const resultLines = streamLines(RESULT_LINES, frame, CUE.result + 6, 26);

  /* ---------- labels ---------- */
  const l1 = spring({frame: lf - 6, fps: FPS, config: {damping: 14}}) * interpolate(frame, [CUE.q1 - 8, CUE.q1 - 2], [1, 0], clamp);
  const l1pulse = interpolate(frame, [CUE.oneSentence, CUE.oneSentence + 5, CUE.oneSentence + 14], [0, 1, 0], clamp);
  const l2 = spring({frame: frame - (CUE.q1 - 2), fps: FPS, config: {damping: 14}}) * interpolate(frame, [CUE.result - 6, CUE.result], [1, 0], clamp);
  const l3 = spring({frame: frame - CUE.result, fps: FPS, config: {damping: 14}}) * interpolate(frame, [CUE.compare - 2, CUE.compare + 4], [1, 0], clamp);

  const exit = interpolate(frame, [CUE.resultOut, CUE.resultOut + 10], [0, 1], clamp);

  return (
    <AbsoluteFill style={{opacity: 1 - exit}}>
      {frame < CUE.q1 && <TopLabel text="БІР ҒАНА СӨЙЛЕМ" appear={l1} pulse={l1pulse} />}
      {frame >= CUE.q1 - 4 && frame < CUE.result + 2 && <TopLabel text="3 НАҚТЫЛАУ СҰРАҒЫ" appear={l2} size={46} />}
      {frame >= CUE.result - 2 && <TopLabel text="НӘТИЖЕ" appear={l3} />}

      <div style={{position: 'absolute', left: CARD.x, top: CARD.y, perspective: 1600}}>
        <div
          style={{
            transform: `translateY(${(1 - enter) * 700}px) rotateX(${(1 - enter) * 30}deg) scale(${(0.9 + 0.1 * enter) * zoom})`,
            transformOrigin: `${ZOOM_ORIGIN.x}px ${ZOOM_ORIGIN.y}px`,
            opacity: Math.min(1, enter * 1.5),
            position: 'relative',
          }}
        >
          <ChatGPTInterface
            width={CARD.w}
            height={CARD.h}
            frame={frame}
            mode={sent ? 'chat' : 'empty'}
            chatProgress={sent ? chatP : 0}
            composer={
              sent ? (
                <Composer frame={frame} hasText={false} showPlaceholderCaret={false} minHeight={150} />
              ) : (
                <Composer frame={frame} hasText sendPress={press} sendGlow={typingDone ? glowPulse : 0}>
                  {composerContent}
                </Composer>
              )
            }
          >
            <div style={{transform: `translateY(${scroll + (1 - chatP) * 120}px)`}}>
              <UserBubble>
                {PROMPT_1}
                <br />
                <PromptHighlight border={1} underline={1} sweep={interpolate(frame, [CUE.send2 + 6, CUE.send2 + 22], [0, 1], clamp)} glow={0.7}>
                  {PROMPT_2}
                </PromptHighlight>
              </UserBubble>

              <div style={{marginTop: 34}}>
                {frame >= CUE.send2 + 4 && frame < thinkUntil && <Thinking frame={frame} />}
                {frame >= thinkUntil && (
                  <AssistantBlock>
                    <div>{intro}</div>
                    {QUESTIONS.map((q, i) => {
                      const at = [CUE.q1, CUE.q2, CUE.q3][i];
                      const s = spring({frame: frame - at, fps: FPS, config: {damping: 14, stiffness: 200}});
                      return (
                        <div key={q} style={{fontWeight: 650, opacity: frame >= at ? s : 0, transform: `translateX(${(1 - s) * 30}px)`, color: frame >= at ? C.goldLight : undefined}}>
                          {i + 1}. {q}
                        </div>
                      );
                    })}
                  </AssistantBlock>
                )}
              </div>

              {frame >= CUE.ans1 - 2 && (
                <UserBubble style={{marginTop: 34}}>
                  {ANSWERS.map((a, i) => {
                    const at = a.at();
                    const full = `${a.k} ${a.v}`;
                    const n = typedCount(full, frame, at, 60);
                    const chk = spring({frame: frame - (at + 9), fps: FPS, config: {damping: 9, stiffness: 240}});
                    if (frame < at) return null;
                    return (
                      <div key={i} style={{display: 'flex', alignItems: 'center', minHeight: 50}}>
                        <span>
                          <span style={{color: C.gptMuted}}>{full.slice(0, Math.min(n, a.k.length))}</span>
                          {full.slice(a.k.length, n)}
                        </span>
                        {frame >= at + 9 && <GreenCheck s={chk} />}
                      </div>
                    );
                  })}
                </UserBubble>
              )}

              {frame >= CUE.result && (
                <div style={{marginTop: 34, opacity: frame >= CUE.paper ? 0 : 1}}>
                  {frame < CUE.result + 6 ? (
                    <Thinking frame={frame} label="Тест құрастырып жатыр" />
                  ) : (
                    <AssistantBlock>
                      {RESULT_LINES.map((l, i) => (
                        <div key={i} style={{fontWeight: l.b ? 700 : 420, color: l.gold ? C.goldLight : C.gptText}}>
                          {resultLines[i]}
                        </div>
                      ))}
                    </AssistantBlock>
                  )}
                </div>
              )}
            </div>
          </ChatGPTInterface>
          {/* dimmers while 3D elements are in front */}
          <div style={{position: 'absolute', inset: 0, borderRadius: 48, background: C.navyDeep, opacity: Math.max(dimQ, dimR)}} />
        </div>
      </div>

      <Pointer x={ptrX} y={ptrY} opacity={ptrOp} click={click} />

      <QuestionCards3D frame={frame} origin={(i) => ({x: 330, y: 905 + 48 * i})} />
      <TestPaperTransformation frame={frame} from={{x: 174, y: 820, w: 800, h: 230}} />
      <BeforeAfterComparison frame={frame} />
    </AbsoluteFill>
  );
};
