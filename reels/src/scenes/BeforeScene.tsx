import React from 'react';
import {AbsoluteFill, interpolate, spring} from 'remotion';
import {C, FONT_DISPLAY, FPS, clamp} from '../theme';
import {CUE, CPS_1, PROMPT_1} from '../cues';
import {AssistantBlock, ChatGPTInterface, Composer, Thinking, UserBubble} from '../components/ChatGPTInterface';
import {TypewriterAnimation, typedCount} from '../components/TypewriterAnimation';
import {Pointer} from '../components/Pointer';
import {TopLabel} from '../components/Background';

export const CARD = {x: 60, y: 404, w: 960, h: 880};

/** the generic answer: a little bit of everything, for nobody in particular */
export const GENERIC_ANSWER = [
  {t: 'Міне, 7-сыныпқа арналған тест:', b: true},
  {t: '1. Зат есім дегеніміз не?'},
  {t: '   A) қимыл   B) зат   C) белгі', dim: true},
  {t: '2. Қазақстанның астанасы қай қала?'},
  {t: '3. 15 × 4 неге тең?'},
  {t: '4. Фотосинтез дегеніміз не?'},
  {t: '5. Абай Құнанбаев кім?'},
  {t: '6. Ағылшын тілінде «кітап» қалай болады?'},
];

/** words of the streamed answer visible at `frame` (ChatGPT streams token by token) */
export const streamLines = (lines: {t: string}[], frame: number, start: number, wps = 16) => {
  const n = Math.max(0, Math.floor(((frame - start) / FPS) * wps));
  let left = n;
  return lines.map((l) => {
    const words = l.t.split(/(\s+)/);
    const out: string[] = [];
    for (const w of words) {
      if (left <= 0) break;
      out.push(w);
      if (w.trim()) left--;
    }
    return out.join('');
  });
};

