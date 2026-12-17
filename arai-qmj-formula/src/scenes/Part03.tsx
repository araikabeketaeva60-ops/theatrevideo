import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, F, rgba} from '../BrandTheme';
import {DrawLine, GoldHighlight} from '../components/GoldHighlight';
import {clamp, GlassCard, LightSweep, Reveal, SceneIn, Sfx, useSpring} from '../components/Kit';
import {PartHeader} from '../components/PartHeader';
import {lerpCam, ScreenRecording} from '../components/ScreenRecording';

const PROGRAM_AT = 112; // VO: «…бағдарламадан…»

// Learning objective — exactly as in the prompt / curriculum. Do not edit.
const CODE = '7.1.1.1';
const OBJECTIVE = 'әдеби шығарма сюжетінің құрамдас бөлшектерін талдау';

/** SCENE 06 — 03 ОҚУ МАҚСАТЫ · БАҒДАРЛАМАДАН! (the key pedagogical frame). */
export const Part03: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 45], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const cam = lerpCam({x: 560, y: 615, w: 870}, {x: 612, y: 643, w: 780}, z); // ≈120 %
  const card = useSpring(30);
  const accent = useSpring(PROGRAM_AT, {damping: 9, stiffness: 180, mass: 0.6});
  return (
    <SceneIn dur={dur}>
      <PartHeader num="03" title={['ОҚУ', 'МАҚСАТЫ']} />
      {/* БАҒДАРЛАМАДАН! accent */}
      <div style={{position: 'absolute', left: 70, top: 492, opacity: f >= PROGRAM_AT ? 1 : 0, transform: `scale(${0.6 + 0.4 * accent}) rotate(${(1 - accent) * -4}deg)`, transformOrigin: '0% 50%'}}>
        <LightSweep at={PROGRAM_AT + 10} dur={20}>
          <div style={{padding: '4px 24px 8px', borderRadius: 14, background: C.burgundy, border: `2px solid ${C.gold}`, boxShadow: `0 0 34px ${rgba(C.gold, 0.35)}`, fontFamily: F.title, fontWeight: 800, fontSize: 64, color: C.gold, letterSpacing: 1}}>
            БАҒДАРЛАМАДАН!
          </div>
        </LightSweep>
      </div>
      <DrawLine x={70} y={590} w={560} progress={interpolate(f, [PROGRAM_AT + 6, PROGRAM_AT + 22], [0, 1], clamp)} thickness={4} />

      <ScreenRecording box={{left: 50, top: 622, width: 980, height: 360}} cam={cam} still="assets/s_prompt_fields.png">
        <GoldHighlight x={262} y={627} w={700} h={33} progress={interpolate(f, [12, 40], [0, 1], clamp)} spotlight={interpolate(f, [8, 22], [0, 1], clamp)} glow={1} />
      </ScreenRecording>

      {/* the code, enlarged — identical wording */}
      <GlassCard strong style={{left: 50, top: 1010, width: 980, height: 320, opacity: card, transform: `translateY(${(1 - card) * 60}px)`, padding: '26px 44px'}}>
        <div style={{fontFamily: F.sub, fontWeight: 600, fontSize: 24, letterSpacing: 6, color: rgba(C.gold, 0.9)}}>ОҚУ МАҚСАТЫНЫҢ КОДЫ</div>
        <Reveal delay={38}>
          <LightSweep at={70} dur={24}>
            <div style={{fontFamily: F.number, fontWeight: 800, fontSize: 132, color: C.gold, lineHeight: 1.05, textShadow: `0 0 40px ${rgba(C.gold, 0.4)}`}}>{CODE}</div>
          </LightSweep>
        </Reveal>
        <Reveal delay={46}>
          <div style={{fontFamily: F.sub, fontWeight: 600, fontSize: 38, color: C.ivory, lineHeight: 1.25}}>{OBJECTIVE}</div>
        </Reveal>
      </GlassCard>
      <Sfx name="notify_premium" at={2} volume={0.9} />
      <Sfx name="impact" at={PROGRAM_AT} volume={0.35} />
      <Sfx name="pop_low" at={PROGRAM_AT} volume={0.7} />
    </SceneIn>
  );
};
