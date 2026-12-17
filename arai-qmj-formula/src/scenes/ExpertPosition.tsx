import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, F, rgba} from '../BrandTheme';
import {DrawLine, GoldHighlight} from '../components/GoldHighlight';
import {clamp, Reveal, SceneIn} from '../components/Kit';
import {lerpCam, ScreenRecording} from '../components/ScreenRecording';

const CHECK_AT = 40; // VO: «Мақсат пен дескрипторды бағдарламамен салыстырып…»
const OUT_AT = 168; // statement phase
const L1 = 186; // «ЖИ мұғалімнің орнын баспайды,»
const L2 = 258; // «уақытын қайтарады.»

/** SCENE 11 — expert position. Music is ducked in the bed for this section. */
export const ExpertPosition: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, dur], [0, 1], clamp);
  const phase = interpolate(f, [OUT_AT, OUT_AT + 20], [0, 1], clamp);
  const cam = lerpCam({x: 720, y: 640, w: 1000}, {x: 700, y: 665, w: 820}, push);
  return (
    <SceneIn dur={dur}>
      <div style={{position: 'absolute', left: 70, top: 280, width: 940, opacity: 1 - phase, filter: `blur(${phase * 8}px)`}}>
        <Reveal delay={6}>
          <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 60, color: C.ivory, lineHeight: 1.1, whiteSpace: 'nowrap'}}>
            ЖИ — <span style={{color: C.gold}}>ЖОБА</span> ЖАСАЙДЫ.
          </div>
        </Reveal>
        <Reveal delay={CHECK_AT}>
          <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 60, color: C.ivory, lineHeight: 1.1, marginTop: 10, whiteSpace: 'nowrap'}}>
            МҰҒАЛІМ — <span style={{color: C.gold}}>ТЕКСЕРЕДІ.</span>
          </div>
        </Reveal>
        <DrawLine x={0} y={176} w={760} progress={interpolate(f, [CHECK_AT + 8, CHECK_AT + 30], [0, 1], clamp)} />
      </div>
      <ScreenRecording
        box={{left: 50, top: 540, width: 980, height: 640}}
        cam={cam}
        still="assets/s_result.png"
        blur={phase * 10}
        dim={phase * 0.78}
        scale={1 - phase * 0.06}
        opacity={1 - phase * 0.45}
      >
        <GoldHighlight x={244} y={642} w={922} h={56} progress={interpolate(f, [CHECK_AT + 10, CHECK_AT + 34], [0, 1], clamp)} spotlight={interpolate(f, [CHECK_AT, CHECK_AT + 16], [0, 1], clamp) * (1 - phase)} glow={1} />
      </ScreenRecording>
      {/* statement */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
        <Reveal delay={L1}>
          <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 70, color: C.ivory, lineHeight: 1.12, textShadow: `0 6px 30px ${rgba('#000000', 0.6)}`}}>
            ЖИ мұғалімнің
            <br />
            орнын баспайды,
          </div>
        </Reveal>
        <Reveal delay={L2}>
          <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 84, color: C.gold, lineHeight: 1.12, marginTop: 18, textShadow: `0 0 40px ${rgba(C.gold, 0.4)}`}}>
            уақытын
            <br />
            қайтарады.
          </div>
        </Reveal>
        <div style={{marginTop: 20, height: 4, width: 520 * interpolate(f, [L2 + 8, L2 + 28], [0, 1], clamp), background: C.gold, boxShadow: `0 0 16px ${rgba(C.gold, 0.6)}`}} />
      </div>
    </SceneIn>
  );
};