export const BeforeScene: React.FC<{frame: number}> = ({frame}) => {
  if (frame < CUE.beforeIn - 2 || frame > CUE.beforeOut + 12) return null;
  const lf = frame - CUE.beforeIn;
  const enter = spring({frame: lf - 2, fps: FPS, config: {damping: 16, stiffness: 120, mass: 0.9}});
  const exit = interpolate(frame, [CUE.beforeOut - 2, CUE.beforeOut + 10], [0, 1], clamp);

  const sent = frame >= CUE.send1;
  const chatP = spring({frame: frame - CUE.send1, fps: FPS, config: {damping: 18, stiffness: 160}});
  const typed = typedCount(PROMPT_1, frame, CUE.type1, CPS_1);
  const hasText = typed > 0 && !sent;

  const press = interpolate(frame, [CUE.send1 - 2, CUE.send1, CUE.send1 + 3], [0, 1, 0], clamp);

  // pointer travels to the send button
  const ptrStart = CUE.type1End - 4;
  const ptrT = interpolate(frame, [ptrStart, CUE.send1 - 2], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const ptrX = interpolate(ptrT, [0, 1], [760, 922]);
  const ptrY = interpolate(ptrT, [0, 1], [1260, 1027]);
  const ptrOpacity = interpolate(frame, [ptrStart, ptrStart + 4, CUE.send1 + 8, CUE.send1 + 14], [0, 1, 1, 0], clamp);
  const click = interpolate(frame, [CUE.send1, CUE.send1 + 12], [0, 1], clamp);

  const lines = streamLines(GENERIC_ANSWER, frame, CUE.answer1, 17);
  const xP = spring({frame: frame - CUE.redX, fps: FPS, config: {damping: 9, stiffness: 200}});
  const xOn = frame >= CUE.redX;
  const tag = spring({frame: frame - CUE.tagline1, fps: FPS, config: {damping: 14, stiffness: 140}});

  const composer = (
    <Composer frame={frame} hasText={hasText}>
      <TypewriterAnimation text={PROMPT_1} frame={frame} start={CUE.type1} cps={CPS_1} />
    </Composer>
  );

  return (
    <AbsoluteFill style={{opacity: 1 - exit}}>
      <TopLabel text="БҰРЫН" tone="red" appear={spring({frame: lf - 6, fps: FPS, config: {damping: 14}})} />

      <div
        style={{
          position: 'absolute',
          left: CARD.x,
          top: CARD.y,
          perspective: 1600,
        }}
      >
        <div
          style={{
            transform: `translateY(${(1 - enter) * 700}px) rotateX(${(1 - enter) * 30}deg) scale(${0.9 + 0.1 * enter - 0.06 * exit})`,
            transformOrigin: '50% 0%',
            opacity: Math.min(1, enter * 1.5),
          }}
        >
          <ChatGPTInterface
            width={CARD.w}
            height={CARD.h}
            frame={frame}
            mode={sent ? 'chat' : 'empty'}
            chatProgress={sent ? chatP : 0}
            composer={sent ? <Composer frame={frame} hasText={false} showPlaceholderCaret={false} minHeight={150} /> : composer}
            style={{boxShadow: xOn ? `0 40px 120px rgba(0,0,0,0.55), 0 0 0 3px rgba(255,77,94,${0.8 * xP})` : undefined}}
          >
            <div style={{transform: `translateY(${(1 - chatP) * 120}px)`}}>
              <UserBubble>{PROMPT_1}</UserBubble>
            </div>
            <div style={{marginTop: 40, filter: xOn ? `grayscale(${xP}) brightness(${1 - 0.35 * xP})` : undefined}}>
              {frame >= CUE.think1 && frame < CUE.answer1 && <Thinking frame={frame} />}
              {frame >= CUE.answer1 && (
                <AssistantBlock>
                  {GENERIC_ANSWER.map((l, i) => (
                    <div
                      key={i}
                      style={{
                        fontWeight: l.b ? 650 : 420,
                        color: l.dim ? C.gptMuted : C.gptText,
                        whiteSpace: 'pre',
                        minHeight: lines[i] ? undefined : 0,
                        marginBottom: 6,
                      }}
                    >
                      {lines[i]}
                    </div>
                  ))}
                </AssistantBlock>
              )}
            </div>
          </ChatGPTInterface>

          {/* red X stamped over the generic answer */}
          {xOn && (
            <div
              style={{
                position: 'absolute',
                left: CARD.w / 2 - 170,
                top: 330,
                width: 340,
                height: 340,
                transform: `scale(${0.3 + 0.7 * xP}) rotate(${(1 - xP) * -25}deg)`,
                opacity: Math.min(1, xP * 2),
              }}
            >
              <svg viewBox="0 0 100 100" width={340} height={340} style={{filter: 'drop-shadow(0 0 24px rgba(255,77,94,0.85))'}}>
                <circle cx="50" cy="50" r="46" fill="rgba(255,77,94,0.16)" stroke={C.red} strokeWidth="5" />
                <path
                  d="M30 30 L70 70 M70 30 L30 70"
                  stroke={C.red}
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray="60"
                  strokeDashoffset={interpolate(frame - CUE.redX, [0, 6], [60, 0], clamp)}
                />
              </svg>
            </div>
          )}
        </div>
      </div>

      <Pointer x={ptrX} y={ptrY} opacity={ptrOpacity * (1 - exit)} click={click} />

      {/* bottom message */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1418,
          textAlign: 'center',
          fontFamily: FONT_DISPLAY,
          fontWeight: 800,
          fontSize: 50,
          color: '#fff',
          opacity: Math.min(1, tag * 1.4),
          transform: `translateY(${(1 - tag) * 50}px)`,
          textShadow: '0 4px 18px rgba(0,0,0,0.6)',
        }}
      >
        Жалпылама промпт <span style={{color: C.gold}}>=</span> <span style={{color: C.red}}>жалпылама жауап</span>
      </div>
    </AbsoluteFill>
  );
};
