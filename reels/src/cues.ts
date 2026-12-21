/**
 * Cue sheet: every visual and sound event, derived from the forced-aligned words of the
 * voice-over, so animation and SFX stay locked to the speech even if the edit changes.
 * All values are frames (30 fps).
 */
import {f, seg, ws, we, TOTAL_FRAMES} from './theme';
import {typingDuration} from './components/TypewriterAnimation';

export const PROMPT_1 = '7-сыныпқа тест құрастыр';
export const PROMPT_2 = 'Бастамас бұрын маған 3 нақтылау сұрағын қой';
export const CPS_1 = 18;
export const CPS_2 = 18;

const hookEnd = seg('before1').from;

export const CUE = {
  // 00 — HOOK
  hookStart: 0,
  qate: ws(5), // "қате"
  hookEnd,

  // 01 — BEFORE (generic prompt)
  beforeIn: hookEnd, // talking head -> PiP, UI slides in
  type1: ws(12), // "7-сыныпқа"
  type1End: ws(12) + f(typingDuration(PROMPT_1, CPS_1)),
  send1: we(15) + 2, // just after "бер"
  think1: we(15) + 5,
  answer1: we(15) + 22,
  redX: ws(24), // "сыныпқа" (…кез келген сыныпқа)
  tagline1: ws(25),
  beforeOut: seg('problem').from,

  // 02 — PROBLEM (3 glass cards around the speaker)
  problemIn: seg('problem').from,
  cardClass: ws(32),
  cardTopic: ws(33),
  cardTime: ws(34),
  problemOut: seg('hack1').from,

  // 03 — THE HACK (one sentence)
  hackIn: seg('hack1').from,
  oneSentence: ws(39), // "бір ғана сөйлем"
  newline: ws(42) + 6, // during "қосамын"
  type2: ws(43), // "«Бастамас"
  type2End: ws(43) + f(typingDuration(PROMPT_2, CPS_2)),
  send2: 0, // filled below

  // 04 — THREE QUESTIONS
  q1: ws(52), // "қай тақырып"
  q2: ws(54), // "қандай деңгей"
  q3: ws(56), // "неше минут"
  merge: ws(58), // "Мен жауап беремін"
  ans1: ws(58) + 3,
  ans2: ws(58) + 13,
  ans3: ws(58) + 23,

  // 05 — RESULT
  result: ws(61), // "Нәтижесі"
  paper: ws(61) + f(0.5),
  paperDone: ws(61) + f(1.05),
  compare: ws(65), // "керекті"
  resultOut: ws(70), // "мұғалімдерге" -> back to camera for the CTA

  // 06 — CTA
  bookmarkRise: ws(76), // "осы"
  pointerIn: ws(77), // "бір"
  save: ws(79), // "сақтап" — click lands exactly on the word
  final: we(80) + 2,
  end: TOTAL_FRAMES,
};
// send the improved prompt right after the typing + golden sweep are done
CUE.send2 = Math.max(CUE.type2End + f(0.55), ws(49) + 1);
