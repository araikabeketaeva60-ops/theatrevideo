import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../theme';
import {H, W, clamp, easeInOut, rnd, tw} from '../util';
import {FilmGrain, Flash, Vignette} from './CinematicTransitions';
import {GoldenQuestionMark} from './GoldenQuestionMark';
import {BOARD_H, BOARD_W, InteractiveBoard, VID_H} from './InteractiveBoard';
import {Text3D} from './Typography';

const P = 1300; // perspective (focal length)
const RX = 1300; // half room width
const FLOOR = 500;
const CEIL = -1000;
const BOARD_Y = -250;
const ROOM_D = 4200;

type Orient = 'front' | 'floor' | 'ceil' | 'left' | 'right';
const ROT: Record<Orient, string> = {
  front: '',
  floor: 'rotateX(90deg)',
  ceil: 'rotateX(-90deg)',
  left: 'rotateY(90deg)',
  right: 'rotateY(-90deg)',
};

/** a flat face placed in the room: centre (x,y,z), size (w,h) */
const Plane: React.FC<{
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  o?: Orient;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({x, y, z, w, h, o = 'front', style, children}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: w,
      height: h,
      transformOrigin: '50% 50%',
      transform: `translate3d(${x - w / 2}px, ${y - h / 2}px, ${z}px) ${ROT[o]}`,
      backfaceVisibility: 'hidden',
      ...style,
    }}
  >
    {children}
  </div>
);

const WOOD_TOP = 'linear-gradient(90deg, #d9b98a, #e8cfa6 40%, #d3b07e 70%, #e2c497)';

const Desk: React.FC<{x: number; z: number}> = ({x, z}) => (
  <>
    {/* legs */}
    {[-250, 250].map((dx) => (
      <Plane key={dx} x={x + dx} y={(210 + FLOOR) / 2} z={z + 120} w={16} h={FLOOR - 210} style={{background: '#3a4458'}} />
    ))}
    {/* modesty panel */}
    <Plane x={x} y={300} z={z + 100} w={500} h={170} style={{background: 'linear-gradient(180deg, #f2ede4, #ddd5c8)'}} />
    {/* top */}
    <Plane x={x} y={180} z={z} w={560} h={280} o="floor" style={{background: WOOD_TOP, boxShadow: 'inset 0 0 30px rgba(120,80,30,0.25)'}} />
    <Plane x={x} y={195} z={z + 140} w={560} h={30} style={{background: 'linear-gradient(180deg, #c9a26e, #a47c4a)'}} />
    {/* chair */}
    <Plane x={x} y={320} z={z + 300} w={210} h={180} o="floor" style={{background: 'linear-gradient(180deg, #2a446d, #1d3152)'}} />
    <Plane x={x} y={(320 + FLOOR) / 2} z={z + 385} w={180} h={FLOOR - 320} style={{background: 'linear-gradient(90deg, #3a4458 0 10px, transparent 10px calc(100% - 10px), #3a4458 calc(100% - 10px))'}} />
    <Plane x={x} y={190} z={z + 395} w={220} h={190} style={{background: 'linear-gradient(180deg, #2f4c78, #1d3152)', borderRadius: '18px 18px 6px 6px', boxShadow: `inset 0 3px 0 ${C.gold}66`}} />
  </>
);

const Clock: React.FC<{sec: number}> = ({sec}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: '#fff', border: `10px solid ${C.navy}`, boxShadow: '0 10px 30px rgba(0,0,0,0.25)'}}>
    {new Array(12).fill(0).map((_, i) => (
      <div key={i} style={{position: 'absolute', left: '50%', top: 8, width: 4, height: 16, marginLeft: -2, background: C.navy, transformOrigin: '2px 92px', transform: `rotate(${i * 30}deg)`}} />
    ))}
    <div style={{position: 'absolute', left: '50%', top: '50%', width: 8, height: 62, marginLeft: -4, marginTop: -62, background: C.navy, borderRadius: 4, transformOrigin: '4px 62px', transform: 'rotate(305deg)'}} />
    <div style={{position: 'absolute', left: '50%', top: '50%', width: 6, height: 80, marginLeft: -3, marginTop: -80, background: C.navy, borderRadius: 3, transformOrigin: '3px 80px', transform: 'rotate(60deg)'}} />
    <div style={{position: 'absolute', left: '50%', top: '50%', width: 3, height: 86, marginLeft: -1.5, marginTop: -86, background: '#C0392B', transformOrigin: '1.5px 86px', transform: `rotate(${sec * 6}deg)`}} />
    <div style={{position: 'absolute', left: '50%', top: '50%', width: 14, height: 14, margin: -7, borderRadius: 7, background: C.gold}} />
  </div>
);

