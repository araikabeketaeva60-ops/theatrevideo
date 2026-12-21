import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Haze, LightSweep, Particles, Spotlight, Vignette} from '../fx/Atmosphere';
import {ScriptCover, ScriptPage} from '../fx/Paper';
import {GoldText} from '../fx/GoldText';
import {content} from '../content';
import {C, H, W} from '../timeline';
import {serifItalic} from '../fonts';

const BW = 600;
const BH = 850;

/** A flat page in macro: shallow depth of field around a focus band. */
export const MacroPage: React.FC<{scale: number; focusY: number; highlight: number; sweepAt?: number}> = ({scale, focusY, highlight, sweepAt}) => {
  const excerpt = content.scriptExcerpts[0];
  const page = (
    <ScriptPage w={W} h={Math.round(W * (BH / BW))} seed={3} highlightLine={13} highlight={highlight} excerpt={excerpt} lines={34} />
  );
  const band = `linear-gradient(180deg, transparent ${focusY - 10}%, #000 ${focusY - 3}%, #000 ${focusY + 3}%, transparent ${focusY + 10}%)`;
  const wrap: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    top: (H - W * (BH / BW)) / 2,
    transform: `scale(${scale})`,
    transformOrigin: `50% ${focusY}%`,
  };
  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      <div style={{...wrap, filter: 'blur(9px)'}}>{page}</div>
      <div style={{...wrap, WebkitMaskImage: band, maskImage: band, filter: 'blur(0.6px)'}}>{page}</div>
      {sweepAt !== undefined && <LightSweep start={sweepAt} dur={36} width={320} opacity={0.55} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(9,7,9,0.65) 100%)'}} />
    </AbsoluteFill>
  );
};

const FloatingPapers: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{perspective: 1400}}>
      {new Array(7).fill(0).map((_, i) => {
        const z = random(`fz${i}`);
        const x = random(`fx${i}`) * W - 120 + Math.sin(f / 40 + i) * 30;
        const y = H - ((f * (1 + z * 1.5) + random(`fy${i}`) * H * 1.3) % (H + 500));
        const rot = f * (0.4 + z) + i * 50;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              transform: `rotateX(${rot}deg) rotateZ(${rot * 0.6}deg) scale(${0.3 + z * 0.35})`,
              filter: `blur(${z < 0.5 ? 6 : 2}px) brightness(0.55)`,
              opacity: 0.6,
            }}
          >
            <ScriptPage w={240} h={340} seed={10 + i} lines={14} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** 00:03–00:08 — the script appears in 3D, opens, pages turn, macro zoom. */
export const Story: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inS = spring({frame: f, fps, config: {damping: 18, mass: 1.1, stiffness: 70}});
  const ease = (a: number, b: number) =>
    interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});

  const cover = ease(30, 54) * 168;
  const p1 = ease(54, 72) * 172;
  const p2 = ease(70, 88) * 176;
  const settle = ease(84, 112);
  const rotY = -22 + 14 * inS - 8 * settle + Math.sin(f / 30) * 2 * (1 - settle);
  const rotX = 24 - 12 * inS - 12 * settle;
  const z = -1600 + 1600 * inS;
  // camera pushes into the right-hand page
  const push = interpolate(f, [90, 120], [1, 2.15], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  const shift = interpolate(f, [84, 120], [0, -BW / 2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const macroO = interpolate(f, [112, 122], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const macroScale = interpolate(f, [112, 144], [1.0, 1.22], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const highlight = interpolate(f, [118, 142], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bookO = interpolate(f, [0, 8], [0, 1], {extrapolateRight: 'clamp'});

  const face: React.CSSProperties = {position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden'};
  const leaf = (deg: number, front: React.ReactNode, back: React.ReactNode, zi: number) => (
    <div
      style={{
        position: 'absolute',
        left: BW / 2,
        top: 0,
        width: BW,
        height: BH,
        transformOrigin: '0% 50%',
        transformStyle: 'preserve-3d',
        transform: `rotateY(${-deg}deg) translateZ(${zi}px)`,
        boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
      }}
    >
      <div style={face}>{front}</div>
      <div style={{...face, transform: 'rotateY(180deg)'}}>{back}</div>
      {/* dynamic shading while turning */}
      <div style={{...face, background: `rgba(0,0,0,${Math.sin((deg / 180) * Math.PI) * 0.35})`}} />
    </div>
  );

  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, #4A1226 0%, ${C.bordo} 35%, ${C.black} 80%)`}}>
      <Spotlight intensity={0.75} />
      <FloatingPapers />
      <Haze opacity={0.5} />

      <AbsoluteFill style={{perspective: 2200, perspectiveOrigin: '50% 40%', opacity: bookO}}>
        <div
          style={{
            position: 'absolute',
            left: W / 2 - BW,
            top: 760 - BH / 2,
            width: BW * 2,
            height: BH,
            transformStyle: 'preserve-3d',
            transform: `translateZ(${z}px) translateX(${shift}px) scale(${push}) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          }}
        >
          {/* back board + page block (right side) */}
          <div style={{position: 'absolute', left: BW / 2 + 6, top: 6, width: BW, height: BH, background: '#1C0610', transform: 'translateZ(-14px)', boxShadow: '0 40px 80px rgba(0,0,0,0.8)'}} />
          {[...Array(6)].map((_, i) => (
            <div key={i} style={{position: 'absolute', left: BW / 2 + 2, top: 2, width: BW - 4, height: BH - 4, background: '#E8D9BF', transform: `translateZ(${-12 + i * 2}px)`}} />
          ))}
          <div style={{position: 'absolute', left: BW / 2, top: 0, transform: 'translateZ(0px)'}}>
            <ScriptPage w={BW} h={BH} seed={3} highlightLine={13} highlight={highlight} excerpt={content.scriptExcerpts[0]} lines={34} />
          </div>
          {leaf(p2, <ScriptPage w={BW} h={BH} seed={2} lines={34} excerpt={content.scriptExcerpts[1]} />, <ScriptPage w={BW} h={BH} seed={5} lines={34} />, 2)}
          {leaf(p1, <ScriptPage w={BW} h={BH} seed={1} lines={34} excerpt={content.scriptExcerpts[2]} />, <ScriptPage w={BW} h={BH} seed={4} lines={34} />, 4)}
          {leaf(cover, <ScriptCover w={BW} h={BH} />, <div style={{width: BW, height: BH, background: `linear-gradient(90deg, #2A0814, ${C.bordo})`}} />, 6)}
        </div>
      </AbsoluteFill>
      <LightSweep start={36} dur={40} width={300} opacity={0.35} />

      {/* macro / depth of field takeover */}
      <AbsoluteFill style={{opacity: macroO}}>
        <MacroPage scale={macroScale} focusY={40} highlight={highlight} sweepAt={118} />
      </AbsoluteFill>

      <Particles count={45} seed="story" opacity={0.8} speed={0.7} />
      <Vignette strength={0.8} />

      <AbsoluteFill style={{opacity: interpolate(f, [36, 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), background: 'linear-gradient(180deg, rgba(9,7,9,0) 52%, rgba(9,7,9,0.82) 64%, rgba(9,7,9,0.82) 76%, rgba(9,7,9,0) 86%)'}} />
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 520}}>
        <div style={{width: 880}}>
          <GoldText
            text={content.story}
            size={78}
            start={40}
            dur={40}
            reveal="words"
            font={serifItalic}
            italic
            weight={600}
            depth={4}
            lineHeight={1.15}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