export const Classroom3D: React.FC = () => {
  const c = useCurrentFrame();
  const {fps} = useVideoConfig();

  // ------------- camera path
  const d0 = P / (1920 / VID_H); // board video fills the frame exactly at c = 0
  const pull = tw(c, 0, 24, 0, 1, easeInOut);
  const dolly = tw(c, 24, 212, 0, 1, (t) => 1 - Math.pow(1 - t, 1.6));
  const camZ = interpolate(pull, [0, 1], [d0 + 4, 3300]) - dolly * 1250;
  const camY = interpolate(pull, [0, 1], [BOARD_Y, -40]) - dolly * 60;
  const camX = Math.sin(c * 0.025) * 60 * pull;
  const vel = Math.abs(interpolate(c + 1, [0, 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) - pull);
  const blur = c < 24 ? Math.min(14, vel * 160) : 0;
  const L = Math.min(ROOM_D, camZ - 60);

  const sec = Math.floor(c / fps) + (c >= 90 ? 0 : 0);
  const desks = [-430, 430].flatMap((x) => [700, 1400, 2100].map((z) => ({x, z})));

  // snow particles from the board into the room
  const snow = new Array(70).fill(0).map((_, i) => {
    const off = (i * 37) % 100;
    const age = (c - 26 + off) % 100;
    if (c < 26) return null;
    const x0 = (rnd(i * 3) - 0.5) * 420;
    const y0 = BOARD_Y + (rnd(i * 5) - 0.5) * 700;
    const vz = 14 + rnd(i * 7) * 16;
    const z = 10 + vz * age;
    if (z > camZ - 160) return null;
    const x = x0 + (rnd(i * 11) - 0.5) * 9 * age;
    const y = y0 + (rnd(i * 13) - 0.6) * 4 * age + 0.03 * age * age;
    const s = 8 + rnd(i * 17) * 12;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: s,
          height: s,
          borderRadius: s,
          background: 'radial-gradient(circle, #fff 0%, #fff 35%, rgba(255,255,255,0) 70%)',
          boxShadow: `0 0 ${s}px rgba(220,236,248,0.9)`,
          opacity: clamp(age / 10) * clamp((100 - age) / 15),
          transform: `translate3d(${x}px, ${y}px, ${z}px)`,
        }}
      />
    );
  });

  // ------------- text timing (local): 0–90 "Сабақ басында көрсетіңіз:", 90–210 "Бұл қай өлең?"
  const t1 = spring({frame: c - 26, fps, config: {damping: 14, stiffness: 150}});
  const t1out = tw(c, 84, 94, 0, 1);
  const t2 = spring({frame: c - 92, fps, config: {damping: 9, stiffness: 120, mass: 0.8}});

  return (
    <AbsoluteFill style={{background: C.beige, overflow: 'hidden'}}>
      <AbsoluteFill style={{perspective: P, perspectiveOrigin: `${W / 2}px ${H / 2}px`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>
        <div style={{position: 'absolute', left: 0, top: 0, transformStyle: 'preserve-3d', transform: `translate3d(${W / 2 - camX}px, ${H / 2 - camY}px, ${P - camZ}px)`}}>
          {/* floor */}
          <Plane x={0} y={FLOOR} z={L / 2} w={RX * 2} h={L} o="floor" style={{overflow: 'hidden'}}>
            <Img src={staticFile('tex/wood.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(1.6) saturate(0.7) sepia(0.2)'}} />
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(245,240,232,0.25), rgba(245,240,232,0))'}} />
            {/* sun patches from windows */}
            {[600, 1500, 2400].map((z) => (
              <div key={z} style={{position: 'absolute', left: 60, top: z - 300, width: 900, height: 420, background: 'rgba(255,240,205,0.45)', transform: 'skewY(-18deg)', filter: 'blur(14px)'}} />
            ))}
          </Plane>
          {/* ceiling */}
          <Plane x={0} y={CEIL} z={L / 2} w={RX * 2} h={L} o="ceil" style={{background: 'linear-gradient(180deg, #ece8e0, #f7f4ee)'}}>
            {[500, 1300, 2100, 2900].map((z) =>
              z < L ? (
                <div key={z} style={{position: 'absolute', left: RX - 500, width: 1000, top: z, height: 60, borderRadius: 8, background: '#fff', boxShadow: '0 0 60px 20px rgba(255,255,255,0.9)'}} />
              ) : null,
            )}
          </Plane>
          {/* back wall + board */}
          <Plane x={0} y={(FLOOR + CEIL) / 2} z={0} w={RX * 2} h={FLOOR - CEIL} style={{background: `radial-gradient(ellipse 45% 40% at 50% 38%, #FFFDF8 0%, ${C.beige} 60%, #E9E1D3 100%)`}}>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: '#d9cfbf'}} />
          </Plane>
          <Plane x={0} y={BOARD_Y} z={4} w={BOARD_W} h={BOARD_H}>
            <InteractiveBoard uiOpacity={pull} />
          </Plane>
          <Plane x={0} y={BOARD_Y + BOARD_H / 2 + 40} z={20} w={BOARD_W + 80} h={40} o="floor" style={{background: '#cdbfa8'}} />
          {/* left wall with windows */}
          <Plane x={-RX} y={(FLOOR + CEIL) / 2} z={L / 2} w={L} h={FLOOR - CEIL} o="left" style={{background: 'linear-gradient(90deg, #EFE8DC, #F5F0E8)'}} />
          {[600, 1500, 2400].map((z) =>
            z + 400 < camZ - 60 ? (
              <Plane key={z} x={-RX + 3} y={-280} z={z} w={720} h={900} o="left" style={{background: 'linear-gradient(180deg, #FFFFFF 0%, #DCECF8 45%, #BFD9EE 100%)', boxShadow: '0 0 120px 40px rgba(255,255,255,0.85)', border: '16px solid #fff'}}>
                <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent 49%, #fff 49% 51%, transparent 51%), linear-gradient(180deg, transparent 49%, #fff 49% 51%, transparent 51%)'}} />
              </Plane>
            ) : null,
          )}
          {/* right wall: ice-blue with clock and posters */}
          <Plane x={RX} y={(FLOOR + CEIL) / 2} z={L / 2} w={L} h={FLOOR - CEIL} o="right" style={{background: `linear-gradient(270deg, #E6F0F8, ${C.ice})`}} />
          <Plane x={RX - 3} y={-620} z={800} w={230} h={230} o="right">
            <Clock sec={sec} />
          </Plane>
          {[1550, 2350].map((z) =>
            z + 300 < camZ - 60 ? (
              <Plane key={z} x={RX - 3} y={-300} z={z} w={420} h={560} o="right" style={{background: C.navy, border: `10px solid ${C.gold}`, boxShadow: '0 10px 30px rgba(0,0,0,0.2)'}}>
                <svg viewBox="0 0 100 130" style={{width: '100%', height: '100%'}}>
                  <g stroke={C.gold} strokeWidth="1.6" fill="none">
                    {new Array(6).fill(0).map((_, i) => (
                      <path key={i} transform={`rotate(${i * 60} 50 60)`} d="M50 60 V30 M50 40 L44 34 M50 40 L56 34" />
                    ))}
                    <circle cx="50" cy="60" r="34" />
                  </g>
                </svg>
              </Plane>
            ) : null,
          )}
          {/* desks */}
          {desks.map((d, i) => (d.z + 450 < camZ - 120 ? <Desk key={i} x={d.x} z={d.z} /> : null))}
          {snow}
        </div>
      </AbsoluteFill>

      {/* volumetric sunlight */}
      <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.45 * pull}}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: -200 + i * 260, top: -300, width: 160, height: 2600, transform: 'rotate(-24deg)', transformOrigin: '0 0', background: 'linear-gradient(180deg, rgba(255,236,190,0.7), rgba(255,236,190,0) 75%)', filter: 'blur(36px)'}} />
        ))}
      </AbsoluteFill>
      {/* soft spotlight on the board */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 50% 22% at 50% 44%, rgba(255,250,235,0.35), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen', opacity: pull}} />
      <Vignette strength={0.35} color="40,30,20" />

      {/* caption 1 */}
      <AbsoluteFill style={{top: 250, height: 200, alignItems: 'center'}}>
        <div
          style={{
            padding: '24px 46px',
            borderRadius: 30,
            background: 'linear-gradient(135deg, rgba(16,28,48,0.92), rgba(16,28,48,0.78))',
            border: `2px solid ${C.gold}`,
            boxShadow: '0 24px 60px rgba(16,28,48,0.45)',
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 56,
            color: '#fff',
            transform: `translateY(${(1 - t1) * -60}px) scale(${0.7 + 0.3 * t1})`,
            opacity: clamp(t1 * 1.5) * (1 - t1out),
          }}
        >
          Сабақ басында <span style={{color: C.gold}}>көрсетіңіз:</span>
        </div>
      </AbsoluteFill>

      {/* golden 3D question mark (Three.js) */}
      {c >= 90 && (
        <div style={{position: 'absolute', left: W / 2 - 260, top: 150, width: 520, height: 520, filter: 'drop-shadow(0 30px 40px rgba(16,28,48,0.45))'}}>
          <GoldenQuestionMark size={520} start={92} />
        </div>
      )}

      {/* "Бұл қай өлең?" volumetric text in front of the board */}
      {c >= 92 && (
        <AbsoluteFill style={{top: 1180, height: 260, alignItems: 'center', perspective: 1000}}>
          <div style={{position: 'absolute', left: -160, right: -160, top: -70, bottom: -40, background: 'radial-gradient(ellipse 50% 50% at 50% 45%, rgba(16,28,48,0.85), rgba(16,28,48,0) 75%)', opacity: clamp(t2 * 2)}} />
          <div style={{transform: `translateZ(${(1 - t2) * -600}px) rotateX(${(1 - t2) * 70}deg) scale(${0.6 + 0.4 * t2})`, opacity: clamp(t2 * 2)}}>
            <Text3D segs={[{t: 'Бұл қай '}, {t: 'өлең?', gold: true}]} size={104} weight={900} depth={12} glow={10} />
          </div>
        </AbsoluteFill>
      )}

      <Flash at={0} dur={10} color={C.ice} peak={0.35} />
      <Flash at={92} dur={14} color={C.gold} peak={0.35} y="30%" />
      <FilmGrain opacity={0.05} />
    </AbsoluteFill>
  );
};
